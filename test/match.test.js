const test=require('node:test');
const assert=require('node:assert/strict');
const {programs,reviewed}=require('../web/catalog');
const {defaults,fields,assess,calendar}=require('../web/match');
const program=id=>programs.find(p=>p.id===id);
const now=new Date(reviewed+'T18:00:00Z');
const fit=(id,patch={},at=now)=>assess(program(id),{...defaults,...patch},new Date(at)).fit;

test('all records link to an approved provider and include actionable evidence',()=>{
  const domains=['entrepreneurship.duke.edu','colab.duke.edu','www.awesomefoundation.org',
    'www.mercatus.org','1517fund.com','venturewell.org','rbpc.rice.edu','www.hultprize.org','cep.mit.edu','efest.biz'];
  assert.equal(new Set(programs.map(p=>p.id)).size,programs.length);
  for(const p of programs){
    assert.ok(p.name&&p.checks.length&&p.why&&p.url&&p.next&&p.unit&&p.award);
    assert.ok(p.deadline||p.timing);
    for(const href of [p.url,p.more,p.apply].filter(Boolean)){
      const url=new URL(href);
      assert.equal(url.protocol,'https:');
      assert.ok(domains.includes(url.hostname));
    }
    if(p.deadline)assert.equal(new Date(p.deadline).toISOString().slice(0,10),p.deadline);
    if(p.opens)assert.ok(p.opens<p.deadline);
  }
});
test('solo founder can pitch at Duke but has three team gaps',()=>{
  assert.equal(fit('showcase'),'Likely fit');
  for(const id of ['pioneer','rice','hult']){
    assert.equal(fit(id),'Missing criteria');
    assert.equal(fit(id,{team:'2 students'}),'Check fit');
  }
});
test('upper team boundary applies to Hult only',()=>{
  assert.equal(fit('hult',{team:'4 students'}),'Check fit');
  assert.equal(fit('hult',{team:'5+ students'}),'Missing criteria');
  assert.equal(fit('pioneer',{team:'5+ students'}),'Check fit');
});
test('non-US university needs US institution for Pioneer',()=>{
  assert.equal(fit('pioneer',{school:fields.school[2],team:'2 students'}),'Missing criteria');
});
test('a published past date stays in the past',()=>{
  assert.equal(fit('interplay'),'Past cycle');
  assert.equal(fit('showcase',{},'2027-01-26T04:59:59Z'),'Likely fit');
  assert.equal(fit('showcase',{},'2027-01-26T05:00:00Z'),'Past cycle');
});
test('Rice uses Central time on the last day',()=>{
  assert.equal(fit('rice',{},'2027-01-30T05:59:59Z'),'Missing criteria');
  assert.equal(fit('rice',{},'2027-01-30T06:00:00Z'),'Past cycle');
});
test('an unconfirmed year never determines the grant cycle',()=>{
  assert.equal(fit('colab'),'Check fit');
  assert.equal(fit('colab',{},'2027-01-06T05:00:00Z'),'Check fit');
  assert.equal(fit('colab',{stage:'Traction'},'2027-01-06T05:00:00Z'),'Check fit');
  assert.equal(fit('colab',{},'2027-02-20T05:00:00Z'),'Check fit');
});
test('calendar files are well formed, preserve provider URLs and require dates',()=>{
  assert.throws(()=>calendar(program('hult')));
  assert.throws(()=>calendar(program('colab')));
  for(const p of programs.filter(p=>p.deadline&&!p.inferredYear)){
    const data=calendar(p,now).replace(/\r\n /g,'');
    assert.ok(data.startsWith('BEGIN:VCALENDAR\r\n'));
    assert.ok(data.includes('DTSTART;VALUE=DATE:'+p.deadline.replaceAll('-','')));
    assert.ok(data.includes('URL:'+p.url+'\r\n'));
    assert.ok(data.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n'));
  }
});
test('all 90 supported profiles across the catalog keep restricted options separate',()=>{
  let count=0;
  for(const school of fields.school)for(const degree of fields.degree)
    for(const team of fields.team)for(const stage of fields.stage){
      count++;
      for(const p of programs){
        const r=assess(p,{school,degree,team,stage},now);
        assert.ok(r.why&&r.fit&&Number.isInteger(r.rank));
        if(p.campus&&school!==defaults.school)assert.ok(r.rank>=4);
        if(p.min&&team==='Solo founder')assert.equal(r.rank,4);
        if(['launch','activation','follow'].includes(p.id))assert.ok(r.rank>=2);
      }
    }
  assert.equal(count,90);
});

test('a seasonal grant stays review-only across cycle boundaries, even with stale date fields',()=>{
 const grant=program('colab');
 assert.equal(grant.deadline,undefined);
 for (const at of ['2026-12-26','2027-01-06','2027-02-19','2027-02-20','2028-04-01']) {
  const stale={...grant,opens:'2027-01-06',deadline:'2027-02-19'};
  const date=new Date(at+'T18:00:00Z');
  assert.equal(assess(stale,defaults,date).fit,'Check fit');
  assert.equal(assess(stale,{...defaults,school:'Other US university'},date).fit,'Missing criteria');
  assert.throws(()=>calendar(stale),/confirmed date/);
 }
});
