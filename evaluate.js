const {programs}=require('./dist/catalog');
const {defaults,assess}=require('./dist/match');
const {createIndex,evaluateSearch}=require('./dist/retrieval');
const cases=require('./dist/queries');
const search=createIndex(programs,assess,defaults,new Date('2026-12-24T18:00:00Z'));
const report=evaluateSearch(search,cases);
if(require.main===module)console.log(JSON.stringify(report,null,2));
module.exports={report,search};
