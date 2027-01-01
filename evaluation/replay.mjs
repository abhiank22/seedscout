// Call the browser's chat functions locally. Keep profile edits within each case.
import { readFileSync } from 'node:fs';
import chat from '../web/scout-chat.js';
import match from '../web/match.js';
import catalog from '../web/catalog.js';

const conversations = JSON.parse(readFileSync(0, 'utf8'));
const asOf = new Date('2026-12-29T17:00:00Z');
const replies = conversations.map(turns => {
  const state = chat.init(match.defaults);
  const reply = turns.map(question => chat.respond(question, state, asOf)).at(-1);
  // Cross-check the chat display against the catalog's own fit assessment.
  const cards = (reply.cards ?? []).map(card => {
    const program = catalog.programs.find(p => p.id === card.id);
    return { ...card, assessment: match.assess(program, state.profile, asOf) };
  });
  return { ...reply, cards };
});
const links = Object.fromEntries(catalog.programs.map(p => [p.id, p.url]));
process.stdout.write(JSON.stringify({ replies, links }));
