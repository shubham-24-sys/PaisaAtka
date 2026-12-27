const RULES=[[/redeem (kar diya|kiya|done)|redeemed|पैसा|पैसे|खाते|पेमेंट/i,4,"Payment may be processing, or a bank account issue may be blocking it.",["Ask your bank to confirm Aadhaar seeding and that the account is active.","Ask the scholarship section if a payment error is shown."]],
[/department|principal|विभाग/i,2,"The department or principal level check may be pending.",["Note the date the status first appeared.","Ask the college scholarship section which desk has it now."]],
[/redeem|approved/i,3,"An instalment may be waiting to be redeemed.",["Look for a Redeem button under Approved Applications.","If already redeemed, ask your bank to check NPCI Aadhaar seeding."]],
[/money|bank|process|payment|paisa/i,4,"Payment may be processing, or a bank account issue may be blocking it.",["Ask your bank to confirm Aadhaar seeding and that the account is active.","Ask the scholarship section if a payment error is shown."]],
[/./,1,"A check or correction may be pending at your college.",["Read the remark on your MahaDBT dashboard.","Ask the scholarship clerk what is pending."]]];
const realFetch=window.fetch?.bind(window);
window.fetch=async(url,o={})=>{if(typeof url!=="string"||!url.startsWith("/api/"))return realFetch(url,o);
const path=url.slice(5),b=o.body?JSON.parse(o.body):{},m=o.method||"GET";
const res=(d,s=200)=>({ok:s<400,status:s,json:async()=>d});
const rule=q=>{const r=RULES.find(x=>x[0].test(q))||RULES[RULES.length-1];return{stage:r[1],reason:r[2],steps:r[3],ai:false,message:"Respected Sir/Madam,\n\nMy MahaDBT scholarship is delayed: "+q+"\nPlease tell me what is pending.\n\nName:\nApplication ID:\n\nThank you."}};
const say=r=>r.reason+"\n"+r.steps.map((x,i)=>(i+1)+". "+x).join("\n");
if(path==="login"||path==="signup")return res({token:"demo"});
if(path==="diagnose")return res(rule(String(b.question||"")));
if(path==="chat")return res({text:say(rule(String(b.question||"").split("Student: ").pop()))});
if(path==="agent"){const r=rule(String(b.history||"").split("Student: ").pop());return res({reply:say(r),done:true,title:r.reason,message:r.message})}
if(path==="mycases"){try{if(m==="PUT")localStorage.setItem("pa-cases",JSON.stringify(b.cases||[]));return res(JSON.parse(localStorage.getItem("pa-cases")||"[]"))}catch{return res([])}}
if(path==="account"){try{localStorage.removeItem("pa-cases")}catch{}return res({ok:true})}
return res({error:"Ye feature GitHub Pages par nahi chalta, server chahiye."},400)};
