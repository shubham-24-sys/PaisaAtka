
(()=>{const days=v=>Math.round((new Date(v+"T00:00")-new Date().setHours(0,0,0,0))/864e5);
const status=v=>{if(!v)return"No date saved yet.";const n=days(v),d=new Date(v+"T00:00").toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"});return d+": "+(n<0?"date passed. Contact your college now.":n===0?"last date is today!":n+" days left.")};
const bad=v=>!v?"Pehle poori date chuno.":v<"2026-01-01"||v>"2035-12-31"?"Saal check karo.":"";
const read=()=>{try{return JSON.parse(localStorage.getItem("ez")||"{}")}catch{return{}}};
const home=pages.home;pages.home=()=>{home();const card=$("m").querySelector('.card a[href="#easy"]')?.closest(".card");if(!card)return;const art=$("m").querySelector('svg[role="img"]');if(art){const g=card.closest(".g");g.style.margin="1.5rem 0 2rem";art.after(g)}const v=read().date||"";
card.innerHTML='<h2>Last date</h2><p role="status"><b></b></p><input type="date" min="2026-01-01" max="2035-12-31" aria-label="Last date"><button class="go">Save date</button>';
const b=card.querySelector("b"),i=card.querySelector("input");b.textContent=status(v);i.value=v;card.classList.toggle("now",!!v&&days(v)<=5);
card.querySelector("button").onclick=()=>{const e=bad(i.value);if(e){b.textContent=e;return}try{const d=read();d.date=i.value;localStorage.setItem("ez",JSON.stringify(d));route()}catch{b.textContent="Is browser mein date save nahi ho payi."}}};
const easy=pages.easy;pages.easy=()=>{easy();const i=$("ed"),out=$("el"),keep=i.onchange;i.onchange=null;i.min="2026-01-01";i.max="2035-12-31";
const ok=document.createElement("button"),del=document.createElement("button");ok.className="go";ok.textContent="Save date";del.textContent="Date hatao";out.before(ok,del);
ok.onclick=()=>{const e=bad(i.value);if(e){out.textContent=e;return}keep();out.textContent="Saved. "+status(i.value)};
del.onclick=()=>{i.value="";keep();out.textContent=status("")};out.textContent=status(i.value)};
try{token=localStorage.getItem("t")}catch{}
const out=logout;logout=()=>{try{localStorage.removeItem("t")}catch{}out()};
route()})();
