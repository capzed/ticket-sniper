(() => {
  const KEY = "ticket-sniper-v1";
  const blank = () => ({people:Array.from({length:10},(_,i)=>({id:i+1,nationalNumber:"",firstName:"",lastName:"",birthDate:"",sex:"Masculin",document:"",phone:"",email:""})),accounts:["",""],zones:["",""],checks:{},steps:{},eventUrl:""});
  let state = load();
  function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||"{}");const base=blank();const people=Array.from({length:10},(_,i)=>({...base.people[i],...(Array.isArray(saved.people)?(saved.people[i]||{}):{}),id:i+1}));return {...base,...saved,people}}catch{return blank()}}
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  function persist(){localStorage.setItem(KEY,JSON.stringify(state));$("#saveState").textContent="● Sauvegardé localement";renderStats()}
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2300)}
  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function go(tab){$$(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));$$(".panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+tab));}
  $$(".tab").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
  $("#goPeople").onclick=()=>go("people");$("#goOrders").onclick=()=>go("orders");
  function renderPeople(){
    $("#peopleList").innerHTML=state.people.map((p,i)=>`<article class="person-card" data-person="${p.id}"><div class="person-head"><b>${i<5?"COMPTE 1":"COMPTE 2"} · SPECTATEUR ${String(i+1).padStart(2,"0")}</b><span class="tag">FICHE FIXE</span></div><div class="person-fields">
      <label>Numéro national<input data-field="nationalNumber" inputmode="numeric" value="${esc(p.nationalNumber)}" placeholder="Numéro national"></label>
      <label>Prénom<input data-field="firstName" value="${esc(p.firstName)}" placeholder="Prénom"></label>
      <label>Nom<input data-field="lastName" value="${esc(p.lastName)}" placeholder="Nom"></label>
      <label>Date de naissance<input data-field="birthDate" type="date" value="${esc(p.birthDate)}"></label>
      <label>Sexe<select data-field="sex"><option value="Masculin" ${(!p.sex||p.sex==="Masculin")?"selected":""}>Masculin</option><option value="Féminin" ${p.sex==="Féminin"?"selected":""}>Féminin</option></select></label>
      <label class="wide">Référence document (si requise)<input data-field="document" value="${esc(p.document)}" placeholder="Référence — facultatif"></label>
      <label>Téléphone<input data-field="phone" value="${esc(p.phone)}" placeholder="Téléphone"></label>
      <label>E-mail<input data-field="email" value="${esc(p.email)}" placeholder="E-mail"></label>
    </div></article>`).join("");
    $("#peopleCount").textContent=state.people.length;
    $$("#peopleList [data-field]").forEach(input=>input.addEventListener("change",e=>{const id=Number(e.target.closest("[data-person]").dataset.person);const p=state.people.find(x=>x.id===id);p[e.target.dataset.field]=e.target.value.trim();persist();renderStats();renderOrders()}));
  }
  function renderOrders(){
    [0,1].forEach(n=>{
      const list=state.people.slice(n*5,n*5+5);
      $("#assigned"+(n+1)).innerHTML='<b>Spectateurs fixes — '+(n===0?"fiches 01 à 05":"fiches 06 à 10")+'</b><ol>'+list.map(p=>'<li>'+esc((p.firstName+" "+p.lastName).trim()||"À renseigner")+'</li>').join("")+'</ol>';
      $("#account"+(n+1)).value=state.accounts[n]||"";$("#zone"+(n+1)).value=state.zones[n]||"";
    });
    [1,2].forEach(n=>$$('[data-step^="'+n+'-"]').forEach(c=>c.checked=!!state.steps[c.dataset.step]));
  }
  [1,2].forEach(n=>{
    $("#account"+n).addEventListener("change",e=>{state.accounts[n-1]=e.target.value.trim();persist()});
    $("#zone"+n).addEventListener("change",e=>{state.zones[n-1]=e.target.value;persist()});
  });
  $$("[data-check]").forEach(c=>{c.checked=!!state.checks[c.dataset.check];c.addEventListener("change",()=>{state.checks[c.dataset.check]=c.checked;persist()})});
  $$("[data-step]").forEach(c=>c.addEventListener("change",()=>{state.steps[c.dataset.step]=c.checked;persist()}));
  $("#eventUrl").value=state.eventUrl||"";$("#eventUrl").addEventListener("change",e=>{state.eventUrl=e.target.value.trim();persist()});
  $$("[data-copy-order]").forEach(btn=>btn.onclick=async()=>{const n=Number(btn.dataset.copyOrder),people=state.people.slice((n-1)*5,(n-1)*5+5);const lines=["TICKET SNIPER — COMMANDE "+n,"Compte : "+(state.accounts[n-1]||"à renseigner"),"Événement : Ligue Professionnelle 1 — Stade Ali Ammar, Douera — 29/12/2026","Zone souhaitée : "+(state.zones[n-1]||"à choisir sur DigiTicket"),"","Spectateurs :"];people.forEach((p,i)=>lines.push((i+1)+". "+(p.firstName+" "+p.lastName).trim()+" | Numéro national : "+(p.nationalNumber||"—")+" | Date de naissance : "+(p.birthDate||"—")+" | Sexe : "+(p.sex||"Masculin")+" | Document : "+(p.document||"à vérifier")+" | Téléphone : "+(p.phone||"—")+" | E-mail : "+(p.email||"—")) );lines.push("","À faire manuellement sur DigiTicket : disponibilité, données, CAPTCHA, conditions, paiement et vérification des billets.");try{await navigator.clipboard.writeText(lines.join("\n"));toast("Liste de commande copiée.")}catch{toast("Copie impossible : autorise le presse-papiers.")}});
  function renderStats(){const complete=state.people.filter(p=>p.firstName&&p.lastName).length;$("#statPeople").textContent=complete+"/"+state.people.length;$("#statOrders").textContent=state.accounts.filter(Boolean).length+"/2";$("#statTickets").textContent=state.people.length+"/10";const total=5+12,done=Object.values(state.checks).filter(Boolean).length+Object.values(state.steps).filter(Boolean).length;$("#statProgress").textContent=Math.round(done/total*100)+"%"}
  $("#copyProfilesBtn").onclick=async()=>{const payload={version:1,eventUrl:state.eventUrl||"",accounts:state.accounts,zones:state.zones,people:state.people.map(p=>({id:p.id,nationalNumber:p.nationalNumber,firstName:p.firstName,lastName:p.lastName,birthDate:p.birthDate,sex:p.sex}))};try{await navigator.clipboard.writeText(JSON.stringify(payload));toast("Profils copiés pour Firefox.");}catch{toast("Copie impossible : autorise le presse-papiers.");}};
  $("#exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ticket-sniper-backup.json";a.click();URL.revokeObjectURL(a.href);toast("Sauvegarde exportée.")};
  $("#importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const imported=JSON.parse(await f.text());if(!Array.isArray(imported.people)||!imported.checks||!imported.steps)throw Error();state={...blank(),...imported};persist();renderPeople();renderOrders();toast("Sauvegarde restaurée.")}catch{toast("Fichier invalide ou incompatible.")}e.target.value=""};
  $("#clearBtn").onclick=()=>{if(confirm("Effacer toutes les fiches et données locales de TICKET SNIPER ?")){state=blank();persist();renderPeople();renderOrders();$$("[data-check]").forEach(c=>c.checked=false);$("#eventUrl").value="";toast("Données locales effacées.")}};
  let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").hidden=false});$("#installBtn").onclick=async()=>{if(deferredPrompt){deferredPrompt.prompt();deferredPrompt=null}};
  if("serviceWorker"in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
  renderPeople();renderOrders();renderStats();
})();