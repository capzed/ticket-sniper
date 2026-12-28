// ==UserScript==
// @name         TICKET SNIPER — DigiTicket helper
// @namespace    https://github.com/capzed/ticket-sniper
// @version      0.1.0
// @description  Assisted DigiTicket flow: choose Zone 01, fill five saved spectators, stop after Verify Informations.
// @match        https://digiticket.dz/*
// @match        https://www.digiticket.dz/*
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// ==/UserScript==

(() => {
  'use strict';
  const KEY='ticketSniperProfiles';
  const RUN='ticketSniperRun';
  const norm=s=>(s||'').replace(/\\s+/g,' ').trim().toLowerCase();
  const visible=e=>!!(e && (e.offsetWidth||e.offsetHeight||e.getClientRects().length));
  const say=(msg)=>{const el=document.querySelector('#ts-helper-status');if(el)el.textContent=msg;console.info('[TICKET SNIPER]',msg)};
  const profiles=()=>GM_getValue(KEY,null);
  const setVal=(el,value)=>{const proto=el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;if(setter)setter.call(el,value);else el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  const clickText=(re)=>{const nodes=[...document.querySelectorAll('button,a,[role="button"],input[type="button"],input[type="submit"]')].filter(visible);const el=nodes.find(x=>re.test(norm(x.innerText||x.value||x.getAttribute('aria-label'))));if(el){el.click();return true;}return false;};
  const buttonLabel=e=>norm(e.innerText||e.getAttribute('aria-label')||e.title||e.value);
  function panel(){
    if(document.querySelector('#ts-helper'))return;
    const box=document.createElement('section');box.id='ts-helper';
    box.innerHTML='<b>TICKET SNIPER</b><div id="ts-helper-status">Assistant prêt — importe tes profils.</div><div class="ts-actions"><button id="ts-import">Importer les 10 profils</button><button id="ts-start">Démarrer</button><button id="ts-stop">Arrêter</button></div><small>Arrêt automatique après Verify Informations. CAPTCHA, conditions et paiement restent manuels.</small>';
    const style=document.createElement('style');style.textContent='#ts-helper{position:fixed;z-index:2147483647;bottom:12px;right:12px;width:min(340px,calc(100vw - 24px));background:#101b2b;color:#fff;border:2px solid #36c9b8;border-radius:12px;padding:12px;font:14px/1.4 system-ui;box-shadow:0 4px 24px #0008}#ts-helper b{color:#57e0cf}#ts-helper-status{margin:7px 0;color:#d9e5f2;font-size:12px}.ts-actions{display:flex;gap:6px;flex-wrap:wrap}#ts-helper button{border:0;border-radius:7px;padding:8px 10px;background:#42d5c2;color:#06201d;font-weight:700}#ts-helper button:last-child{background:#674047;color:white}#ts-helper small{display:block;color:#a9b8c9;margin-top:8px;font-size:10px}';
    document.documentElement.append(style,box);
    box.querySelector('#ts-import').onclick=()=>{const raw=prompt('Colle ici le JSON copié depuis TICKET SNIPER > Sauvegarde > Copier les 10 profils');if(!raw)return;try{const data=JSON.parse(raw);if(!Array.isArray(data.people)||data.people.length!==10)throw Error('Il faut exactement 10 profils.');GM_setValue(KEY,data);say('10 profils importés dans Firefox.');}catch(e){say('Import refusé : '+e.message);}};
    box.querySelector('#ts-start').onclick=()=>{if(!profiles()){say('Importe les profils avant de démarrer.');return;}GM_setValue(RUN,true);say('Assistant démarré.');tick();};
    box.querySelector('#ts-stop').onclick=()=>{GM_setValue(RUN,false);say('Arrêt manuel.');};
  }
  function chooseZone(){
    const labels=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&e.children.length===0&&/zone\\s*01\\s*\\(sud\\)/i.test(e.textContent||''));
    if(labels.length!==1)return false;
    let box=labels[0];
    for(let i=0;i<6&&box;i++,box=box.parentElement){
      const btns=[...box.querySelectorAll('button,[role="button"]')].filter(visible);
      const plus=btns.find(b=>/^\\+$/.test(buttonLabel(b))||/increase|increment|add ticket|plus/.test(buttonLabel(b)));
      const minus=btns.find(b=>/^-+$/.test(buttonLabel(b))||/decrease|decrement|minus/.test(buttonLabel(b)));
      if(plus){
        // Do not guess if the quantity control does not expose a clear current count.
        const text=norm(box.innerText);
        const countMatch=text.match(/zone\\s*01\\s*\\(sud\\)[\\s\\S]{0,100}?([0-5])(?:\\s|$)/i);
        if(!countMatch){say('Zone 01 trouvée, mais quantité non identifiable. Sélectionne 5 manuellement puis reprends.');return 'manual';}
        let count=Number(countMatch[1]);
        if(count>5){say('Plus de 5 billets déjà sélectionnés : corrige manuellement.');return 'manual';}
        while(count<5){plus.click();count++;}
        return true;
      }
    }
    return false;
  }
  function fillSpectators(){
    const data=profiles();const people=data?.people?.slice(0,5);if(!people||people.length!==5)return false;
    const all=[...document.querySelectorAll('input,select,textarea')].filter(visible);
    const byPlaceholder=(re)=>all.filter(e=>re.test(norm(e.placeholder||e.getAttribute('aria-label'))));
    const ids=byPlaceholder(/please provide your id number|id number/i);
    const first=byPlaceholder(/enter yor first name|enter your first name|first name/i);
    const last=byPlaceholder(/enter your last name|last name/i);
    const dates=all.filter(e=>/date/i.test(norm(e.placeholder||e.getAttribute('aria-label'))) || e.type==='date');
    if(ids.length<5||first.length<5||last.length<5||dates.length<5){say('Formulaire détecté, mais les 5 séries de champs ne sont pas reconnues avec certitude. Rien n’a été rempli.');return 'manual';}
    for(let i=0;i<5;i++){
      const p=people[i];
      if(!p.nationalNumber||!p.firstName||!p.lastName||!p.birthDate){say('Profil '+(i+1)+' incomplet dans TICKET SNIPER.');return 'manual';}
      setVal(ids[i],p.nationalNumber);setVal(first[i],p.firstName);setVal(last[i],p.lastName);
      const d=dates[i];const iso=p.birthDate;let formatted=iso;
      if(d.type!=='date'&&/^\\d{4}-\\d{2}-\\d{2}$/.test(iso)){const [y,m,day]=iso.split('-');formatted=day+'/'+m+'/'+y;}
      setVal(d,formatted);
    }
    say('Les cinq fiches sont remplies. Vérifie visuellement chaque donnée.');
    return true;
  }
  let busy=false;
  function tick(){
    if(busy||!GM_getValue(RUN,false))return;busy=true;
    try{
      const txt=norm(document.body.innerText);
      if(/spectators information|ticket assignment/.test(txt)){
        const done=fillSpectators();
        if(done===true){
          const verify=clickText(/verify informations|verify information/);
          if(verify){GM_setValue(RUN,false);say('Verify Informations lancé. Arrêt effectué : à toi de vérifier puis de continuer manuellement.');}
          else say('Données remplies : bouton Verify Informations non reconnu. Clique-le toi-même après vérification.');
        }else if(done==='manual')GM_setValue(RUN,false);
      }else if(/zones listing/.test(txt)||/zone 01 \\(sud\\)/.test(txt)){
        const result=chooseZone();
        if(result===true){setTimeout(()=>{if(GM_getValue(RUN,false)){if(!clickText(/^next$|^suivant$/))say('5 billets Sud sélectionnés. Clique Next / Suivant manuellement.');}},700);}
        else if(result==='manual')GM_setValue(RUN,false);
      }else if(clickText(/buy tickets|acheter les billets/)){say('Buy tickets sélectionné. Attente de la page des zones.');}
      else if(clickText(/book your ticket|réserver votre billet|book ticket/)){say('Réservation ouverte. Attente du bouton Buy tickets.');}
      else say('Page ouverte. Connecte-toi si nécessaire et attends que le bouton Book your ticket soit visible.');
    }catch(e){say('Sécurité : étape interrompue ('+e.message+').');GM_setValue(RUN,false);}
    finally{busy=false;}
  }
  panel();
  GM_registerMenuCommand('TICKET SNIPER : importer les profils',()=>document.querySelector('#ts-import')?.click());
  setInterval(tick,1600);
})();