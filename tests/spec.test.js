const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let fail=0;
const ok=(cond,name,info)=>{if(!cond){fail++;console.log('FAIL',name,info===undefined?'':JSON.stringify(info));}};

// the reference page renders, and its example is the one we test with
const page=new JSDOM(read('spec.html'),{runScripts:'dangerously'}).window.document;
const md=page.getElementById('md').textContent;
const example=/```json\n([\s\S]*?)\n```/.exec(md)[1];
ok(page.querySelectorAll('#out h1').length===1&&page.querySelectorAll('#out table').length>=8,'spec page renders headings and tables');
ok(page.querySelector('#out pre code').textContent.includes('adGroups'),'spec page renders code blocks');

const w=new JSDOM(read('index.html'),{runScripts:'dangerously'}).window,d=w.document;
const load=t=>{w.eval('loadSpec')(t);return {errors:[...d.querySelectorAll('#serr li')].map(x=>x.textContent),warnings:[...d.querySelectorAll('#swarn li')].map(x=>x.textContent)};};
const nodes=()=>[...d.querySelectorAll('#tree .node')];
const info=()=>[...d.querySelectorAll('#sview .bar .url')].map(x=>x.textContent);

// the spec lists exactly the app's Meta buttons
const ctas=[...d.querySelectorAll('#btn option')].map(o=>o.text);
const specCtas=/One of: (.*?)\. Defaults/.exec(md)[1].match(/`([^`]+)`/g).map(x=>x.slice(1,-1));
ok(JSON.stringify(ctas)===JSON.stringify(specCtas),'spec CTA list matches the app',{ctas,specCtas});

// the example loads cleanly and shows the expected groups and counts
let r=load(example);
ok(!r.errors.length&&!r.warnings.length,'example loads with no errors or warnings',r);
ok(nodes().length===3,'example has 2 ad groups and 1 ad set',nodes().map(n=>n.textContent));
ok(/48 combinations/.test(nodes()[0].textContent)&&!/problem/.test(nodes()[0].textContent),'pinned ad group: 2 x 4 x 3 headlines x 2 descriptions = 48, no problems',nodes()[0].textContent);
ok(/48 combinations/.test(nodes()[1].textContent),'unpinned ad group: 4 x 3 x 2 x 2 = 48',nodes()[1].textContent);
ok(/2 ads · 9 combinations/.test(nodes()[2].textContent),'Meta ad set: 2x3 + 1x3 = 9',nodes()[2].textContent);
ok(info()[0]==='Combinations 1–12 of 48'&&d.querySelectorAll('#sview .cards > div').length===12,'first page shows 12 cards',info());
[...d.querySelectorAll('#sview .bar button')].find(b=>b.textContent==='Next →').click();
ok(info()[0]==='Combinations 13–24 of 48','next page',info());
const sp=w.eval('spec');
// pins: position 1 is always a pinned headline, positions 2 and 3 never are
const c=w.eval('combos')(sp.google[0].groups[0].ads[0]);
ok(c.h.length===24&&c.h.every(h=>h[0].pin===1&&!h[1].pin&&!h[2].pin&&new Set(h).size===3),'pins respected and no repeats');
nodes()[2].click();
ok(d.querySelectorAll('#sview .fbs > div').length===9&&d.querySelector('#sview .combo').textContent==='Hook i + Headline 1','Meta cards for every hook x headline');
ok(d.querySelector('#sview .fb .cta').textContent==='Book Now','Meta CTA from spec');
ok(d.querySelector('#sview .fb .foot .url').textContent==='EXAMPLE.COM.AU','Meta domain from spec website');
nodes()[0].click();
ok(d.querySelector('#sview .ad .url').textContent==='www.example.com.au › partner-visa','Google display URL from finalUrl + path');

// LLM replies often wrap the JSON in prose and a code fence
r=load('Here is your JSON:\n```json\n'+example+'\n```\nLet me know if you need changes.');
ok(!r.errors.length&&nodes().length===3,'JSON inside a fenced reply',r);
r=load('Sure! '+example+' Hope that helps.');
ok(!r.errors.length&&nodes().length===3,'JSON with text around it',r);
r=load('﻿'+example);
ok(!r.errors.length,'byte order mark',r);

// broken JSON says where
r=load('{\n  "spec": "cloud-ad-previewer/v1",\n  "meta": { "campaigns": [], },\n}');
ok(r.errors.length===1&&/line 3/.test(r.errors[0]),'trailing comma reported with its line',r.errors);
r=load('no json here');
ok(/No JSON found/.test(r.errors[0]),'no JSON at all',r.errors);

// structure problems are named with their place in the file
const base=(ad)=>JSON.stringify({spec:'cloud-ad-previewer/v1',google:{campaigns:[{name:'C',adGroups:[{name:'G',ads:[ad]}]}]}});
r=load(base({headlines:'One, Two, Three',descriptions:['a','b']}));
ok(r.errors.some(e=>e==='Google › C › G › ad 1 headline: should be a list [ ]'),'headlines as a string',r.errors);
r=load(base({headlines:[{text:'A',pin:4},'B','C'],descriptions:['a','b']}));
ok(r.errors.some(e=>/headline 1: pin should be a position from 1 to 3/.test(e)),'pin out of range',r.errors);
r=load(base({headline:['A','B','C'],headlines:['A','B','C'],descriptions:['a','b']}));
ok(!r.errors.length&&r.warnings.some(w=>/unknown field "headline" was ignored \(did you mean "headlines"\?\)/.test(w)),'typo field suggests the right name',r);
r=load(base({headlines:['A','B',''],descriptions:['a','b']}));
ok(r.warnings.some(w=>/headline 3: is empty and was skipped/.test(w))&&/1 problem/.test(nodes()[0].textContent),'empty item skipped, leaving too few headlines',[r,nodes()[0].textContent]);
r=load(base({headlines:['Partner Visa Help Is Here For You','B!','Act NOW'],descriptions:['a','b'],path2:'x'}));
ok(/4 problems/.test(nodes()[0].textContent),'over 30, ! in headline, NOW capitals, path2 without path1',nodes()[0].textContent);
r=load(base({headlines:Array.from({length:16},(_,i)=>'Headline '+i),descriptions:['a','b']}));
ok(/5,460 combinations/.test(nodes()[0].textContent)&&/1 problem/.test(nodes()[0].textContent),'16 headlines: capped at 15 (2,730 x 2) and flagged',nodes()[0].textContent);
r=load(base({headlines:['A','B'],descriptions:['a']}));
ok(/2 combinations/.test(nodes()[0].textContent),'fewer items than positions still previews',nodes()[0].textContent);

const meta=(ad)=>JSON.stringify({spec:'cloud-ad-previewer/v1',meta:{campaigns:[{name:'C',adSets:[{name:'S',ads:[ad]}]}]}});
r=load(meta({name:'A1',hooks:['h'],headlines:['x']}));
ok(r.errors.some(e=>e==='Meta › C › S › A1 body: is missing'),'Meta body required',r.errors);
r=load(meta({name:'A1',hooks:['h'],headlines:['x'],body:'b',cta:'Buy Now'}));
ok(!r.errors.length&&/1 problem/.test(nodes()[0].textContent)&&/not a Meta button/.test(d.querySelector('#sview .bad').textContent),'unknown CTA flagged');
r=load(meta({name:'A1',hooks:[{text:'h'}],headlines:['x'],body:'b'}));
ok(r.errors.some(e=>/hook 1: should be text in quotes/.test(e)),'Meta hooks must be text',r.errors);
r=load(JSON.stringify({google:{campaigns:[]}}));
ok(r.warnings.some(w=>/"spec" should be/.test(w)),'missing spec version warns',r.warnings);
r=load('{}');
ok(/add "google", "meta" or both/.test(r.errors[0]),'empty object',r.errors);

// nothing crashes on junk
for(const s of ['','[]','null','"x"','{"google":5}','{"meta":{"campaigns":[null,5,"x"]}}','{"google":{"campaigns":[{"name":"x","adGroups":[{"name":"g","ads":[{},null]}]}]}}','{"meta":{"campaigns":[{"name":"c","adSets":[{"name":"s","ads":[{"name":"a","hooks":[],"headlines":[],"body":"b"}]}]}]}}','{"google":{"campaigns":[{"name":"c","adGroups":[{"name":"g","ads":[{"headlines":[{"text":5,"pin":"1"},{"pin":2},null],"descriptions":[]}]}]}]}}']){
  try{load(s);}catch(e){fail++;console.log('THROW',s,e.message);}
}
console.log(fail?fail+' failing':'all spec ok');
process.exitCode=fail?1:0;
