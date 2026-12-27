// Usage: node test-live.js https://your-app.onrender.com
const base=(process.argv[2]||"http://localhost:3000").replace(/\/$/,"");
let token="";
const call=async(path,body,method)=>{const r=await fetch(base+"/api/"+path,{method:method||(body?"POST":"GET"),headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:body&&JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(path+": "+d.error);return d};
(async()=>{
 token=(await call("signup",{name:"test"+Date.now(),password:"Test-Pass9!"+Math.random().toString(36).slice(2)})).token;console.log("OK signup");
 try{const a=await call("agent",{history:"Student: paisa nahi aaya"});console.log("OK AI agent:",a.reply)}catch(e){console.log("FAIL AI:",e.message)}
 await call("mycases",{cases:[{id:"1",title:"test",level:0,done:false}]},"PUT");
 const c=await call("mycases");console.log(c.length===1?"OK case saved":"FAIL case not saved");
 await call("account",null,"DELETE");console.log("OK test account deleted");
})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
