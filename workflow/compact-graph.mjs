import {readFile,writeFile} from 'node:fs/promises';
const graph=JSON.parse((await readFile(new URL('../web/SeedScout-n8n-workflow.json',import.meta.url),'utf8')).replaceAll('qwen3:4b','qwen3:0.6b-Q4_K_M'));
graph.name+=' compact QA';
await writeFile('SeedScout-compact.json',JSON.stringify(graph,null,2)+'\n');
