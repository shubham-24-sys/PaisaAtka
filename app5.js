(()=>{const base=pages.docs;pages.docs=()=>{base();
const TY=["Income certificate","Caste certificate","Domicile certificate","Marksheet","Fee receipt","Bank passbook","Admission proof (CAP letter)"];
$("m").insertAdjacentHTML("beforeend",`<div class="card"><h2>Compare documents</h2><p>Choose 2 to 4 documents, one photo each. Cover Aadhaar and bank account numbers first.</p>${[0,1,2,3].map(i=>`<div><select id="ct${i}" aria-label="Type of document ${i+1}">${TY.map((t,n)=>`<option${n===i?" selected":""}>${t}</option>`).join("")}</select><input id="cf${i}" type="file" accept="image/jpeg,image/png" aria-label="Photo of document ${i+1}"></div>`).join("")}<label><input type="checkbox" id="cok" style="width:auto"> I agree to send these photos to the AI service.</label><button class="go" id="cmp">Compare and make report</button><p id="cst" role="status"></p><div id="crep"></div></div>`);
$("cmp").onclick=async()=>{const st=$("cst"),box=$("crep"),btn=$("cmp");box.textContent="";
const picked=[0,1,2,3].filter(i=>$("cf"+i).files[0]);if(picked.length<2){st.textContent="Choose at least 2 documents.";return}if(!$("cok").checked){st.textContent="Tick the consent box first.";return}
btn.disabled=true;st.textContent="Comparing...";
try{const docs=[];for(const i of picked){const img=await createImageBitmap($("cf"+i).files[0]),k=Math.min(1,1200/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);docs.push({type:$("ct"+i).value,image:c.toDataURL("image/jpeg",.8)})}
const r=await api("compare","POST",{docs});
const lines=["PaisaAtka document comparison","Date: "+new Date().toLocaleDateString("en-IN"),"",r.result,"",
...r.docs.flatMap(d=>[d.type+(d.readable?"":" (could not be read)"),"  Name: "+(d.name||"not found"),"  Date of birth: "+(d.dob||"not found"),"  Valid until: "+(d.validUntil||"not found")]),"",
"Issues and fixes:",...(r.issues.length?r.issues.map(x=>"- "+x):["- None seen in name, date of birth, validity or document type."]),"","AI pre-check only, not official verification. Check every detail against the originals."];
const pre=document.createElement("pre");pre.style.whiteSpace="pre-wrap";pre.textContent=lines.join("\n");
const dl=document.createElement("button");dl.textContent="Download report";dl.onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([pre.textContent],{type:"text/plain"}));a.download="paisaatka-report.txt";a.click()};
box.append(pre,dl);st.textContent=""}catch(e){st.textContent=e.message}btn.disabled=false}};
route()})();
