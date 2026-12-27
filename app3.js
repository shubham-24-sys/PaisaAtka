
(()=>{const load=async()=>{if(!token)return;try{mem.length=0;mem.push(...await server("mycases","GET"));localStorage.setItem("cases",JSON.stringify(mem));route()}catch{}};
const api1=api;api=async(path,method,body)=>{const r=await api1(path,method,body);if(path==="login"||path==="signup"){token=r.token;await load()}return r};
const out=logout;logout=()=>{mem.length=0;try{localStorage.removeItem("cases")}catch{}out()};
const help=pages.help;pages.help=()=>{help();if(!token)return;$("m").insertAdjacentHTML("beforeend",'<div class="card"><h2>Account delete</h2><p>Account aur saare saved cases server se hat jayenge.</p><button id="da">Delete my account</button></div>');
$("da").onclick=async e=>{const b=e.target;if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Pakka? Dobara dabao";return}try{await server("account","DELETE");logout()}catch(x){b.textContent=x.message}}};
load()})();
