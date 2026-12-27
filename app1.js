
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const S=["Submitted","College check","Department check","Approval","Payment","Money in bank"],L=["College scholarship clerk","Principal, in writing","MahaDBT grievance page"];
let token=null,mem=[],smp=null;try{const v=JSON.parse(localStorage.getItem("cases")||"[]");if(Array.isArray(v))mem=v}catch{}const keep=()=>{try{localStorage.setItem("cases",JSON.stringify(mem))}catch{}if(token)server("mycases","PUT",{cases:mem}).catch(()=>{})};window.claude?.use?.("sample").then(x=>smp=x).catch(()=>{});
const KB=[
[/^(hi+|hello|hey|namaste|namaskar|नमस्ते|नमस्कार)\b/,"Namaste! Apni problem likho, jaise: paisa nahi aaya, OTP nahi aa raha, document upload nahi ho raha."],
[/thank|dhanyav|shukriya|धन्यवाद/,"Koi baat nahi. Screenshot aur Application ID sambhal ke rakhna."],
[/complain|grievance|shikayat|principal|शिकायत|तक्रार/,"1. Pehle scholarship clerk se poochho.\n2. Jawab na mile to Principal ko likhit mein do.\n3. Phir MahaDBT grievance page par Application ID aur screenshot ke saath complaint karo."],
[/approv|redeem|insta|kist|किस्त|हप्ता/,"1. Approved Applications mein Redeem button dekho.\n2. Redeem ho chuka ho to bank mein Aadhaar seeding confirm karo.\n3. College se likhit status maango."],
[/seed|bank|बैंक|बँक/,"1. Bank jaakar Aadhaar seeding aur account active hone ki confirmation lo.\n2. Portal par bank status dekho."],
[/पैसा|पैसे/,"1. Portal par status aur Redeem button dekho.\n2. Bank mein Aadhaar seeding confirm karo.\n3. College se likhit status maango."]];
function offline(path,h){const q=h.split("Student: ").pop().split("\n")[0].toLowerCase();
const R=[[/otp|server|site|website|login/,4],[/aa?dh?a?ar|aadhar/,5],[/upload|fetch|docs?\b|document/,0],[/last date|deadline|tareekh/,3],[/duplicate|same|dobara/,7],[/caste|hostel|scheme/,6],[/paisa|paise|money|payment|pending|late|insta|kist|redeem|approv|bank/,1],[/reason|sent back|reject|scrutiny|samajh/,2],[/form|draft|tension/,8]];
const x=KB.find(r=>r[0].test(q));if(x){const t="Offline reply (not AI):\n"+x[1];return path==="chat"?{text:t}:{reply:t,done:false}};
const m=R.find(r=>r[0].test(q));
const text=m?"Offline jawab (AI nahi hai):\n"+EZ[m[1]][1].map((x,i)=>(i+1)+". "+x).join("\n"):"Offline jawab (AI nahi hai): Problem samajh nahi aayi. Portal par jo status ya error dikh raha hai wo likho, jaise payment pending, OTP, upload ya last date.";
return path==="chat"?{text}:{reply:text,done:!!m,title:m?EZ[m[1]][0]:"",message:m?"Respected Sir/Madam,\n"+EZ[m[1]][2]+"\nThank you.":""}}
async function api(path,method="GET",body){
if(path==="chat"||path==="agent"){const off=()=>offline(path,body.question||body.history);let t;return Promise.race([base(path,method,body),new Promise((_,no)=>t=setTimeout(no,90000))]).catch(off).finally(()=>clearTimeout(t))}
return base(path,method,body)}
async function server(path,method,body){
const r=await fetch("/api/"+path,{method,headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:body&&JSON.stringify(body)}),d=await r.json().catch(()=>({error:"Server error"}));
if(r.status===401&&token&&path!=="login")logout();if(!r.ok)throw new Error(d.error||"Server error");return d}
async function base(path,method,body){
if(["login","signup","diagnose","chat","docs","agent","compare"].includes(path))return server(path,method,body);
if(path==="cases"){if(method==="POST")mem.push({id:String(mem.length),title:body.title,level:0,due:Date.now()+7*864e5,done:false});keep();return mem}
const c=mem.find(c=>"cases/"+c.id===path);if(body.done)c.done=true;else{c.level=Math.min(2,c.level+1);c.due=Date.now()+7*864e5}keep();return c}
function logout(){token=null;location.hash="";route()}
const pages={
home(){const art=(d,c)=>`<svg viewBox="0 0 64 64" width="56" height="56" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${c}"><path d="${d}"/></svg>`;
const cards=(l)=>`<div class="g">${l.map(x=>`<div class="card rv">${art(x[2],"ic")}<h2>${x[0]}</h2>${x[1]}</div>`).join("")}</div>`;
$("m").innerHTML=`<h1>Scholarship ka paisa kahan atka hai?</h1><p>Find the blocker, get a plan and follow up until the money arrives.</p><a href="#agent"><button class="go">Trace my payment</button></a>
<svg viewBox="0 0 600 220" width="100%" role="img" aria-label="A coin travelling from the college to a bank"><path d="M90 170 Q300 20 510 170" fill="none" stroke="var(--brand)" stroke-width="4" stroke-dasharray="10 10" class="dash"/>
<g fill="var(--brand)"><path d="M30 150l60-35 60 35v10H30zM45 165h15v35H45zM82 165h15v35H82zM119 165h15v35h-15zM30 202h120v10H30z"/><path d="M450 150l60-35 60 35v10H450zM465 165h90v35h-90zM450 202h120v10H450z"/></g>
<g><circle r="22" fill="var(--pop)"/><text y="9" text-anchor="middle" font-size="26" fill="#1d1700">₹</text><animateMotion dur="4s" repeatCount="indefinite" path="M90 130 Q300 -10 510 130"/></g></svg>
<h2 class="rv">How it works</h2>${cards([["1. Tell us","Write what your portal shows, in Hinglish, Hindi, Marathi or English.","M10 12h44v30H28l-12 10V42h-6z"],["2. See the blocker","A six-stage trail shows where the payment may be stuck.","M28 12a16 16 0 1 0 0 32 16 16 0 0 0 0-32M40 40l14 14"],["3. Follow up","Send the complaint, track the date and escalate if needed.","M12 34l13 13 27-30"]])}
<h2 class="rv">Common problems</h2>${cards([["Approved, no money","Check whether an instalment still needs to be redeemed.","M10 20h44v28H10zM10 29h44"],["Payment processing","Confirm Aadhaar seeding and account status with your bank.","M8 24L32 10l24 14zM16 28v18M32 28v18M48 28v18M10 52h44"],["Sent back","Read the remark, correct only what it asks and resubmit.","M24 14L10 28l14 14M10 28h28a14 14 0 0 1 0 28"]])}
<h2 class="rv">Status ka matlab kya hai?</h2><div class="card rv"><ol class="t"><li><b>Submitted</b><br>Form bhej diya gaya hai.<br><span class="soft">Aap kya karo: Application ID aur screenshot sambhal ke rakho.</span></li><li><b>College check</b><br>College aapke documents dekh raha ho sakta hai.<br><span class="soft">Aap kya karo: Scholarship clerk se pooch lo ki kuch baaki to nahi.</span></li><li><b>Department check</b><br>Department level par jaanch ho sakti hai.<br><span class="soft">Aap kya karo: Status aur remark beech beech mein dekhte raho.</span></li><li><b>Approval</b><br>Application approve ya redeem ke stage par ho sakti hai.<br><span class="soft">Aap kya karo: Redeem button dikhe to check karo.</span></li><li><b>Payment</b><br>Paisa process ho raha ho sakta hai.<br><span class="soft">Aap kya karo: Bank se Aadhaar seeding aur account status confirm karo.</span></li><li><b>Money in bank</b><br>Paisa account mein aa gaya.<br><span class="soft">Aap kya karo: Passbook se amount aur instalment milao.</span></li></ol></div><p class="soft rv">Ye government website nahi hai. Aadhaar, bank number, password ya OTP kisi se share mat karo.</p>`;
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add("in")));document.querySelectorAll(".rv").forEach(e=>io.observe(e));
if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.querySelector("#m svg[role]").pauseAnimations()},
check(){$("m").innerHTML=`<h1>What happened?</h1><textarea id="q" rows="4" style="width:100%" placeholder="Approved dikha raha hai par paisa nahi aaya"></textarea><button class="go" id="ask">Find the blocker</button><div id="o"></div>`;
$("ask").onclick=async()=>{const o=$("o"),btn=$("ask");btn.disabled=true;o.textContent="Checking...";try{const q=$("q").value,r=await api("diagnose","POST",{question:q});
o.innerHTML=`<div class="card now"><h2>${esc(r.reason)}</h2>${r.ai?"AI answer. Confirm with your college.":"Basic rule-based answer."}</div><div class="card"><ol class="t">${S.map((s,i)=>`<li class="${i==r.stage?"h":""}">${s}</li>`).join("")}</ol></div><div class="card"><h2>Recovery plan</h2><ol>${r.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div><div class="card"><h2>Complaint</h2><textarea id="c" rows="9" style="width:100%">${esc(r.message)}</textarea><button id="cp">Copy</button><button id="wa">Share on WhatsApp</button><button class="go" id="tk">Track this case</button></div>`;
$("cp").onclick=()=>navigator.clipboard.writeText($("c").value).then(()=>$("cp").textContent="Copied");
$("wa").onclick=()=>open("https://wa.me/?text="+encodeURIComponent($("c").value),"_blank","noopener");
$("tk").onclick=async()=>{await api("cases","POST",{title:r.reason});location.hash="cases"}}catch(e){o.textContent=e.message}btn.disabled=false}},
async cases(){const list=await api("cases");$("m").innerHTML=`<h1>My cases</h1><p>${list.filter(c=>!c.done).length} open, ${list.filter(c=>c.done).length} resolved</p>`+list.map(c=>`<div class="card"><h2>${esc(c.title)}</h2>${c.done?"Money received":`With: ${L[c.level]}<br>Follow up on ${new Date(c.due).toLocaleDateString("en-IN")}<button data-id="${c.id}">Escalate</button><button class="go" data-id="${c.id}" data-done="1">Money received</button>`}</div>`).join("");
document.querySelectorAll("[data-id]").forEach(b=>b.onclick=async()=>{await api("cases/"+b.dataset.id,"PATCH",{done:!!b.dataset.done});pages.cases()})},
help(){$("m").innerHTML=`<h1>Help</h1><div class="card"><a href="https://mahadbt.maharashtra.gov.in/Grievance/Grievance">MahaDBT grievance page</a></div><p>Student prototype, not a government website. Never enter Aadhaar, bank numbers or OTPs.</p>`}};
const plain=pages.check;
const mic=id=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return;const sel=document.createElement("select"),b=document.createElement("button");
[["hi-IN","हिंदी"],["mr-IN","मराठी"],["en-IN","English"]].forEach(x=>sel.add(new Option(x[1],x[0])));sel.setAttribute("aria-label","Voice language");b.textContent="🎤 Bol kar batao";
b.onclick=()=>{const r=new R();r.lang=sel.value;b.textContent="Sun raha hoon...";r.onresult=e=>$(id).value+=e.results[0][0].transcript+" ";r.onerror=()=>b.textContent="Mic nahi chala, type karo";r.onend=()=>{if(b.textContent.startsWith("Sun"))b.textContent="🎤 Bol kar batao"};r.start()};$(id).after(sel,b)};
pages.check=()=>{plain();let log="";$("m").insertAdjacentHTML("beforeend",`<div class="card"><h2>AI problem solver</h2><p>Apni problem poochho, phir follow-up bhi.</p><div id="log" style="white-space:pre-wrap"></div><textarea id="cq" rows="3" style="width:100%"></textarea><button class="go" id="send">Ask AI</button></div>`);
mic("q");setTimeout(()=>mic("cq"));
$("send").onclick=async()=>{const q=$("cq").value.trim().replace(/\d[\d ]{7,}\d/g,"[removed]"),btn=$("send"),out=$("log");if(!q)return;btn.disabled=true;const next=log+"\nStudent: "+q;out.textContent=next+"\n\nSoch raha hoon...";
try{const r=await api("chat","POST",{question:next});log=next+"\nPaisaAtka: "+r.text+"\n";out.textContent=log;$("cq").value=""}catch(e){out.textContent=next+"\n"+e.message}btn.disabled=false}};
const dcDone={};
pages.docs=()=>{const TY=["Income certificate","Caste certificate","Caste validity certificate","Non-creamy layer certificate","Domicile certificate","Fee receipt","Marksheet","Admission proof (CAP letter)","Bank passbook","Hostel certificate"];
const NEED={"Open / EBC / EWS / SEBC":["Income certificate","Domicile certificate","Marksheet","Fee receipt","Admission proof (CAP letter)","Bank passbook"],"SC / ST":["Income certificate","Caste certificate","Domicile certificate","Marksheet","Fee receipt","Admission proof (CAP letter)","Bank passbook"],"OBC / VJNT / SBC":["Income certificate","Caste certificate","Non-creamy layer certificate","Domicile certificate","Marksheet","Fee receipt","Admission proof (CAP letter)","Bank passbook"]};
$("m").innerHTML=`<h1>AI DocCheck</h1><p style="text-align:center">Upload. Verify. Fix. Apply confidently.</p><div class="card"><p><b>Cover Aadhaar and bank account numbers first.</b> Photos are sent to an AI service. This is a first check, not official verification.</p><label for="ty">Document type</label><select id="ty">${TY.map(x=>`<option>${x}</option>`).join("")}</select><label for="nm">Name as on the application</label><input id="nm"><label for="dob">Date of birth (optional)</label><input id="dob" type="date"><label for="f">Photos (JPG or PNG, up to 3 pages)</label><input id="f" type="file" accept="image/jpeg,image/png" multiple><button class="go" id="vf">Check document</button><p id="res" role="status"></p></div><div id="dcr"></div>
<div class="card"><h2>Scholarship document checklist</h2><select id="dcs" aria-label="Category">${Object.keys(NEED).map(k=>`<option>${k}</option>`).join("")}</select><label><input type="checkbox" id="dch" style="width:auto"> Hostel</label><ul id="dcl"></ul><p>Typical list only. Confirm your scheme's requirements on MahaDBT or with your college.</p></div>`;
const list=()=>{const need=[...NEED[$("dcs").value]];if($("dch").checked)need.push("Hostel certificate");$("dcl").innerHTML=need.map(x=>`<li>${x}: <b>${dcDone[x]==="ok"?"Checked, looks OK":dcDone[x]?"Needs fixing":"Not checked yet"}</b></li>`).join("")};
$("dcs").onchange=$("dch").onchange=list;list();
const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
$("vf").onclick=async()=>{const files=[...$("f").files].slice(0,3),out=$("res"),box=$("dcr"),btn=$("vf"),type=$("ty").value;box.textContent="";if(!files.length){out.textContent="Choose a photo first.";return}btn.disabled=true;out.textContent="Checking...";
try{const images=[],local=[];if($("f").files.length>3)local.push("Only the first 3 photos were checked.");
for(const [n,file] of files.entries()){const img=await createImageBitmap(file),k=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
if(Math.min(img.width,img.height)<700)local.push("Photo "+(n+1)+": low resolution, text may be unreadable.");images.push(c.toDataURL("image/jpeg",.8))}
local.forEach(t=>box.append(el("p",t)));
const r=await api("docs","POST",{type,student:$("nm").value,dob:$("dob").value,images});
const WORD={ok:"Looks OK",fix:"Needs fixing",unreadable:"Cannot read"},MARK={pass:"✅ No problem seen",warn:"⚠️ Check this",fail:"❌ Problem",unknown:"❔ Could not check"};
dcDone[type]=r.verdict;list();out.textContent="";
const head=el("div",null,"card");head.append(el("h2",type+": "+WORD[r.verdict]),el("p",r.summary));box.append(head);
const g=el("div",null,"g");[["validity","Document validity"],["matching","Information matching"],["quality","Document quality"],["tampering","Possible tampering"]].forEach(([k,t])=>{const d=el("div",null,"card"),v=r.checks[k];d.append(el("h2",t),el("p",MARK[v.status]),el("p",v.note));g.append(d)});box.append(g);
if(r.fixes.length){const d=el("div",null,"card"),ul=el("ul");r.fixes.forEach(t=>ul.append(el("li",t)));d.append(el("h2","How to fix"),ul);box.append(d)}
box.append(el("p","A tampering warning is not proof of fraud, and no warning is not proof that a document is genuine."))}catch(e){out.textContent=e.message}btn.disabled=false}};
pages.login=()=>{let mode="login";$("m").innerHTML=`<div class="lg"><div class="lg-art"><h2>Atka hua paisa,<br>wapas raaste par.</h2><svg viewBox="0 0 300 170" width="100%" aria-hidden="true"><path d="M20 140 C90 140 90 40 160 60 S240 90 280 30" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-dasharray="8 9" class="dash"/><g><circle r="19" fill="#ff9f1c"/><text y="8" text-anchor="middle" font-size="23" fill="#1d1700">₹</text><animateMotion dur="5s" repeatCount="indefinite" path="M20 140 C90 140 90 40 160 60 S240 90 280 30"/></g></svg><ul><li>Pata karo paisa kahan atka hai</li><li>Complaint ek click mein</li><li>Follow-up ki taareekh yaad rakho</li></ul></div>
<div class="lg-form"><h2 id="lt">Welcome back</h2><p>Log in to save and track your cases.</p><p class="soft">Demo login: apna asli password mat daalo.</p><label for="u">Username</label><span aria-hidden="true"> *</span><input id="u" autocomplete="username" required><label for="p">Password</label><span aria-hidden="true"> *</span><input id="p" type="password" required><p class="soft" id="ph" hidden></p><label class="show"><input type="checkbox" id="sh"> Show password</label><button class="go" id="sub">Log in</button><button class="link" id="sw">New here? Create account</button><p id="e" role="alert"></p></div></div>`;
const weak=v=>[[v.length>=8,"8+ characters"],[/[A-Z]/.test(v),"1 capital letter (A-Z)"],[/[a-z]/.test(v),"1 small letter (a-z)"],[/\d/.test(v),"1 number (0-9)"],[/[^A-Za-z0-9\s]/.test(v),"1 symbol (@ # ! etc.)"]].filter(x=>!x[0]).map(x=>x[1]);
const hint=()=>{const m=weak($("p").value);$("ph").hidden=mode!=="signup";$("ph").textContent=m.length?"Strong password banao. Abhi chahiye: "+m.join(", "):"Strong password ✅"};$("p").oninput=hint;
$("sh").onchange=e=>$("p").type=e.target.checked?"text":"password";
$("sw").onclick=()=>{mode=mode==="login"?"signup":"login";const n=mode==="signup";$("lt").textContent=n?"Create your account":"Welcome back";$("sub").textContent=n?"Create account":"Log in";$("sw").textContent=n?"Have an account? Log in":"New here? Create account";$("p").autocomplete=n?"new-password":"current-password";$("e").textContent="";hint()};
$("sub").onclick=async()=>{try{if(!$("u").value.trim()||!$("p").value.trim())throw new Error("Username aur password dono bharna zaroori hai");if(mode==="signup"){if($("u").value.trim().length<3)throw new Error("Username kam se kam 3 characters ka rakho");if(weak($("p").value).length)throw new Error("Password weak hai. Strong password banao.")}token=(await api(mode,"POST",{name:$("u").value,password:$("p").value})).token;try{localStorage.setItem("t",token)}catch{}location.hash="home"}catch(e){$("e").textContent=e.message}}};
pages.agent=()=>{let log="";$("m").innerHTML=`<h1>AI agent</h1><div class="card"><div id="al" style="white-space:pre-wrap">Batao, scholarship mein kya problem hai?</div><textarea id="ai" rows="3" style="width:100%"></textarea><button class="go" id="as">Send</button><div id="act"></div></div>`;
$("as").onclick=async()=>{const q=$("ai").value.trim().replace(/\d[\d ]{7,}\d/g,"[removed]"),btn=$("as");if(!q)return;btn.disabled=true;const next=log+"\nStudent: "+q;$("al").textContent=next+"\n...";
try{const r=await api("agent","POST",{history:next});log=next+"\nAgent: "+r.reply;$("al").textContent=log;$("ai").value="";$("act").innerHTML="";
if(r.done){$("act").innerHTML=`<textarea id="am" rows="8" style="width:100%"></textarea><p>Save this case with a 7 day reminder?</p><button class="go" id="ok">Yes, save it</button>`;$("am").value=r.message||"";$("ok").onclick=async()=>{await api("cases","POST",{title:r.title||"Scholarship case"});location.hash="cases"}}}catch(e){$("al").textContent=next+"\n"+e.message}btn.disabled=false}};
const HI={"Home":["होम","मुख्यपृष्ठ"],"AI Agent":["AI एजेंट","AI एजंट"],"Find My Problem":["मेरी समस्या खोजें","माझी समस्या शोधा"],"Documents":["दस्तावेज़","कागदपत्रे"],"Dashboard":["मेरे केस","माझी प्रकरणे"],"Help":["मदद","मदत"],"Toolkit":["टूलकिट","टूलकिट"],"Log in":["लॉग इन","लॉग इन"],"Log out":["लॉग आउट","लॉग आउट"],"Trace my payment":["मेरा पैसा खोजें","माझे पैसे शोधा"],"Scholarship ka paisa kahan atka hai?":["स्कॉलरशिप का पैसा कहाँ अटका है?","शिष्यवृत्तीचे पैसे कुठे अडकले?"],"Find the blocker, get a plan and follow up until the money arrives.":["रुकावट पहचानें, प्लान पाएँ और पैसा आने तक फॉलो-अप करें।","अडथळा ओळखा, योजना मिळवा आणि पैसे येईपर्यंत पाठपुरावा करा."],"How it works":["यह कैसे काम करता है","हे कसे काम करते"],"Common problems":["आम समस्याएँ","नेहमीच्या समस्या"],"Questions":["सवाल","प्रश्न"],"Send":["भेजें","पाठवा"],"Find the blocker":["रुकावट खोजें","अडथळा शोधा"],"Check document":["दस्तावेज़ जाँचें","कागदपत्र तपासा"]};
Object.assign(HI,{"Easy Help": ["आसान मदद", "सोपी मदत"], "Aapki problem kya hai?": ["आपकी समस्या क्या है?", "तुमची समस्या काय आहे?"], "Approved hai par paisa nahi aaya": ["अप्रूव है पर पैसा नहीं आया", "मंजूर आहे पण पैसे आले नाहीत"], "Payment under process dikha raha hai": ["पेमेंट प्रोसेस में दिखा रहा है", "पेमेंट प्रक्रियेत दिसत आहे"], "Application abhi bhi under scrutiny hai": ["आवेदन अभी भी जाँच में है", "अर्ज अजूनही तपासणीत आहे"], "Form sent back ho gaya": ["फ़ॉर्म वापस भेजा गया", "फॉर्म परत पाठवला"], "Document upload nahi ho raha": ["दस्तावेज़ अपलोड नहीं हो रहा", "कागदपत्र अपलोड होत नाही"], "Document fetch nahi ho raha": ["दस्तावेज़ फ़ेच नहीं हो रहा", "कागदपत्र फेच होत नाही"], "Paisa late aata hai": ["पैसा देर से आता है", "पैसे उशिरा येतात"], "Kuch aur problem hai": ["कोई और समस्या है", "दुसरी समस्या आहे"], "1. Tell us": ["1. हमें बताएँ", "1. आम्हाला सांगा"], "Write what your portal shows, in Hinglish, Hindi, Marathi or English.": ["पोर्टल पर जो दिख रहा है, अपनी भाषा में लिखें।", "पोर्टलवर जे दिसते ते तुमच्या भाषेत लिहा."], "2. See the blocker": ["2. रुकावट देखें", "2. अडथळा पाहा"], "A six-stage trail shows where the payment may be stuck.": ["छह चरणों से पता चलता है कि पैसा कहाँ अटका हो सकता है।", "सहा टप्प्यांतून पैसे कुठे अडकले असतील ते दिसते."], "3. Follow up": ["3. फ़ॉलो-अप करें", "3. पाठपुरावा करा"], "Send the complaint, track the date and escalate if needed.": ["शिकायत भेजें, तारीख याद रखें, ज़रूरत हो तो आगे बढ़ाएँ।", "तक्रार पाठवा, तारीख लक्षात ठेवा, गरज असल्यास पुढे न्या."], "Approved, no money": ["अप्रूव, पर पैसा नहीं", "मंजूर, पण पैसे नाहीत"], "Check whether an instalment still needs to be redeemed.": ["देखें कि कोई किस्त रिडीम करनी बाकी तो नहीं।", "एखादा हप्ता रिडीम करायचा बाकी आहे का ते पाहा."], "Payment processing": ["पेमेंट प्रोसेस में", "पेमेंट प्रक्रियेत"], "Confirm Aadhaar seeding and account status with your bank.": ["बैंक से आधार सीडिंग और खाते की स्थिति पूछें।", "बँकेत आधार सीडिंग आणि खात्याची स्थिती विचारा."], "Sent back": ["वापस भेजा गया", "परत पाठवले"], "Read the remark, correct only what it asks and resubmit.": ["टिप्पणी पढ़ें, वही सुधारें और दोबारा भेजें।", "शेरा वाचा, तेवढेच सुधारा आणि पुन्हा पाठवा."], "Status ka matlab kya hai?": ["स्टेटस का मतलब क्या है?", "स्टेटसचा अर्थ काय?"], "Submitted": ["जमा हुआ", "सादर केले"], "Form bhej diya gaya hai.": ["फ़ॉर्म भेज दिया गया है।", "फॉर्म पाठवला आहे."], "Aap kya karo: Application ID aur screenshot sambhal ke rakho.": ["आप क्या करें: आवेदन ID और स्क्रीनशॉट संभालकर रखें।", "तुम्ही काय करा: अर्ज ID आणि स्क्रीनशॉट जपून ठेवा."], "College check": ["कॉलेज जाँच", "महाविद्यालय तपासणी"], "College aapke documents dekh raha ho sakta hai.": ["कॉलेज आपके दस्तावेज़ देख रहा हो सकता है।", "महाविद्यालय तुमची कागदपत्रे तपासत असू शकते."], "Aap kya karo: Scholarship clerk se pooch lo ki kuch baaki to nahi.": ["आप क्या करें: क्लर्क से पूछें कि कुछ बाकी तो नहीं।", "तुम्ही काय करा: काही बाकी आहे का ते क्लर्कला विचारा."], "Department check": ["विभाग जाँच", "विभाग तपासणी"], "Department level par jaanch ho sakti hai.": ["विभाग स्तर पर जाँच हो सकती है।", "विभाग स्तरावर तपासणी होत असू शकते."], "Aap kya karo: Status aur remark beech beech mein dekhte raho.": ["आप क्या करें: स्टेटस और टिप्पणी देखते रहें।", "तुम्ही काय करा: स्टेटस आणि शेरा पाहत राहा."], "Approval": ["मंज़ूरी", "मंजुरी"], "Application approve ya redeem ke stage par ho sakti hai.": ["आवेदन मंज़ूरी या रिडीम के चरण पर हो सकता है।", "अर्ज मंजुरी किंवा रिडीम टप्प्यावर असू शकतो."], "Aap kya karo: Redeem button dikhe to check karo.": ["आप क्या करें: Redeem बटन दिखे तो जाँचें।", "तुम्ही काय करा: Redeem बटण दिसल्यास तपासा."], "Payment": ["भुगतान", "पेमेंट"], "Paisa process ho raha ho sakta hai.": ["पैसा प्रोसेस हो रहा हो सकता है।", "पैसे प्रक्रियेत असू शकतात."], "Aap kya karo: Bank se Aadhaar seeding aur account status confirm karo.": ["आप क्या करें: बैंक से आधार सीडिंग और खाता जाँचें।", "तुम्ही काय करा: बँकेत आधार सीडिंग आणि खाते तपासा."], "Money in bank": ["पैसा बैंक में", "पैसे बँकेत"], "Paisa account mein aa gaya.": ["पैसा खाते में आ गया।", "पैसे खात्यात आले."], "Aap kya karo: Passbook se amount aur instalment milao.": ["आप क्या करें: पासबुक से रकम और किस्त मिलाएँ।", "तुम्ही काय करा: पासबुकमधून रक्कम आणि हप्ता जुळवा."], "Ye government website nahi hai. Aadhaar, bank number, password ya OTP kisi se share mat karo.": ["यह सरकारी वेबसाइट नहीं है। आधार, बैंक नंबर, पासवर्ड या OTP साझा न करें।", "ही सरकारी वेबसाइट नाही. आधार, बँक क्रमांक, पासवर्ड किंवा OTP सांगू नका."], "Apply karne se pehle ready rakho": ["आवेदन से पहले तैयार रखें", "अर्जापूर्वी तयार ठेवा"], "Income aur domicile certificate": ["आय और निवास प्रमाणपत्र", "उत्पन्न आणि अधिवास प्रमाणपत्र"], "Last marksheet aur fee receipt": ["पिछली मार्कशीट और फ़ीस रसीद", "मागील गुणपत्रिका आणि फी पावती"], "Caste certificate, agar lagu ho": ["जाति प्रमाणपत्र, अगर लागू हो", "लागू असल्यास जात प्रमाणपत्र"], "Bank aur Aadhaar": ["बैंक और आधार", "बँक आणि आधार"], "Aadhaar se seeded active bank account": ["आधार से जुड़ा चालू बैंक खाता", "आधार जोडलेले चालू बँक खाते"], "OTP ke liye chalu linked mobile number": ["OTP के लिए चालू लिंक मोबाइल नंबर", "OTP साठी चालू लिंक मोबाइल क्रमांक"], "Naam ki spelling sab jagah same": ["नाम की स्पेलिंग हर जगह एक जैसी", "नावाचे स्पेलिंग सगळीकडे सारखे"], "Proof sambhal ke": ["सबूत संभालकर रखें", "पुरावे जपून ठेवा"], "Application ID": ["आवेदन ID", "अर्ज ID"], "Submit aur error ke screenshots": ["जमा करने और एरर के स्क्रीनशॉट", "सबमिट आणि एररचे स्क्रीनशॉट"], "College ko diye message ki copy": ["कॉलेज को दिए संदेश की कॉपी", "महाविद्यालयाला दिलेल्या संदेशाची प्रत"], "Paisa atka hai to kise bolein": ["पैसा अटका हो तो किससे कहें", "पैसे अडकले तर कोणाला सांगावे"], "College scholarship clerk": ["कॉलेज स्कॉलरशिप क्लर्क", "महाविद्यालय शिष्यवृत्ती लिपिक"], "Status aur baaki kaam poochho.": ["स्टेटस और बाकी काम पूछें।", "स्टेटस आणि बाकी काम विचारा."], "Principal": ["प्राचार्य", "प्राचार्य"], "Jawab na mile to likhit mein do.": ["जवाब न मिले तो लिखित में दें।", "उत्तर न मिळाल्यास लेखी द्या."], "MahaDBT grievance page": ["MahaDBT शिकायत पेज", "MahaDBT तक्रार पान"], "Application ID aur screenshots ke saath complaint karo.": ["आवेदन ID और स्क्रीनशॉट के साथ शिकायत करें।", "अर्ज ID आणि स्क्रीनशॉटसह तक्रार करा."], "Ready message banao": ["तैयार संदेश बनाएँ", "तयार संदेश बनवा"], "Aur sawal? FAQs dekho": ["और सवाल? FAQs देखें", "आणखी प्रश्न? FAQs पाहा"], "Kya problem hai?": ["क्या समस्या है?", "काय समस्या आहे?"], "Docs upload ya fetch nahi ho raha": ["दस्तावेज़ अपलोड या फ़ेच नहीं हो रहा", "कागदपत्र अपलोड किंवा फेच होत नाही"], "Paisa late, pending ya installment atka": ["पैसा देर, पेंडिंग या किस्त अटकी", "पैसे उशिरा, प्रलंबित किंवा हप्ता अडकला"], "Koi reason nahi / instructions samajh nahi aaye": ["कारण नहीं बताया / निर्देश समझ नहीं आए", "कारण दिले नाही / सूचना समजत नाहीत"], "Last date pata nahi": ["आखिरी तारीख पता नहीं", "शेवटची तारीख माहीत नाही"], "Server ya OTP problem": ["सर्वर या OTP समस्या", "सर्व्हर किंवा OTP समस्या"], "Aadhaar problem": ["आधार समस्या", "आधार समस्या"], "Caste, scheme ya hostel scheme": ["जाति, योजना या हॉस्टल योजना", "जात, योजना किंवा वसतिगृह योजना"], "Same document baar baar": ["वही दस्तावेज़ बार-बार", "तेच कागदपत्र पुन्हा पुन्हा"], "Lamba form / bahut tension": ["लंबा फ़ॉर्म / बहुत तनाव", "लांब फॉर्म / खूप ताण"], "Ready message": ["तैयार संदेश", "तयार संदेश"], "Copy": ["कॉपी करें", "कॉपी करा"], "WhatsApp par bhejo": ["WhatsApp पर भेजें", "WhatsApp वर पाठवा"], "Draft isi phone par save hota hai. Aadhaar, bank number ya OTP mat likho.": ["ड्राफ़्ट इसी फ़ोन पर सेव होता है। आधार, बैंक नंबर या OTP न लिखें।", "मसुदा याच फोनवर सेव्ह होतो. आधार, बँक क्रमांक किंवा OTP लिहू नका."], "Last date": ["आखिरी तारीख", "शेवटची तारीख"], "Date save nahi hui.": ["तारीख सेव नहीं हुई।", "तारीख सेव्ह नाही."], "Form ke steps": ["फ़ॉर्म के चरण", "फॉर्मचे टप्पे"], "Documents scan kiye": ["दस्तावेज़ स्कैन किए", "कागदपत्रे स्कॅन केली"], "Personal aur income details": ["निजी और आय विवरण", "वैयक्तिक आणि उत्पन्न तपशील"], "Course aur hostel details": ["कोर्स और हॉस्टल विवरण", "कोर्स आणि वसतिगृह तपशील"], "Scheme chuni aur submit kiya": ["योजना चुनकर जमा किया", "योजना निवडून सबमिट केले"], "Application ID likh li": ["आवेदन ID लिख ली", "अर्ज ID लिहिला"], "Naam aur Application ID": ["नाम और आवेदन ID", "नाव आणि अर्ज ID"], "Document check": ["दस्तावेज़ जाँच", "कागदपत्र तपासणी"], "What happened?": ["क्या हुआ?", "काय झाले?"], "AI problem solver": ["AI समस्या समाधान", "AI समस्या निवारक"], "Ask AI": ["AI से पूछें", "AI ला विचारा"], "AI agent": ["AI एजेंट", "AI एजंट"], "My cases": ["मेरे केस", "माझी प्रकरणे"], "Welcome back": ["फिर से स्वागत है", "पुन्हा स्वागत"], "Log in to save and track your cases.": ["केस सेव और ट्रैक करने के लिए लॉग इन करें।", "प्रकरणे सेव्ह करण्यासाठी लॉग इन करा."], "Username": ["यूज़रनेम", "युझरनेम"], "Password": ["पासवर्ड", "पासवर्ड"], "Show password": ["पासवर्ड दिखाएँ", "पासवर्ड दाखवा"], "New here? Create account": ["नए हैं? खाता बनाएँ", "नवीन आहात? खाते बनवा"]});
const MORE={"Document checklist":["दस्तावेज़ सूची","कागदपत्रांची यादी"],"Choose category and hostel, then tick documents.":["श्रेणी और हॉस्टल चुनें, फिर दस्तावेज़ टिक करें।","प्रवर्ग आणि वसतिगृह निवडा, मग कागदपत्रांवर टिक करा."],"Open checklist":["सूची खोलें","यादी उघडा"],"Photo too large?":["फ़ोटो बड़ी है?","फोटो मोठा आहे?"],"Shrink it to fit the upload limit.":["अपलोड सीमा के अनुसार आकार छोटा करें।","अपलोड मर्यादेनुसार आकार लहान करा."],"Shrink photo":["आकार छोटा करें","आकार लहान करा"],"Last date":["अंतिम तारीख","शेवटची तारीख"],"Save date":["तारीख सेव करें","तारीख जतन करा"],"Change date":["तारीख बदलें","तारीख बदला"],"No date saved yet.":["अभी कोई तारीख सेव नहीं है।","अजून तारीख जतन केलेली नाही."],"The saved date has passed. Contact your college now.":["सेव की गई तारीख निकल गई। तुरंत कॉलेज से बात करें।","जतन केलेली तारीख निघून गेली. लगेच कॉलेजशी बोला."],"Today is the last date!":["आज अंतिम तारीख है!","आज शेवटची तारीख आहे!"]};
Object.assign(HI,MORE);
const EN={"Scholarship ka paisa kahan atka hai?":"Where is your scholarship money stuck?","Batao, scholarship mein kya problem hai?":"Tell me, what is the problem with your scholarship?","Aapki problem kya hai?":"What is your problem?","Approved hai par paisa nahi aaya":"Approved, but no money","Payment under process dikha raha hai":"Payment shows under process","Application abhi bhi under scrutiny hai":"Application is still under scrutiny","Form sent back ho gaya":"Form was sent back","Document upload nahi ho raha":"Document will not upload","Document fetch nahi ho raha":"Document will not fetch","Paisa late aata hai":"Money arrives late","Kuch aur problem hai":"Something else","Status ka matlab kya hai?":"What does each status mean?"};
let lang=0;function tr(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest("script,style,textarea,#al,#log"))continue;n.en??=n.nodeValue;const t=HI[n.en.trim()];const v=lang&&t?t[lang-1]:n.en;const out=v===n.en?v:n.en.replace(n.en.trim(),()=>v);if(n.nodeValue!==out)n.nodeValue=out}document.querySelectorAll("main [placeholder]").forEach(e=>{e.dataset.en??=e.placeholder;e.placeholder=(lang&&HI[e.dataset.en]?.[lang-1])||e.dataset.en})}
const ls=document.createElement("select");["English","हिंदी","मराठी"].forEach((x,i)=>ls.add(new Option(x,i)));ls.id="ls";ls.setAttribute("aria-label","Language");ls.onchange=()=>{lang=+ls.value;tr()};document.querySelector("main").prepend(ls);
new MutationObserver(()=>tr()).observe(document.querySelector("main"),{childList:true,subtree:true});
const FQ=[["My status says approved. Why no money?","An instalment may still need redeeming, or there may be a bank account issue."],["What is Aadhaar seeding?","It maps your Aadhaar to one bank account for benefit transfers. Ask your bank to confirm it."],["My form was sent back. What now?","Read the remark, correct what it asks and resubmit before the deadline."],["Where can I complain?","Start with your college, then use the MahaDBT grievance page."],["Can PaisaAtka see my application?","No. It works only from what you tell it."]];
let picked="";const agentBase=pages.agent;pages.agent=()=>{agentBase();if(picked){$("ai").value=picked;picked="";$("as").click()}};
const docsBase=pages.docs;pages.docs=()=>{docsBase();const w=document.createElement("p");w.setAttribute("role","alert");$("f").after(w);
$("f").onchange=async()=>{const f=$("f").files[0];w.textContent="";if(!f||!crypto.subtle)return;const h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",await f.arrayBuffer()))].join(".");let seen={};try{seen=JSON.parse(localStorage.getItem("dh")||"{}")}catch{}
if(seen[h]&&seen[h]!==$("ty").value)w.textContent="Yahi file aapne "+seen[h]+" ke liye bhi chuni thi. Sahi document check karo.";seen[h]=$("ty").value;try{localStorage.setItem("dh",JSON.stringify(seen))}catch{}}};
pages.toolkit=()=>{let d={cat:"Open / EBC / EWS / SEBC",host:false,done:{}};try{Object.assign(d,JSON.parse(localStorage.getItem("tk")||"{}"))}catch{}
const C={"Open / EBC / EWS / SEBC":["Rajarshi Shahu Maharaj fee scheme (EBC)","Dr. Panjabrao Deshmukh hostel allowance"],"SC":["Government of India Post-Matric Scholarship (SC)","Maintenance allowance for professional courses"],"OBC / VJNT / SBC":["Post-Matric Scholarship or tuition fee scheme","VJNT and SBC hostel maintenance allowance"],"ST":["Tribal Development post-matric scheme","Tribal Development hostel schemes"],"Minority":["Minority post-matric scholarship","Minority hostel schemes"]};
$("m").innerHTML=`<h1>Toolkit</h1><div class="card"><h2>Scheme aur documents</h2><select id="ct" aria-label="Category">${Object.keys(C).map(k=>`<option>${k}</option>`).join("")}</select><label><input type="checkbox" id="hs"> Main hostel mein rehta/rehti hoon</label><div id="sc"></div><p>Yeh sirf shuruaat hai. Eligibility, documents aur last date <a href="https://mahadbt.maharashtra.gov.in" target="_blank" rel="noopener">MahaDBT</a> ya college se confirm karo. Choices aur ticks apne aap save hote hain.</p></div>
<div class="card"><h2>Lamba form, chhote step</h2><ol><li>Pehle saare documents scan karke rakho.</li><li>Personal aur income details bharo.</li><li>Course aur hostel details bharo.</li><li>Sahi scheme chuno, submit karo aur application ID likh lo.</li></ol></div>
<div class="card"><h2>Koi reason nahi diya?</h2><textarea id="rq" rows="8" style="width:100%">Respected Sir/Madam,\n\nMy scholarship application is pending or delayed and no reason is shown. Please give me the reason in writing, the documents needed and the last date to submit them.\n\nName:\nApplication ID:\n\nThank you.</textarea><button class="go" id="rc">Copy application</button></div>
<div class="card"><h2>Server, OTP aur Aadhaar</h2><ul><li>Server down ho toh screenshot lo, baad mein try karo aur last date se pehle college ko batao.</li><li>OTP na aaye toh thodi der ruk kar dobara mangwao aur linked mobile number check karo.</li><li>OTP kisi ko mat batao. PaisaAtka kabhi OTP ya Aadhaar number nahi maangta.</li></ul></div>`;
const draw=()=>{d.cat=$("ct").value;d.host=$("hs").checked;const sch=C[d.cat].slice(0,d.host?2:1),docs=["Income certificate","Domicile certificate","Last marksheet","Fee receipt","Admission proof (CAP letter)","Bank account linked with Aadhaar"];if(!d.cat.startsWith("Open")&&d.cat!=="Minority")docs.push("Caste certificate","Caste validity or non-creamy layer, if asked");if(d.cat==="Minority")docs.push("Minority self-declaration");if(d.host)docs.push("Hostel certificate or rent agreement");
$("sc").innerHTML=`<h2>Schemes to check</h2><ul>${sch.map(x=>`<li>${x}</li>`).join("")}</ul><h2>Documents (${docs.filter(x=>d.done[x]).length}/${docs.length})</h2>${docs.map(x=>`<label style="display:block"><input type="checkbox" data-d="${x}" ${d.done[x]?"checked":""}> ${x}</label>`).join("")}<a href="#docs">Document ki photo check karo</a>`;
document.querySelectorAll("[data-d]").forEach(b=>b.onchange=()=>{d.done[b.dataset.d]=b.checked;draw()});try{localStorage.setItem("tk",JSON.stringify(d))}catch{}};
$("ct").value=d.cat;$("hs").checked=d.host;$("ct").onchange=$("hs").onchange=draw;draw();
$("rc").onclick=()=>navigator.clipboard.writeText($("rq").value).then(()=>$("rc").textContent="Copied",()=>$("rq").select())};
function route(){let h=location.hash.slice(1);if(h==="check")h="agent";if(!pages[h])h="home";if(!token&&h==="docs")h="login";
$("n").innerHTML=`<a class="logo" href="#home"><svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect width="40" height="40" rx="11" fill="var(--brand)"/><text x="17" y="28" text-anchor="middle" font-size="23" font-weight="800" fill="var(--on)">₹</text><path d="M29 22V9m-4 4 4-4 4 4" fill="none" stroke="var(--pop)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>Paisa<span>Atka</span></a><div class="menu"><a href="#home">Home</a><a href="#easy">Easy Help</a><a href="#agent">AI Agent</a><a href="#docs">Documents</a><a href="#toolkit">Toolkit</a><a href="#cases">Dashboard</a><a href="#help">Help</a></div><div class='auth'>${token?'<a href="#" id="out">Log out</a>':'<a href="#login">Log in</a>'}</div>`;
if(token)$("out").onclick=e=>{e.preventDefault();logout()};document.querySelectorAll(".menu a").forEach(a=>a.hash==="#"+h&&a.setAttribute("aria-current","page"));pages[h]()}
const EZ=[
["Docs upload ya fetch nahi ho raha",["Portal par likhi file type aur size limit check karo; photo seedhi aur saaf lo.","Fetch fail ho toh certificate number dobara check karo, ya allowed ho toh manual upload karo.","Error ka screenshot lo aur college ko dikhao."],"My document is not uploading or fetching on the portal. Screenshot attached. Please tell me how to submit it."],
["Paisa late, pending ya installment atka",["Portal par status aur Redeem button check karo.","Bank se confirm karo ki Aadhaar sahi account se seeded hai aur account active hai.","College se written status maango, phir grievance karo."],"My scholarship or instalment is still pending. Please tell me where it is held and what I need to do."],
["Koi reason nahi / instructions samajh nahi aaye",["Remark ka screenshot lo.","AI Agent tab mein wahi text paste karke aasaan bhasha mein poochho.","College se written reason aur required documents maango."],"No clear reason is shown for my application. Please give the reason in writing and the documents needed."],
["Last date pata nahi",["MahaDBT notice aur college notice board check karo.","College se date likhit mein lo aur neeche save karo."],"Please confirm in writing the last date for my scholarship application and any correction."],
["Server ya OTP problem",["Time ke saath screenshot lo.","Thodi der baad try karo; OTP ke liye linked mobile number aur network check karo.","OTP kisi ko mat batao. Last date paas ho toh college ko aaj hi likho."],"I could not complete my application due to a server or OTP error. Screenshot attached. Please note this and guide me."],
["Aadhaar problem",["Naam aur janm tareekh documents se match karo.","Mobile linking Aadhaar centre par, bank seeding bank mein check karo."],"I am facing an Aadhaar related problem in my scholarship application. Please tell me what to correct."],
["Caste, scheme ya hostel scheme",["Toolkit tab mein category aur hostel chuno.","Caste validity ya non-creamy layer chahiye ya nahi, college se confirm karo; banne mein time lag sakta hai."],"Please confirm which scholarship and hostel schemes apply to me and which certificates are required."],
["Same document baar baar",["Har file ka saaf naam rakho, jaise Income_2026.","Documents tab same file dobara chunne par warning deta hai."],"I have already submitted this document. Please confirm why it is needed again."],
["Lamba form / bahut tension",["Ek baar mein ek hi step karo aur neeche tick karo.","Atak jao toh college clerk ya kisi dost ke saath baitho."],"I need help completing my scholarship form. When can I visit?"]];
pages.easy=()=>{let d={p:0,msg:{},date:"",name:"",done:[]};try{Object.assign(d,JSON.parse(localStorage.getItem("ez")||"{}"))}catch{}
const save=()=>{try{localStorage.setItem("ez",JSON.stringify(d))}catch{}};
$("m").innerHTML=`<h1>Easy Help</h1><div class="card"><label for="ep">Kya problem hai?</label><select id="ep">${EZ.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join("")}</select><ol id="es"></ol></div>
<div class="card"><h2>Ready message</h2><input id="en" placeholder="Naam aur Application ID" aria-label="Naam aur Application ID"><textarea id="em" rows="5" aria-label="Message"></textarea><button class="go" id="ec">Copy</button><button id="ew">WhatsApp par bhejo</button><p class="soft">Draft isi phone par save hota hai. Aadhaar, bank number ya OTP mat likho.</p></div>
<div class="card"><h2>Last date</h2><input type="date" id="ed" aria-label="Last date"><p id="el"></p></div>
<div class="card"><h2>Form ke steps</h2>${["Documents scan kiye","Personal aur income details","Course aur hostel details","Scheme chuni aur submit kiya","Application ID likh li"].map((s,i)=>`<label style="display:block"><input type="checkbox" style="width:auto" data-s="${i}" ${d.done[i]?"checked":""}> ${s}</label>`).join("")}</div>`;
const full=()=>$("em").value+"\n\n"+$("en").value;
const show=()=>{d.p=+$("ep").value;$("es").innerHTML=EZ[d.p][1].map(x=>`<li>${x}</li>`).join("");$("em").value=d.msg[d.p]??"Respected Sir/Madam,\n"+EZ[d.p][2]+"\nThank you.";$("ec").textContent="Copy";save()};
const left=()=>{d.date=$("ed").value;save();if(!d.date){$("el").textContent="Date save nahi hui.";return}const n=Math.round((new Date(d.date+"T00:00")-new Date().setHours(0,0,0,0))/864e5);$("el").textContent=n<0?"Date nikal gayi. College se turant baat karo.":n===0?"Aaj last date hai.":n+" din baaki."};
$("ep").value=d.p;$("en").value=d.name;$("ed").value=d.date;show();left();
$("ep").onchange=show;$("ed").onchange=left;$("em").oninput=()=>{d.msg[d.p]=$("em").value;save()};$("en").oninput=()=>{d.name=$("en").value;save()};
$("ec").onclick=()=>navigator.clipboard.writeText(full()).then(()=>$("ec").textContent="Copied",()=>$("em").select());
$("ew").onclick=()=>open("https://wa.me/?text="+encodeURIComponent(full()),"_blank","noopener");
document.querySelectorAll("[data-s]").forEach(b=>b.onchange=()=>{d.done[b.dataset.s]=b.checked;save()})};
const moreHome=pages.home;pages.home=()=>{moreHome();const card=(t,l)=>`<div class="card"><h2>${t}</h2><ul>${l.map(x=>`<li>${x}</li>`).join("")}</ul></div>`;
$("m").insertAdjacentHTML("beforeend",`<h2>Apply karne se pehle ready rakho</h2><div class="g">${card("Documents",["Income aur domicile certificate","Last marksheet aur fee receipt","Caste certificate, agar lagu ho"])}${card("Bank aur Aadhaar",["Aadhaar se seeded active bank account","OTP ke liye chalu linked mobile number","Naam ki spelling sab jagah same"])}${card("Proof sambhal ke",["Application ID","Submit aur error ke screenshots","College ko diye message ki copy"])}</div>
<h2>Paisa atka hai to kise bolein</h2><div class="card"><ol class="t"><li><b>College scholarship clerk</b><br>Status aur baaki kaam poochho.</li><li><b>Principal</b><br>Jawab na mile to likhit mein do.</li><li><b>MahaDBT grievance page</b><br>Application ID aur screenshots ke saath complaint karo.</li></ol><a href="#easy">Ready message banao</a></div><p><a href="#help">Aur sawal? FAQs dekho</a></p>`)};
const helpBase=pages.help;pages.help=()=>{helpBase();$("m").insertAdjacentHTML("beforeend",`<h2>FAQs</h2>`+[...FQ,["Is this a government website?","No. It is a student project and cannot see or change your application."],["What should I never share?","Aadhaar numbers, bank numbers, passwords and OTPs."],["Does it guarantee payment?","No. It helps you find the next step and follow up."]].map(x=>`<details class="card"><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join(""))};
const HX=`Easy Help=आसान मदद
Status ka matlab*=स्टेटस का मतलब क्या है?
1. Tell us=1. हमें बताएँ
Write what your*=पोर्टल पर जो दिख रहा है, वह लिखें।
2. See the*=2. रुकावट देखें
A six-stage*=छह चरणों से पता चलता है कि पैसा कहाँ अटका हो सकता है।
3. Follow up=3. फॉलो-अप करें
Send the complaint*=शिकायत भेजें, तारीख याद रखें और ज़रूरत हो तो आगे बढ़ाएँ।
Approved, no*=मंज़ूर, पर पैसा नहीं
Check whether*=देखें कि कोई किस्त रिडीम करनी बाकी तो नहीं।
Payment processing=भुगतान जारी
Confirm Aadhaar*=बैंक से आधार सीडिंग और खाते की स्थिति पूछें।
Sent back=फॉर्म वापस आया
Read the remark*=टिप्पणी पढ़ें, वही सुधारें और दोबारा जमा करें।
Submitted=जमा हुआ
College check=कॉलेज जाँच
Department check=विभाग जाँच
Approval=मंज़ूरी
Payment=भुगतान
Money in bank=पैसा बैंक में
Form bhej*=फॉर्म भेज दिया गया है।
College aapke*=कॉलेज आपके दस्तावेज़ देख रहा हो सकता है।
Department level*=विभाग स्तर पर जाँच हो सकती है।
Application approve*=आवेदन मंज़ूरी या रिडीम के चरण पर हो सकता है।
Paisa process*=पैसा प्रोसेस हो रहा हो सकता है।
Paisa account*=पैसा खाते में आ गया।
Aap kya karo: Application*=आप क्या करें: आवेदन आईडी और स्क्रीनशॉट सँभालकर रखें।
Aap kya karo: Scholarship*=आप क्या करें: स्कॉलरशिप क्लर्क से पूछें कि कुछ बाकी तो नहीं।
Aap kya karo: Status*=आप क्या करें: स्टेटस और टिप्पणी बीच-बीच में देखें।
Aap kya karo: Redeem*=आप क्या करें: Redeem बटन दिखे तो जाँचें।
Aap kya karo: Bank*=आप क्या करें: बैंक से आधार सीडिंग और खाते की स्थिति पक्की करें।
Aap kya karo: Passbook*=आप क्या करें: पासबुक से राशि और किस्त मिलाएँ।
Ye government*=यह सरकारी वेबसाइट नहीं है। आधार, बैंक नंबर, पासवर्ड या OTP किसी को न बताएँ।
Apply karne*=आवेदन से पहले तैयार रखें
Documents=दस्तावेज़
Income aur*=आय और निवास प्रमाणपत्र
Last marksheet aur*=पिछली मार्कशीट और फीस रसीद
Caste certificate, agar*=जाति प्रमाणपत्र, यदि लागू हो
Bank aur*=बैंक और आधार
Aadhaar se*=आधार से जुड़ा चालू बैंक खाता
OTP ke liye*=OTP के लिए चालू लिंक्ड मोबाइल नंबर
Naam ki*=नाम की वर्तनी हर जगह एक जैसी
Proof sambhal*=सबूत सँभालें
Application ID=आवेदन आईडी
Submit aur*=जमा करने और एरर के स्क्रीनशॉट
College ko diye*=कॉलेज को दिए संदेश की कॉपी
Paisa atka hai to*=पैसा अटका है तो किसे बताएँ
College scholarship clerk=कॉलेज स्कॉलरशिप क्लर्क
Status aur baaki*=स्टेटस और बाकी काम पूछें।
Principal=प्राचार्य
Jawab na*=जवाब न मिले तो लिखित में दें।
MahaDBT grievance page=MahaDBT शिकायत पेज
Application ID aur*=आवेदन आईडी और स्क्रीनशॉट के साथ शिकायत करें।
Ready message banao=तैयार संदेश बनाएँ
Aur sawal*=और सवाल? FAQs देखें
Aapki problem*=आपकी समस्या क्या है?
Approved hai par*=मंज़ूर है पर पैसा नहीं आया
Payment under*=भुगतान प्रक्रिया में दिखा रहा है
Application abhi*=आवेदन अभी भी जाँच में है
Form sent back*=फॉर्म वापस भेज दिया गया
Document upload*=दस्तावेज़ अपलोड नहीं हो रहा
Document fetch*=दस्तावेज़ फ़ेच नहीं हो रहा
Paisa late*=पैसा देर से आता है
Kuch aur*=कोई और समस्या
Kya problem hai?=क्या समस्या है?
Docs upload ya*=दस्तावेज़ अपलोड या फ़ेच नहीं हो रहा
Paisa late, pending*=पैसा देर से, लंबित या किस्त अटकी
Koi reason nahi /*=कारण नहीं बताया / निर्देश समझ नहीं आए
Last date pata*=अंतिम तारीख पता नहीं
Server ya*=सर्वर या OTP समस्या
Aadhaar problem=आधार समस्या
Caste, scheme*=जाति, योजना या हॉस्टल योजना
Same document*=वही दस्तावेज़ बार-बार
Lamba form /*=लंबा फॉर्म / बहुत तनाव
Portal par likhi*=पोर्टल पर लिखी फ़ाइल का प्रकार और साइज़ जाँचें; साफ़ और सीधी फ़ोटो लें।
Fetch fail*=फ़ेच न हो तो प्रमाणपत्र नंबर जाँचें, या अनुमति हो तो खुद अपलोड करें।
Error ka*=एरर का स्क्रीनशॉट लेकर कॉलेज को दिखाएँ।
Portal par status*=पोर्टल पर स्टेटस और Redeem बटन देखें।
Bank se confirm*=बैंक से पूछें कि आधार सही खाते से जुड़ा है और खाता चालू है।
College se written status*=कॉलेज से लिखित स्टेटस माँगें, फिर शिकायत करें।
Remark ka*=टिप्पणी का स्क्रीनशॉट लें।
AI Agent tab*=AI एजेंट में वही लिखकर आसान भाषा में पूछें।
College se written reason*=कॉलेज से लिखित कारण और ज़रूरी दस्तावेज़ माँगें।
MahaDBT notice*=MahaDBT सूचना और कॉलेज नोटिस बोर्ड देखें।
College se date*=कॉलेज से तारीख लिखित में लेकर नीचे सेव करें।
Time ke*=समय सहित स्क्रीनशॉट लें।
Thodi der baad*=थोड़ी देर बाद कोशिश करें; लिंक्ड नंबर और नेटवर्क जाँचें।
OTP kisi*=OTP किसी को न बताएँ। तारीख पास हो तो आज ही कॉलेज को लिखें।
Naam aur janm*=नाम और जन्म तारीख दस्तावेज़ों से मिलाएँ।
Mobile linking*=मोबाइल लिंक आधार केंद्र पर और बैंक सीडिंग बैंक में जाँचें।
Toolkit tab*=टूलकिट में श्रेणी और हॉस्टल चुनें।
Caste validity ya*=जाति वैधता या नॉन-क्रीमी लेयर चाहिए या नहीं, कॉलेज से पूछें; बनने में समय लग सकता है।
Har file*=हर फ़ाइल का साफ़ नाम रखें, जैसे Income_2026।
Documents tab same*=वही फ़ाइल दोबारा चुनने पर दस्तावेज़ पेज चेतावनी देता है।
Ek baar*=एक बार में एक कदम करें और नीचे टिक करें।
Atak jao*=अटक जाएँ तो कॉलेज क्लर्क या किसी दोस्त के साथ बैठें।
Ready message=तैयार संदेश
Copy=कॉपी करें
Copied=कॉपी हो गया
WhatsApp par*=WhatsApp पर भेजें
Draft isi*=ड्राफ्ट इसी फ़ोन पर सेव होता है। आधार, बैंक नंबर या OTP न लिखें।
Last date=अंतिम तारीख
Date save nahi*=तारीख सेव नहीं हुई।
Date nikal*=तारीख निकल गई। कॉलेज से तुरंत बात करें।
Aaj last*=आज अंतिम तारीख है।
Form ke steps=फॉर्म के चरण
Documents scan*=दस्तावेज़ स्कैन किए
Personal aur income*=व्यक्तिगत और आय विवरण
Course aur hostel*=कोर्स और हॉस्टल विवरण
Scheme chuni*=योजना चुनकर जमा किया
Application ID likh*=आवेदन आईडी लिख ली
Scheme aur*=योजना और दस्तावेज़
Main hostel*=मैं हॉस्टल में रहता/रहती हूँ
Yeh sirf*=यह सिर्फ़ शुरुआत है। पात्रता, दस्तावेज़ और अंतिम तारीख
MahaDBT ya*=या कॉलेज से पक्का करें। आपकी पसंद अपने-आप सेव होती है।
Lamba form, chhote*=लंबा फॉर्म, छोटे चरण
Pehle saare*=पहले सारे दस्तावेज़ स्कैन करके रखें।
Personal aur income details bharo.=व्यक्तिगत और आय विवरण भरें।
Course aur hostel details bharo.=कोर्स और हॉस्टल विवरण भरें।
Sahi scheme*=सही योजना चुनें, जमा करें और आवेदन आईडी लिख लें।
Koi reason nahi diya?=कोई कारण नहीं बताया?
Copy application=आवेदन कॉपी करें
Server, OTP aur*=सर्वर, OTP और आधार
Server down*=सर्वर बंद हो तो स्क्रीनशॉट लें, बाद में कोशिश करें और तारीख से पहले कॉलेज को बताएँ।
OTP na*=OTP न आए तो थोड़ा रुककर दोबारा मँगाएँ और लिंक्ड नंबर जाँचें।
OTP kisi ko mat batao. Paisa*=OTP किसी को न बताएँ। PaisaAtka कभी OTP या आधार नंबर नहीं माँगता।
Schemes to check=देखने लायक योजनाएँ
Income certificate=आय प्रमाणपत्र
Domicile certificate=निवास प्रमाणपत्र
Last marksheet=पिछली मार्कशीट
Fee receipt=फीस रसीद
Admission proof*=प्रवेश प्रमाण (CAP पत्र)
Bank account linked*=आधार से जुड़ा बैंक खाता
Caste certificate=जाति प्रमाणपत्र
Marksheet=मार्कशीट
Bank passbook=बैंक पासबुक
Hostel certificate*=हॉस्टल प्रमाणपत्र या किराया अनुबंध
Document ki*=दस्तावेज़ की फ़ोटो जाँचें
Document check=दस्तावेज़ जाँच
Cover Aadhaar*=पहले आधार और बैंक खाता नंबर ढक दें।
The photo is*=फ़ोटो AI सेवा को भेजी जाती है। यह सिर्फ़ शुरुआती जाँच है, आधिकारिक सत्यापन नहीं।
AI agent=AI एजेंट
Batao, scholarship*=बताइए, स्कॉलरशिप में क्या समस्या है?
What happened?=क्या हुआ?
AI problem solver=AI समस्या सहायक
Apni problem*=अपनी समस्या पूछें, फिर आगे के सवाल भी।
My cases=मेरे केस
Escalate=आगे बढ़ाएँ
Money received=पैसा मिल गया
Student prototype*=यह छात्र प्रोजेक्ट है, सरकारी वेबसाइट नहीं। आधार, बैंक नंबर या OTP न डालें।
My status says*=स्टेटस मंज़ूर है, फिर पैसा क्यों नहीं?
An instalment may*=किस्त रिडीम करनी बाकी हो सकती है या बैंक खाते में दिक्कत हो सकती है।
What is Aadhaar*=आधार सीडिंग क्या है?
It maps*=यह लाभ राशि के लिए आपके आधार को एक बैंक खाते से जोड़ता है। बैंक से पुष्टि करें।
My form was*=मेरा फॉर्म वापस आया, अब क्या करूँ?
Read the remark, correct what*=टिप्पणी पढ़ें, सुधार करें और अंतिम तारीख से पहले दोबारा जमा करें।
Where can I*=शिकायत कहाँ करें?
Start with*=पहले कॉलेज से, फिर MahaDBT शिकायत पेज पर।
Can PaisaAtka*=क्या PaisaAtka मेरा आवेदन देख सकता है?
No. It works*=नहीं। यह आपकी बताई जानकारी पर ही चलता है।
Is this a*=क्या यह सरकारी वेबसाइट है?
No. It is a*=नहीं। यह छात्र प्रोजेक्ट है; आपका आवेदन देख या बदल नहीं सकता।
What should I*=क्या कभी शेयर न करें?
Aadhaar numbers*=आधार नंबर, बैंक नंबर, पासवर्ड और OTP।
Does it*=क्या पैसा मिलने की गारंटी है?
No. It helps*=नहीं। यह अगला कदम बताने और फॉलो-अप में मदद करता है।
Atka hua*=अटका हुआ पैसा,
wapas raaste*=वापस रास्ते पर।
Pata karo*=पता करें पैसा कहाँ अटका है
Complaint ek*=शिकायत एक क्लिक में
Follow-up ki*=फॉलो-अप की तारीख याद रखें
Welcome back=वापसी पर स्वागत है
Log in to save*=अपने केस सेव और ट्रैक करने के लिए लॉग इन करें।
Username=यूज़रनेम
Password=पासवर्ड
Create account=खाता बनाएँ
Show password=पासवर्ड दिखाएँ`.split("\n").map(l=>{const i=l.indexOf("=");return[l.slice(0,i),l.slice(i+1)]});
const HM=new Map(HX);
const hin=t=>{if(HI[t])return HI[t][0];if(HM.has(t))return HM.get(t);let m;if(m=t.match(/^(\d+) din baaki/))return m[1]+" दिन बाकी।";if(m=t.match(/^Documents \((.+)\)$/))return"दस्तावेज़ ("+m[1]+")";return HX.find(([k])=>k.endsWith("*")&&t.startsWith(k.slice(0,-1)))?.[1]};
tr=()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(n.parentElement.closest("script,style,textarea,#log"))continue;n.en??=n.nodeValue;const k=n.en.trim(),v=(lang===0?EN[k]:lang===1?hin(k):HI[k]?.[lang-1])||n.en;if(n.nodeValue!==v)n.nodeValue=v}
document.querySelectorAll("[placeholder]").forEach(e=>{e.dataset.ph??=e.placeholder;e.placeholder=(lang===1&&{"Naam aur Application ID":"नाम और आवेदन आईडी","Your name as on the application":"आवेदन के अनुसार आपका नाम","6+ characters":"6 या अधिक अक्षर"}[e.dataset.ph])||e.dataset.ph})};
const box=$("m");new MutationObserver(ms=>ms.forEach(x=>{if(x.target.id==="al"||x.target.id==="log")x.target.scrollIntoView({block:"end",behavior:"smooth"})})).observe(box,{childList:true,subtree:true});
box.addEventListener("keydown",e=>{const b={ai:"as",cq:"send"}[e.target.id];if(b&&e.key==="Enter"&&!e.shiftKey){e.preventDefault();$(b).click()}});
function bubbles(el){if(!el||el.querySelector(".bub"))return;const parts=el.textContent.split(/\n(?=Student: |Agent: |PaisaAtka: |\.\.\.$|\n?Soch raha)|\n(?=AI is )/).map(x=>x.trim()).filter(Boolean);if(!parts.length)return;
el.replaceChildren(...parts.map(x=>{const d=document.createElement("div");d.className="bub "+(x.startsWith("Student: ")?"me":"bot");d.textContent=x.replace(/^(Student|Agent|PaisaAtka): /,"");return d}));el.scrollTop=el.scrollHeight}
new MutationObserver(()=>{bubbles($("al"));bubbles($("log"))}).observe($("m"),{childList:true,subtree:true});
const agentOpts=pages.agent;pages.agent=()=>{agentOpts();$("ai").insertAdjacentHTML("beforebegin",`<h2>Aapki problem kya hai?</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.75rem;margin:.75rem 0">${["Approved hai par paisa nahi aaya","Payment under process dikha raha hai","Application abhi bhi under scrutiny hai","Form sent back ho gaya","Document upload nahi ho raha","Document fetch nahi ho raha","Paisa late aata hai","Kuch aur problem hai"].map(x=>`<button class="qk" style="margin:0">${x}</button>`).join("")}</div>`);document.querySelectorAll(".qk").forEach(b=>b.onclick=()=>{if($("as").disabled)return;if(b.textContent==="Something else"||b.textContent==="Kuch aur problem hai"||b.textContent==="कोई और समस्या"||b.textContent==="दुसरी समस्या आहे"||b.textContent==="कोई और समस्या है"){$("ai").focus();return}$("ai").value=b.textContent;$("as").click()})};
let dl=null;window.claude?.use?.("downloads").then(x=>dl=x).catch(()=>{});
const shrink=async(file,kb)=>{const img=await createImageBitmap(file),c=document.createElement("canvas"),g=c.getContext("2d");let k=Math.min(1,2000/Math.max(img.width,img.height)),q=.9,b;
for(let i=0;i<30;i++){c.width=Math.max(1,img.width*k);c.height=Math.max(1,img.height*k);g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);b=await new Promise(r=>c.toBlob(r,"image/jpeg",q));if(b.size<=kb*1024)return b;if(q>.5)q-=.1;else k*=.8}throw new Error("Itni chhoti size nahi ban payi. Limit badha kar try karo.")};
const easyMore=pages.easy;pages.easy=()=>{easyMore();$("m").insertAdjacentHTML("beforeend",`<div class="card" id="zip"><h2>Photo ki size chhoti karo</h2><p class="soft">Portal par likhi limit yahan daalo. Photo tumhare phone se bahar nahi jaati.</p><input type="file" id="zf" accept="image/jpeg,image/png" aria-label="Photo chuno"><label for="zk">Maximum size (KB)</label><input type="number" id="zk" value="200" min="20"><button class="go" id="zb">Chhota karo</button><p id="zm" role="status"></p><button id="zd" hidden>Download karo</button></div>`);
let out=null;$("zf").onchange=$("zk").oninput=()=>{out=null;$("zd").hidden=true;$("zm").textContent=""};
$("zb").onclick=async()=>{const f=$("zf").files[0],m=$("zm"),kb=+$("zk").value;out=null;$("zd").hidden=true;if(!f||!(kb>=20)){m.textContent="Photo chuno aur 20 KB se zyada limit likho.";return}m.textContent="Ban raha hai...";
try{out=await shrink(f,kb);m.textContent=Math.round(f.size/1024)+" KB se "+Math.ceil(out.size/1024)+" KB ho gayi. Upload se pehle photo saaf dikh rahi hai ye check karo.";$("zd").hidden=false}catch(e){m.textContent=e.message}};
$("zd").onclick=async()=>{try{if(dl)await dl.save({filename:"document.jpg",data:out});else{const a=document.createElement("a");a.href=URL.createObjectURL(out);a.download="document.jpg";a.click()}}catch{$("zm").textContent="Download nahi hua. Dobara try karo."}}};
const homeMore=pages.home;pages.home=()=>{homeMore();let date="",t={};try{date=JSON.parse(localStorage.getItem("ez")||"{}").date||"";t=JSON.parse(localStorage.getItem("tk")||"{}")}catch{}
const n=date?Math.round((new Date(date+"T00:00")-new Date().setHours(0,0,0,0))/864e5):null;
const msg=n===null?"No date saved yet.":n<0?"The saved date has passed. Contact your college now.":n===0?"Today is the last date!":n+" days left";
const ticks=Object.values(t.done||{}).filter(Boolean).length;
$("m").querySelector("h1").insertAdjacentHTML("beforebegin",`<div class="g"><div class="card${n!==null&&n<=5?" now":""}"><h2>Last date</h2><p><b>${msg}</b></p><a href="#easy">${date?"Change date":"Save date"}</a></div><div class="card"><h2>Document checklist</h2><p>${ticks?"Documents ready: "+ticks:"Choose category and hostel, then tick documents."}</p><a href="#toolkit">Open checklist</a></div><div class="card"><h2>Photo too large?</h2><p>Shrink it to fit the upload limit.</p><a href="#easy">Shrink photo</a></div></div>`)};
let rep=null;const api0=api;api=async(path,method="GET",body)=>{const r=await api0(path,method,body);
if(path==="cases"&&method==="POST"){const c=mem[mem.length-1];Object.assign(c,{id:String(Date.now()),opened:Date.now(),report:rep?.text||""});keep()}
if(path==="agent")setTimeout(()=>report(r));return r};
function report(r){const box=$("act");if(!box)return;$("rep")?.remove();rep=null;if(!r.done||!Array.isArray(r.facts))return;
const arr=x=>Array.isArray(x)?x:[],today=new Date().toLocaleDateString("en-IN"),st=Number.isInteger(r.stage)?r.stage:-1;
const F=arr(r.facts),P=arr(r.possible),T=arr(r.steps);
const text=["PaisaAtka case report ("+today+")","Based on the student's description. Not verified with MahaDBT.","","Student reported:",...F.map(x=>"- "+x),"","Possible reasons:",...P.map(x=>"- "+x.reason+" (because: "+x.evidence+")"),"","Next steps:",...T.map((x,i)=>(i+1)+". "+x.do+" | Why: "+x.why+" | Ask: "+x.who),"","Complaint:",r.message||""].join("\n");rep={text};
const li=a=>a.map(x=>`<li>${x}</li>`).join("");
box.insertAdjacentHTML("beforebegin",`<div id="rep"><div class="card"><h2>Tumne bataya</h2><ul>${li(F.map(esc))}</ul></div><div class="card"><h2>Ho sakti hai wajah</h2><ul>${li(P.map(x=>`<b>${esc(x.reason)}</b><br><span class="soft">Kyun: ${esc(x.evidence)}</span>`))}</ul></div><div class="card"><h2>Paise ka safar</h2><p class="soft">Andaza tumhari baat se (${today}). Portal par confirm karo.</p><ol class="t">${S.map((n,i)=>`<li class="${i===st?"h":""}">${n}${i===st?" (shayad yahan)":""}</li>`).join("")}</ol></div><div class="card"><h2>Ab kya karo</h2><ol>${li(T.map(x=>`<b>${esc(x.do)}</b><br><span class="soft">${esc(x.why)} Kisse: ${esc(x.who)}</span>`))}</ol><button class="go" id="cr">College ke liye poori report copy karo</button></div></div>`);
$("cr").onclick=()=>navigator.clipboard.writeText(text).then(()=>$("cr").textContent="Copy ho gayi",()=>$("cr").textContent="Copy nahi hua")}
pages.cases=()=>{const day=t=>t?new Date(t).toLocaleDateString("en-IN"):"-";
$("m").innerHTML=`<h1>My cases</h1><p>${mem.filter(c=>!c.done).length} open, ${mem.filter(c=>c.done).length} resolved</p>`+(mem.length?mem.map((c,i)=>`<div class="card"><h2>${esc(c.title)}</h2><p>Opened: ${day(c.opened)}<br>${c.done?"Resolved: "+day(c.closed):"Now with: "+L[c.level]+"<br>Follow up: "+day(c.due)}</p><label>Complaint reference number<input data-f="ref" data-i="${i}" value="${esc(c.ref||"")}"></label><label>Date submitted<input type="date" data-f="sent" data-i="${i}" value="${esc(c.sent||"")}"></label><label>Reply received<textarea data-f="note" data-i="${i}" rows="2">${esc(c.note||"")}</textarea></label>${c.done?"":`<button data-a="up" data-i="${i}">Escalate</button><button class="go" data-a="done" data-i="${i}">Money received</button>`}<button data-a="del" data-i="${i}">Delete</button></div>`).join(""):"<p>No cases yet. Start with AI Agent.</p>");
document.querySelectorAll("[data-f]").forEach(e=>e.oninput=()=>{mem[e.dataset.i][e.dataset.f]=e.value;keep()});
document.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const c=mem[b.dataset.i],a=b.dataset.a;if(a==="del"){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Pakka? Dobara dabao";return}mem.splice(b.dataset.i,1)}else if(a==="up"){c.level=Math.min(2,c.level+1);c.due=Date.now()+7*864e5}else{c.done=true;c.closed=Date.now()}keep();pages.cases()})};
const docsSafe=pages.docs;pages.docs=()=>{docsSafe();$("vf").insertAdjacentHTML("beforebegin",`<label><input type="checkbox" id="ok"> Main is photo ko AI ko bhejne ke liye razi hoon. ID numbers dhak diye hain.</label>`);const run=$("vf").onclick;$("vf").onclick=()=>$("ok").checked?run():$("res").textContent="Pehle upar wala box tick karo."};
const helpSafe=pages.help;pages.help=()=>{helpSafe();$("m").insertAdjacentHTML("beforeend",`<div class="card"><h2>Mera data</h2><p>Cases, drafts aur ticks is browser mein save hote hain.</p><button id="wipe">Sab data delete karo</button></div>`);$("wipe").onclick=e=>{const b=e.target;if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Pakka? Dobara dabao";return}mem.length=0;try{["cases","ez","tk","dh","t"].forEach(k=>localStorage.removeItem(k))}catch{}b.textContent="Delete ho gaya"}};
const nv=$("n"),place=()=>{const a=nv.querySelector(".auth");if(a&&ls.parentNode!==a){a.prepend(ls)}nv.querySelector("[aria-current]")?.scrollIntoView({block:"nearest",inline:"center"})};
new MutationObserver(place).observe(nv,{childList:true});
addEventListener("hashchange",route);route();tr();
