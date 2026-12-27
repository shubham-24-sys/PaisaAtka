// Checks diagnosis stage on sample problems. Usage: node eval.js http://localhost:3000
const base=(process.argv[2]||"http://localhost:3000").replace(/\/$/,"");
// [question, acceptable stages]  1 college, 2 department, 3 approval/redeem, 4 payment
const CASES=[["My application is under scrutiny at college",[1]],["College ne form sent back kar diya",[1]],
["Under scrutiny at department level for two months",[2]],["Approved hai par redeem button dikh raha hai",[3]],
["Redeem kar diya, bank mein paisa nahi aaya",[4]],["Payment failed, Aadhaar not seeded with bank",[4]],
["माझा अर्ज कॉलेजमध्ये प्रलंबित आहे",[1]],["मेरा पेमेंट प्रोसेस में है, खाते में पैसा नहीं आया",[4]]];
(async()=>{
 const post=async(path,body,token)=>{const r=await fetch(base+"/api/"+path,{method:body?"POST":"DELETE",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:body&&JSON.stringify(body)});return r.json()};
 const {token}=await post("signup",{name:"eval"+Date.now(),password:"Eval-Pass9!"+Math.random().toString(36).slice(2)});
 let ok=0,ai=0;
 for(const [q,want] of CASES){const r=await post("diagnose",{question:q},token),pass=want.includes(r.stage);ok+=pass;ai+=!!r.ai;console.log(pass?"PASS":"FAIL",r.ai?"ai   ":"rules",r.stage,q)}
 console.log(`\n${ok}/${CASES.length} correct, ${ai} answered by AI`);
 await post("account",null,token);
})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
