
pages.admin=()=>{$("m").innerHTML=`<h1>Admin analytics</h1><div class="card"><input id="ak" type="password" placeholder="Admin key" aria-label="Admin key"><button class="go" id="al2">Show</button><p id="ar" role="status"></p></div><div class="g" id="ag"></div>`;
$("al2").onclick=async()=>{const r=await fetch("/api/admin",{headers:{"x-admin-key":$("ak").value}}),d=await r.json();$("ar").textContent=r.ok?"":d.error;$("ag").innerHTML=r.ok?Object.entries(d).map(([n,v])=>`<div class="card"><h2>${esc(n)}</h2><p>${Number(v)}</p></div>`).join(""):""}};
route();
