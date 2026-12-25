// Synthetic diagnostic cases written with knowledge of the catalog. Never used to fit the index.
const cases = [
 ['showcase','Duke Startup Showcase','Can I pitch my idea on campus without a teammate?','feedback from judges on my startup'],
 ['colab','Co-Lab','I need materials to build my first prototype','short term software and hardware costs'],
 ['awesome','Awesome Foundation','A little money for our neighborhood community project','How can a local group get a grant without giving up ownership?'],
 ['emergent','Emergent Ventures','Where is AI limited to proofreading?','I am a teenager with a big social idea'],
 ['launch','Launch for Early-Stage Founders','I want coaching every other week','A student founder group by invitation with money each semester'],
 ['activation','Venture Activation Fund','My coach can nominate me for professional services','help paying for expert advice on a venture'],
 ['medici','Medici Project','Can I get a stipend for something outside of class?','student side project independent of school credit'],
 ['pioneer','VentureWell','Our invention has an environmental impact and faculty support','a university receives money for technology commercialization'],
 ['rice','Rice Business Plan Competition','We have a prototype and want to pitch to investors in Texas','Does previous equity raised affect my application in Houston?'],
 ['hult','Hult Prize','four students building a business for a UN goal','international contest for a social enterprise'],
 ['follow','Follow on Funding Award','I completed New Ventures Develop and have another year left','money after finishing a Duke entrepreneurship program'],
 ['interplay','Interplay Fellows','I plan to work full time after graduation','Which fellowship pays in two installments?']
].flatMap(([id,...qs])=>qs.map((query,i)=>({id,query,kind:i?'intent':'name'})));
if(typeof module!=='undefined')module.exports=cases;
