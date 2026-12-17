const fs=require('fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'dangerously'});const w=dom.window;
const run=s=>{w.document.getElementById('src').value=s;w.eval('parse()');return {data:JSON.parse(JSON.stringify(w.eval('data'))),warn:w.document.getElementById('warn').textContent};};
const H={H1:['Partner Visa Help'],H2:['Stop Putting Life On Hold'],D1:['You want a life together. We help you prove it.']};
const cases={
 colon:`H1: Partner Visa Help\nH2: Stop Putting Life On Hold\nD1: You want a life together. We help you prove it.`,
 counts:`H1: Partner Visa Help (17)\nH2: Stop Putting Life On Hold [25]\nD1: You want a life together. We help you prove it. (47 chars)`,
 countSlash:`H1: Partner Visa Help (17/30)\nH2: Stop Putting Life On Hold - 25/30\nD1: You want a life together. We help you prove it. 47/90`,
 countTrail:`H1: Partner Visa Help - 17 chars\nH2: Stop Putting Life On Hold 25 characters\nD1: You want a life together. We help you prove it. – 47`,
 words:`Headline 1: Partner Visa Help\nHeadline 2: Stop Putting Life On Hold\nDescription 1: You want a life together. We help you prove it.`,
 wordsHash:`Headline #1: Partner Visa Help\nHeadline #2 - Stop Putting Life On Hold\nDescription #1 = You want a life together. We help you prove it.`,
 shortWords:`HL1: Partner Visa Help\nHL2: Stop Putting Life On Hold\nDesc 1: You want a life together. We help you prove it.`,
 bullets:`- H1: Partner Visa Help\n* H2: Stop Putting Life On Hold\n• D1: You want a life together. We help you prove it.`,
 bold:`**H1:** Partner Visa Help\n**H2:** Stop Putting Life On Hold\n**D1:** You want a life together. We help you prove it.`,
 nosep:`H1 Partner Visa Help\nH2 Stop Putting Life On Hold\nD1 You want a life together. We help you prove it.`,
 tabs:`H1\tPartner Visa Help\t17\nH2\tStop Putting Life On Hold\t25\nD1\tYou want a life together. We help you prove it.\t47`,
 csv:`H1,Partner Visa Help,17\nH2,"Stop Putting Life On Hold",25\nD1,"You want a life together. We help you prove it.",47`,
 table:`| Type | Text | Chars |\n|---|---|---|\n| H1 | Partner Visa Help | 17 |\n| H2 | Stop Putting Life On Hold | 25 |\n| D1 | You want a life together. We help you prove it. | 47 |`,
 quoted:`H1: "Partner Visa Help"\nH2: “Stop Putting Life On Hold”\nD1: 'You want a life together. We help you prove it.'`,
 labelCount:`H1 (17): Partner Visa Help\nH2 (25): Stop Putting Life On Hold\nD1 (47): You want a life together. We help you prove it.`,
 crlf:`H1: Partner Visa Help\r\nH2: Stop Putting Life On Hold\r\nD1: You want a life together. We help you prove it.\r\n`,
 leadingZero:`H01: Partner Visa Help\nH02: Stop Putting Life On Hold\nD01: You want a life together. We help you prove it.`,
 sections:`Headlines\n1. Partner Visa Help\n2. Stop Putting Life On Hold\n\nDescriptions\n1. You want a life together. We help you prove it.`,
 sections2:`Headlines:\n- Partner Visa Help\n- Stop Putting Life On Hold\nDescriptions:\n- You want a life together. We help you prove it.`,
 wrapped:`H1: Partner Visa Help\nH2: Stop Putting Life On Hold\nD1: You want a life together.\nWe help you prove it.`,
 blankLines:`\n\nH1: Partner Visa Help\n\n\nH2: Stop Putting Life On Hold\n\nD1: You want a life together. We help you prove it.\n\n`,
 lower:`h1: Partner Visa Help\nh2: Stop Putting Life On Hold\nd1: You want a life together. We help you prove it.`,
};
// cases that must NOT invent labels inside the text
const tricky={
 inText:[`H1: Get Your H1B Help\nH2: Rated 4.9 by 2: clients\nD1: Call d 2 days ahead. We help with D1: style forms.`,{H1:['Get Your H1B Help'],H2:['Rated 4.9 by 2: clients'],D1:['Call d 2 days ahead. We help with D1: style forms.']}],
 midLine:`H1: Partner Visa Help\nH2: Stop Putting Life On Hold\nD1: You want a life together. We help you prove it.`,
 unicodeDash:[`H1 — Partner Visa Help\nH2 – Stop Putting Life On Hold\nD1 - You want a life together. We help you prove it.`,H],
 hyphenText:[`H1: Partner Visa Help\nH2: Stop Putting Life On-Hold - Now\nD1: You want a life together - we help.`,{H1:['Partner Visa Help'],H2:['Stop Putting Life On-Hold - Now'],D1:['You want a life together - we help.']}],
 parenEnd:[`H1: Partner Visa Help\nD1: Registered agents (MARN 1688088)`,{H1:['Partner Visa Help'],D1:['Registered agents (MARN 1688088)']}],
};
let fail=0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
for(const [n,s] of Object.entries(cases)){const r=run(s);if(!eq(r.data,H)){fail++;console.log('FAIL',n,JSON.stringify(r.data),r.warn);}}
for(const [n,v] of Object.entries(tricky)){const [s,exp]=Array.isArray(v)?v:[v,H];const r=run(s);if(!eq(r.data,exp)){fail++;console.log('FAIL',n,JSON.stringify(r.data),r.warn);}}
// never throws on junk
for(const s of ['','   ','|||','H','H1:','D99:','((((','\u200b','H1: (17)','headline','a'.repeat(5000),'H1:'+'x'.repeat(10000)]){try{run(s)}catch(e){fail++;console.log('THROW',JSON.stringify(s).slice(0,40),e.message)}}
console.log(fail?fail+' failing':'all google ok');process.exitCode=fail?1:0;
