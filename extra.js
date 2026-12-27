if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
(()=>{const base=pages.cases;pages.cases=async()=>{await base();if(!mem.length)return;const b=document.createElement("button");b.textContent="CSV download";
b.onclick=()=>{const cell=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'};
const rows=[["Title","Status","Level","Follow up"],...mem.map(c=>[c.title,c.done?"Resolved":"Open",L[c.level],c.due?new Date(c.due).toLocaleDateString("en-IN"):""])];
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+rows.map(r=>r.map(cell).join(",")).join("\n")],{type:"text/csv"}));a.download="paisaatka-cases.csv";a.click()};$("m").append(b)};route()})();
