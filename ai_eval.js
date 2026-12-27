// Usage: node ai_eval.js https://your-app.onrender.com   (writes ai_results.csv)
// Check every expected stage yourself first. 1 college, 2 department, 3 approval/redeem, 4 payment.
const fs=require("fs"),base=(process.argv[2]||"http://localhost:3000").replace(/\/$/,"");
const SET={1:["My form is under scrutiny at college","College clerk ne form wapas bheja","Institute level pe pending dikha raha hai","College has not forwarded my application","माझा अर्ज कॉलेजमध्ये अडकला आहे","कॉलेज ने मेरा फॉर्म वापस भेज दिया","Remark says upload fee receipt again, sent back by college","Clerk says verification baaki hai"],
2:["Pending at department level","College approved it but department has not","District social welfare office mein atka hai","विभाग स्तरावर अर्ज प्रलंबित आहे","Department scrutiny since three months","DDO level pending dikha raha hai","विभाग में आवेदन लंबित है"],
3:["Status approved, redeem button visible","Approved ho gaya, ab kya karu?","Second installment redeem nahi kiya","अर्ज मंजूर झाला आहे, पुढे काय?","I see Redeem under approved applications","Approved dikh raha hai but redeem pending","आवेदन मंज़ूर हो गया है, रिडीम करना है"],
4:["Redeemed but money not received","Payment under process since a month","Bank account not Aadhaar seeded, payment failed","Voucher redeem kiya, paisa nahi aaya","पैसे अजून खात्यात आले नाहीत","पेमेंट फेल बता रहा है","My bank account was closed and payment bounced","NPCI mapping error on payment"]};
(async()=>{
 const call=async(path,body,token,method="POST")=>{const r=await fetch(base+"/api/"+path,{method,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:body&&JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error);return d};
 const {token}=await call("signup",{name:"eval"+Date.now(),password:"eval-"+Math.random().toString(36).slice(2)});
 const rows=["expected,got,pass,source,question"];let ok=0,ai=0,n=0;
 try{for(const [want,list] of Object.entries(SET))for(const q of list){const r=await call("diagnose",{question:q},token),pass=r.stage==want;n++;ok+=pass;ai+=!!r.ai;rows.push([want,r.stage,pass,r.ai?"ai":"rules",'"'+q+'"'].join(","));await new Promise(s=>setTimeout(s,2600))}}
 finally{await call("account",null,token,"DELETE")}
 fs.writeFileSync("ai_results.csv","\ufeff"+rows.join("\n"));console.log(`${ok}/${n} correct, ${ai} answered by AI`);
})().catch(e=>{console.log("FAIL",e.message);process.exit(1)});
