const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const w=new JSDOM(html,{runScripts:'dangerously'}).window,d=w.document;
const run=s=>{d.getElementById('fsrc').value=s;w.eval('fparse()');return JSON.parse(JSON.stringify(w.eval('rows')));};
const T='\t',S='    ';
const A2={angle:'A2 Distance',hooks:['How we help couples stay together in Australia - without the heartbreak of long distance: partner visa support'],heads:['Plan Beyond the Video Calls','Less Long Distance, More Us','Compare Your Partner Visa Pathway'],body:'Video calls are not a life together. We help you plan a partner visa with that in mind. MARN 1688088.',close:'Get your free first chat and plan for more time in the same place.',note:'Familiar language (video calls); Authority (MARN); Benefits (free chat)'};
const a2=sep=>['A2 Distance',A2.hooks[0],'1. Plan Beyond the Video Calls\n\n2. Less Long Distance, More Us\n\n3. Compare Your Partner Visa Pathway',A2.body,A2.close,A2.note].join(sep);
const A1={angle:'A1 Live together',hooks:['Partner visa help for couples ready to stop putting life on hold and start life together in Australia.','Partner visa help for couples ready to leave the waiting behind and start life together in Australia.'],heads:['Start Your Life Together In Australia'],body:'We plan with you. Ready in 4. weeks (i) maybe.',close:'Book a free first chat.',note:''};
const a1=sep=>['A1 Live together','i) '+A1.hooks[0]+'\n\nii) '+A1.hooks[1],'1. '+A1.heads[0],A1.body,A1.close,''].join(sep);
const q=c=>'"'+c.replace(/"/g,'""')+'"';
const cases={
 'pasted with spaces (as sent)':[a2(S),[A2]],
 'pasted with tabs':[a2(T),[A2]],
 'i) ii) hook combinations, spaces':[a1(S).trimEnd(),[A1]],
 'i) ii) hook combinations, tabs':[a1(T),[A1]],
 'two rows, tabs':[a1(T)+'\n'+a2(T),[A1,A2]],
 'two rows, spaces':[a1(S).trimEnd()+'\n'+a2(S),[A1,A2]],
 'blank lines between rows':['\n'+a2(T)+'\n\n\n'+a1(T)+'\n',[A2,A1]],
 'Google Sheets copy (quoted cells)':[['A2 Distance',A2.hooks[0],q('1. Plan Beyond the Video Calls\n2. Less Long Distance, More Us\n3. Compare Your Partner Visa Pathway'),A2.body,A2.close,A2.note].join(T)+'\n'+['A1 Live together',q('i) '+A1.hooks[0]+'\n\nii) '+A1.hooks[1]),'1. '+A1.heads[0],A1.body,A1.close,''].join(T),[A2,A1]],
 'quotes inside quoted cell':[['A2 Distance',q('"Video calls" are not enough'),q('1. Plan Beyond the Video Calls'),'b','c','n'].join(T),[{angle:'A2 Distance',hooks:['"Video calls" are not enough'],heads:['Plan Beyond the Video Calls'],body:'b',close:'c',note:'n'}]],
 'header row, reordered':[['Angle','Headlines','Hook','Notes','Body','Closing line'].join(T)+'\n'+['A2 Distance','1. Plan Beyond the Video Calls\n2. Less Long Distance, More Us\n3. Compare Your Partner Visa Pathway',A2.hooks[0],A2.note,A2.body,A2.close].join(T),[A2]],
 'no notes column, next row detected by code':[a1(T).replace(/\t$/,'')+'\n'+a2(T),[A1,A2]],
 'CRLF + non-breaking spaces':[a2(T).replace(/\n/g,'\r\n').replace('Video calls are','Video\u00a0calls are'),[A2]],
 'headlines one per line, no numbers':[a2(T).replace('1. Plan Beyond the Video Calls\n\n2. Less Long Distance, More Us\n\n3. Compare','Plan Beyond the Video Calls\nLess Long Distance, More Us\nCompare'),[A2]],
 'bulleted headlines':[a2(T).replace('1. Plan Beyond the Video Calls\n\n2. Less Long Distance, More Us\n\n3. Compare','- Plan Beyond the Video Calls\n- Less Long Distance, More Us\n- Compare'),[A2]],
 'i. and ii: markers':[a1(T).replace('i) ','i. ').replace('ii) ','ii: '),[A1]],
 'headline 1) markers':[a2(T).replace('1. Plan','1) Plan').replace('2. Less','2) Less').replace('3. Compare','3) Compare'),[A2]],
 'double space after a sentence stays in one column':[a2(S).replace('together. We','together.  We'),[A2]],
};
let fail=0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const [n,[s,exp]] of Object.entries(cases)){const r=run(s);if(!eq(r,exp)){fail++;console.log('FAIL',n,'\n got ',JSON.stringify(r),'\n want',JSON.stringify(exp));}}
// preview: 2 hooks x 3 headlines = 6 combinations; picking one headline shows 2
run(a1(T).replace('1. '+A1.heads[0],'1. H one\n2. H two\n3. H three'));
const tags=()=>[...d.querySelectorAll('#ads .combo')].map(e=>e.textContent);
if(tags().length!==6||tags()[0]!=='Hook i + Headline 1'||tags()[5]!=='Hook ii + Headline 3'){fail++;console.log('FAIL combos',tags());}
d.getElementById('head').value='1';w.eval('fdraw()');
if(!eq(tags(),['Hook i + Headline 2','Hook ii + Headline 2'])){fail++;console.log('FAIL single headline',tags());}
// a row with missing columns is reported, not silently wrong
run('A3 Broken\tonly a hook');
if(!/A3 Broken is missing: headlines, body, closing line/.test(d.getElementById('fwarn').textContent)){fail++;console.log('FAIL warn',d.getElementById('fwarn').textContent);}
// the sample in the page parses cleanly
d.getElementById('fsrc').value=d.getElementById('fsrc').defaultValue;w.eval('fparse()');
const def=JSON.parse(JSON.stringify(w.eval('rows')));
if(def.length!==2||def[0].hooks.length!==2||def[1].hooks.length!==1||def.some(r=>r.heads.length!==3||!r.body||!r.close||!r.note)||d.getElementById('fwarn').textContent){fail++;console.log('FAIL sample',JSON.stringify(def));}
for(const s of ['','   ','\t\t\t','"','"unterminated\tx','A1','i)','1.','a'.repeat(5000),'\n\n\n']){try{run(s)}catch(e){fail++;console.log('THROW',JSON.stringify(s),e.message)}}
console.log(fail?fail+' failing':'all facebook ok');process.exitCode=fail?1:0;
