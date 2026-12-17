const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let fail=0;
const ok=(cond,name,info)=>{if(!cond){fail++;console.log('FAIL',name,info===undefined?'':JSON.stringify(info,null,1));}};

const example=/```json\n([\s\S]*?)\n```/.exec(read('spec.html'))[1];
// a real origin so localStorage works
const w=new JSDOM(read('index.html'),{runScripts:'dangerously',url:'https://previewer.test/'}).window,d=w.document;
let saved='';
w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};
w.HTMLAnchorElement.prototype.click=function(){saved=this.download;};
w.confirm=()=>true;
const $=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const load=t=>w.eval('loadSpec')(t);
const nodes=()=>$$('#tree .node');
const btn=(scope,text)=>[...scope.querySelectorAll('button')].find(b=>b.textContent===text);
const cards=()=>$$('#sview .cards > div, #sview .fbs > div');
const sum=()=>$('#pensum').textContent;
const exp=()=>JSON.parse(JSON.stringify(w.eval('exportSpec')()));

load(example);
ok(!$('#pentools').hidden&&sum()==='','toolbar shows once a spec loads, no marks yet');
ok(!$('#sview .pentools')&&!$('#sview button.strike'),'no pen controls until red pen is on');
$('#pen').click();
ok($('#pen').textContent==='✎ Red pen: on'&&$$('#sview .pentools').length===12&&$$('#sview button.strike').length===8,'red pen adds controls to cards and lines');

// strike headline 6 of the pinned Google ad: 2 x 3 x 2 headlines x 2 descriptions = 24
btn($$('#sview tr')[5],'✕ Strike').click();
ok($$('#sview tr')[5].classList.contains('struck')&&btn($$('#sview tr')[5],'↺ Restore'),'struck line shows and can be restored');
ok(/24 combinations/.test(nodes()[0].textContent)&&$('#sview .bar .url').textContent==='Combinations 1–12 of 24','combinations without the struck headline',nodes()[0].textContent);
ok(!cards().some(c=>c.textContent.includes('Get Your Free First Chat')),'struck headline is in no card');

// select, delete and comment on combinations
btn(cards()[0],'✓ Select').click();
btn(cards()[1],'✕ Delete').click();
btn(cards()[2],'✎ Comment').click();
const note=cards()[2].querySelector('textarea');note.value='Tone too pushy';note.dispatchEvent(new w.Event('input'));
ok(cards()[0].classList.contains('sel')&&cards()[1].classList.contains('del'),'cards show selected and deleted');
ok(sum()==='Red pen: 1 selected · 1 deleted · 1 struck line · 1 comment. Saved in this browser.','summary',sum());
ok(/1 selected · 1 deleted · 1 struck line · 1 comment/.test(nodes()[0].textContent),'group shows its marks',nodes()[0].textContent);
btn(cards()[1],'✕ Delete').click();btn(cards()[1],'✕ Delete').click();
ok(cards()[1].classList.contains('del'),'clicking a mark again removes it, and again sets it');
const sel=cards()[0].querySelector('.combo').textContent.replace(/^✓ /,'');

// Meta: strike hook ii and delete one combination
nodes()[2].click();
ok(cards().length===9,'Meta ad set starts with 9 combinations');
btn($$('#sview tr')[1],'✕ Strike').click();
ok(cards().length===6&&/6 combinations/.test(nodes()[2].textContent),'striking hook ii leaves 3 + 3',cards().length);
btn(cards()[1],'✕ Delete').click();

// marks survive a reload of the same file
load(example);
ok(sum()==='Red pen: 1 selected · 2 deleted · 2 struck lines · 1 comment. Saved in this browser.','marks restored after reload',sum());
ok(nodes()[0].classList.contains('on')&&cards()[0].classList.contains('sel'),'reload keeps marks on cards');

// the final spec: struck lines removed, everything else in the notes, and it loads cleanly
const out=exp(),g=out.google.campaigns[0].adGroups[0].ads[0],m=out.meta.campaigns[0].adSets[0].ads[0];
ok(g.headlines.length===5&&!g.headlines.includes('Get Your Free First Chat')&&g.headlines[0].pin===1,'Google ad keeps pins and drops the struck headline',g.headlines);
ok(/^Red pen review:\n- Removed headline: "Get Your Free First Chat"\n- Selected: headlines "Partner Visa Help \| Stop Putting Life On Hold \| Leave The Waiting Behind" \+ descriptions "You want/.test(g.notes),'Google notes list removed and selected first',g.notes);
ok(/\n- Deleted: headlines "/.test(g.notes)&&/\n- Comment on headlines ".*": Tone too pushy$/.test(g.notes),'Google notes list deleted and comments',g.notes);
ok(sel==='Headlines 1, 3, 4 · Descriptions 1, 2','selected card label',sel);
ok(m.hooks.length===1&&m.notes.startsWith('Authority (MARN); Benefits (proof check, free chat)\n\nRed pen review:\n- Removed hook: "Partner visa help for couples ready to leave')&&/- Deleted: hook "Partner visa help for couples ready to stop putting life on…" \+ headline "Plan Your Life Under One Roof"/.test(m.notes),'Meta keeps its notes and adds the review',m.notes);
ok(!out.google.campaigns[0].adGroups[1].ads[0].notes&&!('notes' in out.google.campaigns[0].adGroups[1].ads[0]),'unmarked ads get no review');
ok(out.meta.campaigns[0].adSets[0].audience&&m.cta==='Book Now'&&g.finalUrl&&g.path1==='partner-visa','other fields are kept');
$('#sdl').click();
ok(saved==='ad-spec-reviewed.json','download file name',saved);
const v=w.eval('validate')(out);
ok(!v.errors.length&&!v.warnings.length,'final spec is valid',v);

// a selected combination whose line is struck later no longer counts
load(example);btn($$('#sview tr')[2],'✕ Strike').click();
ok(!/selected/.test(sum())&&/3 struck lines/.test(sum()),'marks on struck lines drop out',sum());
ok(!/Selected/.test(exp().google.campaigns[0].adGroups[0].ads[0].notes),'no stale selection in the export');
btn($$('#sview tr')[2],'↺ Restore').click();
ok(/1 selected/.test(sum()),'restoring the line brings the selection back',sum());

// pen off: comments still show on cards
$('#pen').click();
ok(!$('#sview .pentools')&&$$('#sview .pensaid').some(p=>p.textContent==='✎ Tone too pushy'),'comment shows with red pen off');

// the reviewed file is a new file, so it starts with no marks
load(JSON.stringify(out));
ok(sum()===''&&nodes().every(n=>!n.querySelector('.penmarks')),'reviewed file starts clean',sum());
$('#sview details').open=true;
ok($$('#sview p.url').some(p=>p.textContent.startsWith('Notes: Red pen review:')),'review notes show on the ad');

// clear marks
load(example);$('#sclr').click();
ok(sum()===''&&w.localStorage.length===0&&/48 combinations/.test(nodes()[0].textContent),'clear removes every mark',[sum(),w.localStorage.length]);

console.log(fail?fail+' failing':'all red pen ok');
process.exitCode=fail?1:0;
