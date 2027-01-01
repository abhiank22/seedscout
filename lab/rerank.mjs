// Offline, one model load per batch. Only a candidate ID or null can leave the scorer.
import {createHash} from 'node:crypto';
import {createReadStream, readFileSync} from 'node:fs';
import {getLlama, LlamaChatSession, LlamaLogLevel} from 'node-llama-cpp';

const jobs = JSON.parse(readFileSync(0, 'utf8'));
const modelPath = process.argv[2];
const hash = createHash('sha256');
for await (const chunk of createReadStream(modelPath)) hash.update(chunk);
const sha256 = hash.digest('hex');
if (sha256 !== 'ac2d97712095a558e31573f62f466a3f9d93990898b0ec79d7c974c1780d524a')
  throw Error('Expected the Qwen3-0.6B Q4_K_M file pinned by web/inference.mjs');
const llama = await getLlama({gpu:false, build:'never', logLevel:LlamaLogLevel.error});
const model = await llama.loadModel({modelPath});
const context = await model.createContext({contextSize:2048, threads:4});
const grammar = await llama.createGrammar({grammar:'root ::= [ABCX]'});
const predictions = [];
for (const {query, choices} of jobs) {
  const sequence = context.getSequence();
  try {
    const session = new LlamaChatSession({contextSequence:sequence});
    const options = choices.map((d,i) => 'ABC'[i]+'. '+d.title+' — '+d.text);
    const prompt = ['Choose the single most relevant source for the question.',
      'Return only its letter. Choose X if none apply.', ...options,
      'X. None of these', 'Question: '+query, '/no_think'].join('\n');
    const start = performance.now();
    const answer = await session.prompt(prompt,{grammar, temperature:0, maxTokens:4});
    const label = answer.trim();
    const id = /^[ABC]$/.test(label) ? choices['ABC'.indexOf(label)]?.id : null;
    predictions.push({id:id ?? null, ms:Math.round(performance.now()-start),
      invalid:label !== 'X' && !id});
    session.dispose();
  } finally { sequence.dispose(); }
}
await context.dispose();
await model.dispose();
await llama.dispose();
console.log(JSON.stringify({sha256,predictions}));
