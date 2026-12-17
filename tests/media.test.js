const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let fail=0;
const ok=(cond,name,info)=>{if(!cond){fail++;console.log('FAIL',name,info===undefined?'':JSON.stringify(info,null,1));}};

const example=/```json\n([\s\S]*?)\n```/.exec(read('spec.html'))[1];
const w=new JSDOM(read('index.html'),{runScripts:'dangerously',url:'https://previewer.test/'}).window,d=w.document;
w.URL.createObjectURL=f=>'blob:'+(f.webkitRelativePath||f.name);w.URL.revokeObjectURL=()=>{};
const $=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const file=(rel,type)=>{const f=new w.File(['x'],rel.split('/').pop(),{type});Object.defineProperty(f,'webkitRelativePath',{value:rel});return f;};
const add=fs=>w.eval('addMedia')(fs);
const load=t=>w.eval('loadSpec')(t);
const meta=()=>{const n=$$('#tree .node');n[n.length-1].click();};
const pics=()=>$$('#sview .fb .img');

// before any files: the example's references show as not loaded
load(example);meta();
ok(pics()[0].textContent==='Not loaded: a1-live-together.jpg'&&pics()[6].textContent==='Not loaded: a2-distance.mp4','placeholders name the missing files',pics().map(p=>p.textContent));
ok($('#smstat').textContent==='0 of 2 file references in the spec found.'&&$('#smstat').classList.contains('warn'),'status before loading',$('#smstat').textContent);
ok($$('#sview p.warn').length===2&&/Image "creative\/a1-live-together.jpg" is not loaded/.test($$('#sview p.warn')[0].textContent),'each ad says what is missing');

// choosing the folder: other files are ignored, the right ones show
ok(add([file('Ads/creative/a1-live-together.jpg','image/jpeg'),file('Ads/creative/a2-distance.mp4','video/mp4'),file('Ads/creative/notes.txt','text/plain')])===2,'only images and videos are loaded');
ok(pics()[0].style.backgroundImage==='url("blob:Ads/creative/a1-live-together.jpg")','image found and shown',pics()[0].style.backgroundImage);
const v=pics()[6].querySelector('video');
ok(v&&v.getAttribute('src')==='blob:Ads/creative/a2-distance.mp4'&&v.muted&&v.controls,'video found and shown as a video');
ok($('#smstat').textContent==='2 files loaded. 2 of 2 file references in the spec found.'&&!$('#smstat').classList.contains('warn'),'status after loading',$('#smstat').textContent);
ok(!$$('#sview p.warn').length,'no missing warnings');

// matching: Windows paths, file URLs, case, %20, and the longest shared path wins between same-named files
const r=ref=>{const m=w.eval('resolve')(ref);return m&&m.url;};
add([file('Ads/old/hero.jpg','image/jpeg'),file('Ads/new/hero.jpg','image/jpeg'),file('Ads/new/My Hero.PNG','image/png')]);
ok(r('C:/Users/Sai/Ads/new/hero.jpg')==='blob:Ads/new/hero.jpg','longest matching path wins',r('C:/Users/Sai/Ads/new/hero.jpg'));
ok(r('C:\\Users\\Sai\\Ads\\old\\hero.jpg')==='blob:Ads/old/hero.jpg','Windows backslashes');
ok(r('file:///C:/Users/Sai/Ads/new/my%20hero.png')==='blob:Ads/new/My Hero.PNG','file:// link with %20, any case');
ok(r('a1-live-together.jpg')==='blob:Ads/creative/a1-live-together.jpg','file name alone');
ok(r('creative/missing.jpg')===null,'missing file is not matched to another');
ok(r('https://cdn.example.com/a.mp4')==='https://cdn.example.com/a.mp4'&&w.eval('resolve')('https://cdn.example.com/a.mp4').video,'web links are used as they are');

// a lone backslash in JSON: "C:\Ads\new\a1.jpg" either fails to parse or turns \n into a new line; both still work
const spec=ref=>'{"spec":"cloud-ad-previewer/v1","meta":{"campaigns":[{"name":"C","adSets":[{"name":"S","ads":[{"name":"A","hooks":["h"],"headlines":["t"],"body":"b","image":"'+ref+'"}]}]}]}}';
add([file('Ads/new/a1.jpg','image/jpeg')]);
load(spec('C:\\Ads\\new\\a1.jpg'));meta();
ok(!$$('#serr li').length&&pics()[0].style.backgroundImage==='url("blob:Ads/new/a1.jpg")','single backslashes in the JSON',[$$('#serr li').map(l=>l.textContent),pics()[0].style.backgroundImage]);
load(spec('C:\\\\Ads\\\\new\\\\a1.jpg'));meta();
ok(pics()[0].style.backgroundImage==='url("blob:Ads/new/a1.jpg")','escaped backslashes');

// dropping files on the tab: media is added, a spec file is loaded
const dropped=[file('drop/a2-distance.mp4','video/mp4')];
const ev=new w.Event('drop');ev.dataTransfer={files:dropped};$('#spec').dispatchEvent(ev);
ok(w.eval('media').has('drop/a2-distance.mp4'),'dropped video is added');

// references survive export unchanged
load(example);
const out=w.eval('exportSpec')();
ok(out.meta.campaigns[0].adSets[0].ads[1].video==='creative/a2-distance.mp4'&&out.meta.campaigns[0].adSets[0].ads[0].image==='creative/a1-live-together.jpg','export keeps image and video references');

// the Facebook tab takes a video too
const f=new w.File(['x'],'clip.mp4',{type:'video/mp4'});
Object.defineProperty($('#pic'),'files',{value:[f]});$('#pic').dispatchEvent(new w.Event('change'));
ok($('#ads .fb .img video'),'Facebook tab shows an uploaded video');

console.log(fail?fail+' failing':'all media ok');
process.exitCode=fail?1:0;
