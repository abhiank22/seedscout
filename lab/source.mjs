import {readFileSync} from 'node:fs';
import catalog from '../web/catalog.js';
import match from '../web/match.js';
import search from '../web/search.js';

const {queries, profile = {}, asOf} = JSON.parse(readFileSync(0, 'utf8'));
const founder = {...match.defaults, ...profile};
for (const [key, options] of Object.entries(match.fields)) {
  if (!options.includes(founder[key])) throw Error('Invalid founder profile');
}
const now = asOf ? new Date(asOf) : new Date();
const programs = catalog.programs.map(p => ({p, ...match.assess(p, founder, now)}));
const rows = programs.map(({p, fit, why}) => ({
  id: p.id, title: p.name, text: p.about, url: p.url, fit, why,
  award: p.award, unit: p.unit, reviewed: catalog.reviewed,
  keywords: [p.org, p.type, p.why, ...p.checks].join(' ')
}));
// Search is explanatory. Even a named program with missing criteria retains its warning.
const results = queries.map(q => ({
  baseline: search.rankPrograms(programs, q).map(row => row.p.id)
}));
console.log(JSON.stringify({rows, results}));
