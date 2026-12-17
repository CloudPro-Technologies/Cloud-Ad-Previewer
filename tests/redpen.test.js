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
// shows just one ad group or ad set: None, then tick its box
const only=i=>{d.querySelector('#snone').click();const b=[...d.querySelectorAll('#tree .noderow input')][i];b.checked=true;b.dispatchEvent(new w.Event('change'));};

const btn=(scope,text)=>[...scope.querySelectorAll('button')].find(b=>b.textContent===text);
const row=i=>$$('#sview tr')[i];
const cards=()=>$$('#sview .cards > div, #sview .fbs > div');
const sum=()=>$('#pensum').textContent;
const exp=()=>JSON.parse(JSON.stringify(w.eval('exportSpec')()));
// opens a line's editor, types, and presses a button (Save by default)
const edit=(i,value,press='Save')=>{btn(row(i),'✎ Edit').click();const box=row(i).querySelector('.penedit');if(value!==undefined){box.value=value;box.dispatchEvent(new w.Event('input'));}btn(row(i),press).click();return row(i);};

load(example);
ok(!$('#pentools').hidden&&sum()==='','toolbar shows once a spec loads, no marks yet');
ok(!$('#sview .pentools')&&!$$('#sview button').some(b=>b.textContent==='✎ Edit'),'no pen controls until red pen is on');
only(0);
$('#pen').click();
ok($('#pen').textContent==='✎ Red pen: on'&&$$('#sview .pentools').length===12,'red pen adds controls to cards');
ok($$('#sview button').filter(b=>b.textContent==='✎ Edit').length===10&&row(9).cells[0].textContent==='Path 2','every headline, description and both paths can be edited');

// edit a pinned headline: the cards, checks and export all use the new text
edit(1,'Partner Visa Help Sydney');
ok(row(1).classList.contains('edited')&&row(1).cells[1].textContent==='Partner Visa Help Sydneywas: Partner Visa Help Australia'&&row(1).cells[2].textContent==='24/30','edited line shows its old text and new count',row(1).cells[1].textContent);
ok(btn(row(1),'↺ Undo edit'),'edited line can be undone');
// the edited headline leads combinations 25 to 48, so it shows from page 3
const next=()=>btn($('#sview .bar'),'Next →').click();
next();next();
ok(cards().every(c=>c.querySelector('.hl').textContent.startsWith('Partner Visa Help Sydney |'))&&!$('#sview .cards').textContent.includes('Australia'),'cards use the edited text');
// the page is remembered when the preview redraws; page 4 is the last, so Next wraps to page 1
next();
edit(3,'Leave The Waiting Behind');
ok($('#sview .bar .url').textContent==='Combinations 37–48 of 48','page kept after a redraw',$('#sview .bar .url').textContent);
next();
ok($('#sview .bar .url').textContent==='Combinations 1–12 of 48','Next wraps to the first page');
ok(sum()==='Red pen: 1 edit. Saved in this browser.',"summary counts edits",sum());

// a new problem from an edit is caught; Escape and Cancel change nothing
edit(6,'Book now!! You want a life together.');
ok(/Only one ! per description; Repeated punctuation/.test(row(6).cells[3].textContent)&&/1 problem/.test(nodes()[0].textContent),'edit is re-checked',[row(6).cells[3].textContent,nodes()[0].textContent]);
btn(row(6),'↺ Undo edit').click();
ok(!/problem/.test(nodes()[0].textContent)&&!row(6).classList.contains('edited'),'undo edit');
btn(row(3),'✎ Edit').click();row(3).querySelector('.penedit').value='changed';row(3).querySelector('.penedit').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape'}));
ok(row(3).cells[1].textContent==='Leave The Waiting Behind','Escape cancels');
edit(3,'changed','Cancel');
ok(row(3).cells[1].textContent==='Leave The Waiting Behind','Cancel cancels');
// Enter saves a one-line field; saving the original text is not an edit
btn(row(3),'✎ Edit').click();row(3).querySelector('.penedit').value='  Leave The Waiting   Behind ';row(3).querySelector('.penedit').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));
ok(!row(3).classList.contains('edited')&&sum()==='Red pen: 1 edit. Saved in this browser.','same text after tidying is not an edit',sum());
// live count while typing
btn(row(4),'✎ Edit').click();const box=row(4).querySelector('.penedit');box.value='x'.repeat(31);box.dispatchEvent(new w.Event('input'));
ok(row(4).cells[2].textContent==='31/30'&&row(4).cells[2].className==='bad','count updates while typing');
btn(row(4),'Cancel').click();

// remove a line (empty it): it is struck and its combinations go
edit(5,undefined,'Remove line');
ok(row(5).classList.contains('struck')&&btn(row(5),'↺ Restore'),'removed line is struck and can be restored');
ok(/24 combinations/.test(nodes()[0].textContent)&&!cards().some(c=>c.textContent.includes('Get Your Free First Chat')),'combinations without the removed headline',nodes()[0].textContent);
edit(8,'partner visa');
ok(/No spaces in paths/.test(row(8).cells[3].textContent)&&/1 problem/.test(nodes()[0].textContent),'path edit is checked');
edit(8,'partner-visas');

// select, delete and comment on combinations
btn(cards()[0],'✓ Select').click();
btn(cards()[1],'✕ Delete').click();
btn(cards()[2],'✎ Comment').click();
const note=cards()[2].querySelector('textarea');note.value='Tone too pushy';note.dispatchEvent(new w.Event('input'));
ok(cards()[0].classList.contains('sel')&&cards()[1].classList.contains('del'),'cards show selected and deleted');
ok(sum()==='Red pen: 1 selected · 1 deleted · 2 edits · 1 removed line · 1 comment. Saved in this browser.','summary',sum());
const sel=cards()[0].querySelector('.combo').textContent.replace(/^✓ /,'');

// Meta: body, closing line and hooks
only(2);
ok($$('#sview tr').length>=7&&row(5).cells[0].textContent==='Body'&&row(6).cells[0].textContent==='Closing line','Meta body and closing line are editable rows');
edit(5,'');
ok(row(5).querySelector('.penedit')&&/body can't be empty/.test(row(5).textContent),'body cannot be emptied');
btn(row(5),'Cancel').click();
ok(!btn(row(5),'✎ Edit').parentElement.textContent.includes('Clear'),'no clear button for the body');
edit(5,'We plan your partner visa with you. MARN 1688088.');
edit(6,undefined,'Clear');
btn(cards()[0],'... See more').click();
ok(cards()[0].querySelector('.txt').textContent.endsWith('\n\nWe plan your partner visa with you. MARN 1688088.'),'cards use the edited body and cleared closing line',cards()[0].querySelector('.txt').textContent);
edit(1,undefined,'Remove line');
ok(cards().length===6,'removing hook ii leaves 3 + 3',cards().length);
btn(cards()[1],'✕ Delete').click();

// everything survives a reload of the same file, including which ads are shown
load(example);
ok($('#shownum').textContent==='2 of 4 ads shown'&&!$('#grp-google0\.0'),'reload keeps the preview choice',$('#shownum').textContent);
$('#sall').click();
ok(sum()==='Red pen: 1 selected · 2 deleted · 4 edits · 2 removed lines · 1 comment. Saved in this browser.','marks restored after reload',sum());
ok(nodes()[0].classList.contains('on')&&cards()[0].classList.contains('sel')&&cards()[0].textContent.includes('Partner Visa Help'),'reload keeps marks on cards');
ok(row(1).cells[1].textContent.startsWith('Partner Visa Help Sydney'),'reload keeps edits');

// the final spec
const out=exp(),g=out.google.campaigns[0].adGroups[0].ads[0],m=out.meta.campaigns[0].adSets[0].ads[0];
ok(JSON.stringify(g.headlines.slice(0,2))===JSON.stringify([{text:'Partner Visa Help',pin:1},{text:'Partner Visa Help Sydney',pin:1}])&&g.headlines.length===5&&!g.headlines.includes('Get Your Free First Chat'),'edited headline keeps its pin; removed headline is gone',g.headlines);
ok(g.path1==='partner-visas','edited path',g.path1);
ok(g.notes.startsWith('Red pen review:\n- Edited headline: "Partner Visa Help Australia" → "Partner Visa Help Sydney"\n- Edited path 1: "partner-visa" → "partner-visas"\n- Removed headline: "Get Your Free First Chat"\n- Selected: headlines "Partner Visa Help | Stop Putting Life On Hold | Leave The Waiting Behind"'),'Google notes: edits, removals, then marks',g.notes);
ok(/\n- Deleted: headlines "/.test(g.notes)&&/\n- Comment on headlines ".*": Tone too pushy$/.test(g.notes),'Google notes list deleted and comments',g.notes);
ok(sel==='Headlines 1, 3, 4 · Descriptions 1, 2','selected card label',sel);
ok(m.body==='We plan your partner visa with you. MARN 1688088.'&&!('closing' in m)&&m.hooks.length===1,'Meta edits and removals in the export',m);
ok(m.notes.startsWith('Authority (MARN); Benefits (proof check, free chat)\n\nRed pen review:\n- Edited body: "We plan your partner visa with you and verify your proof before you lodge. MARA registered agents, MARN 1688088." → "We plan your partner visa with you. MARN 1688088."\n- Removed closing line: "Book a free first chat and take a step towards life under one roof."\n- Removed hook: "Partner visa help for couples ready to leave'),'Meta notes',m.notes);
ok(/- Deleted: hook "Partner visa help for couples ready to stop putting life on…" \+ headline "Plan Your Life Under One Roof"/.test(m.notes),'Meta deleted combination',m.notes);
ok(!('notes' in out.google.campaigns[0].adGroups[1].ads[0]),'unmarked ads get no review');
ok(out.meta.campaigns[0].adSets[0].audience&&m.cta==='Book Now'&&g.finalUrl,'other fields are kept');
$('#sdl').click();
ok(saved==='ad-spec-reviewed.json','download file name',saved);
const v=w.eval('validate')(out);
ok(!v.errors.length&&!v.warnings.length,'final spec is valid',v);

// a selected combination whose line is removed later no longer counts; restoring brings it back
load(example);edit(2,undefined,'Remove line');
ok(!/selected/.test(sum())&&/3 removed lines/.test(sum()),'marks on removed lines drop out',sum());
ok(!/Selected/.test(exp().google.campaigns[0].adGroups[0].ads[0].notes),'no stale selection in the export');
btn(row(2),'↺ Restore').click();
ok(/1 selected/.test(sum()),'restoring the line brings the selection back',sum());

// pen off: comments and edits still show
$('#pen').click();
ok(!$('#sview .pentools')&&$$('#sview .pensaid').some(p=>p.textContent==='✎ Tone too pushy')&&$$('#sview .was').length===4,'comments and edits show with red pen off');

// the reviewed file is a new file: it starts clean and has the edits built in
load(JSON.stringify(out));
ok(sum()===''&&!$$('#sview .was').length&&$$('#sview tr')[1].cells[1].textContent==='Partner Visa Help Sydney','reviewed file starts clean with edits applied',sum());
$('#sview details').open=true;
ok($$('#sview p.url').some(p=>p.textContent.startsWith('Notes: Red pen review:')),'review notes show on the ad');

// clear marks undoes edits too
load(example);$('#sclr').click();
ok(sum()===''&&Object.keys(w.localStorage).every(k=>k.endsWith(':shown'))&&/48 combinations/.test(nodes()[0].textContent)&&$$('#sview tr')[1].cells[1].textContent==='Partner Visa Help Australia','clear removes every mark and edit',[sum(),Object.keys(w.localStorage)]);

console.log(fail?fail+' failing':'all red pen ok');
process.exitCode=fail?1:0;
