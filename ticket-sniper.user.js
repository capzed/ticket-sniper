// ==UserScript==
// @name         TICKET SNIPER — DigiTicket helper
// @namespace    https://github.com/capzed/ticket-sniper
// @updateURL    https://raw.githubusercontent.com/capzed/ticket-sniper/main/ticket-sniper.user.js
// @downloadURL  https://raw.githubusercontent.com/capzed/ticket-sniper/main/ticket-sniper.user.js
// @version      0.1.5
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
  const GROUP='ticketSniperGroup';
  const norm=s=>(s||'').replace(/\s+/g,' ').trim().toLowerCase();
  const visible=e=>!!(e && (e.offsetWidth||e.offsetHeight||e.getClientRects().length));
  const say=(msg)=>{const el=document.querySelector('#ts-helper-status');if(el)el.textContent=msg;console.info('[TICKET SNIPER]',msg)};
  const profiles=()=>GM_getValue(KEY,null);
  const setVal=(el,value)=>{const proto=el instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;if(setter)setter.call(el,value);else el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
  const clickText=(re)=>{const nodes=[...document.querySelectorAll('button,a,[role="button"],input[type="button"],input[type="submit"]')].filter(visible);const el=nodes.find(x=>re.test(norm(x.innerText||x.value||x.getAttribute('aria-label'))));if(el){el.click();return true;}return false;};
  const buttonLabel=e=>norm(e.innerText||e.getAttribute('aria-label')||e.title||e.value);
  function panel(){
    if(document.querySelector('#ts-helper'))return;
    const box=document.createElement('section');box.id='ts-helper';
    box.innerHTML='<b>TICKET SNIPER</b><div id="ts-helper-status">Assistant prêt — importe tes profils.</div><label style="display:block;margin:7px 0;font-size:12px">Compte à utiliser <select id="ts-group" style="margin-left:6px;padding:5px"><option value="1">Compte 1 — spectateurs 1 à 5</option><option value="2">Compte 2 — spectateurs 6 à 10</option></select></label><div class="ts-actions"><button id="ts-import">Importer les 10 profils</button><button id="ts-start">Démarrer</button><button id="ts-continue">Confirmer 5 billets — Suivant</button><button id="ts-stop">Arrêter</button></div><small>Arrêt automatique après Verify Informations. CAPTCHA, conditions et paiement restent manuels.</small>';
    const style=document.createElement('style');style.textContent='#ts-helper{position:fixed;z-index:2147483647;bottom:12px;right:12px;width:min(340px,calc(100vw - 24px));background:#101b2b;color:#fff;border:2px solid #36c9b8;border-radius:12px;padding:12px;font:14px/1.4 system-ui;box-shadow:0 4px 24px #0008}#ts-helper b{color:#57e0cf}#ts-helper-status{margin:7px 0;color:#d9e5f2;font-size:12px}.ts-actions{display:flex;gap:6px;flex-wrap:wrap}#ts-helper button{border:0;border-radius:7px;padding:8px 10px;background:#42d5c2;color:#06201d;font-weight:700}#ts-helper button:last-child{background:#674047;color:white}#ts-helper small{display:block;color:#a9b8c9;margin-top:8px;font-size:10px}';
    document.documentElement.append(style,box);
    box.querySelector('#ts-group').value=String(GM_getValue(GROUP,1));box.querySelector('#ts-group').onchange=e=>GM_setValue(GROUP,Number(e.target.value));
    box.querySelector('#ts-continue').onclick=()=>{const page=norm(document.body.innerText);const onZones=/zone 0[123]/i.test(page)&&/500/.test(page);if(!onZones){say('Page des zones non reconnue : vérifie que la liste des zones est affichée.');return;}if(!clickText(/^next$|^suivant$/)){say('Bouton Next / Suivant introuvable.');return;}GM_setValue(RUN,true);say('Suivant sélectionné. Attente du formulaire des spectateurs.');};
    box.querySelector('#ts-import').onclick=()=>{const raw=prompt('Colle ici le JSON copié depuis TICKET SNIPER > Sauvegarde > Copier les 10 profils');if(!raw)return;try{const data=JSON.parse(raw);if(!Array.isArray(data.people)||data.people.length!==10)throw Error('Il faut exactement 10 profils.');GM_setValue(KEY,data);say('10 profils importés dans Firefox.');}catch(e){say('Import refusé : '+e.message);}};
    box.querySelector('#ts-start').onclick=()=>{if(!profiles()){say('Importe les profils avant de démarrer.');return;}sessionStorage.removeItem('ts-book-clicked');sessionStorage.removeItem('ts-buy-clicked');GM_setValue(RUN,true);say('Assistant démarré.');tick();};
    box.querySelector('#ts-stop').onclick=()=>{GM_setValue(RUN,false);say('Arrêt manuel.');};
  }
  function chooseZone(){
    const priorities=[
      {name:'Zone 01 (Sud)',re:/zone 01\s*\(sud\)/i},
      {name:'Zone 02 (Centre)',re:/zone 02\s*\(centre\)/i},
      {name:'Zone 03 (Nord)',re:/zone 03\s*\(nord\)/i}
    ];
    const textNodes=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&e.children.length===0);
    const isStruck=e=>{
      for(let n=e;n&&n!==document.body;n=n.parentElement){
        const cs=getComputedStyle(n);
        if(cs.textDecorationLine.includes('line-through')||cs.textDecoration.includes('line-through'))return true;
        if(n.tagName==='S'||n.tagName==='DEL')return true;
      }
      return false;
    };
    const candidates=priorities.map(p=>{
      const label=textNodes.find(e=>p.re.test(norm(e.textContent)));
      if(!label)return {...p,state:'unknown'};
      const card=label.closest('button,a,[role="button"],li,article,[class*="zone"],[class*="ticket"],[class*="card"]')||label.parentElement?.parentElement||label.parentElement;
      const struck=isStruck(label)||isStruck(card);
      const disabled=card?.matches(':disabled,[aria-disabled="true"]')||card?.querySelector(':disabled,[aria-disabled="true"]');
      return {...p,label,card,state:struck||disabled?'unavailable':'available'};
    });
    const chosen=candidates.find(x=>x.state==='available');
    if(!chosen){
      say('Aucune zone prioritaire confirmée disponible (Sud, Centre, Nord). Vérifie la page manuellement.');
      GM_setValue(RUN,false);return 'manual';
    }
    if(chosen.state!=='available'||!chosen.card){
      say('Zone candidate détectée mais élément de sélection incertain. Sélection manuelle requise.');
      GM_setValue(RUN,false);return 'manual';
    }
    const control=chosen.card.matches('button,a,[role="button"]')?chosen.card:chosen.card.querySelector('button,a,[role="button"]');
    if(!control||control.matches(':disabled,[aria-disabled="true"]')||isStruck(control)){
      say(chosen.name+' détectée, mais son contrôle n’est pas sélectionnable automatiquement. Choisis-la manuellement.');
      GM_setValue(RUN,false);return 'manual';
    }
    control.click();
    say(chosen.name+' sélectionnée selon l’ordre Sud → Centre → Nord. Vérifie la quantité de 5 billets, puis appuie sur le bouton Suivant de TICKET SNIPER.');
    GM_setValue(RUN,false);
    return 'selected';
  }
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const leafText=(value)=>{
    const wanted=norm(value);
    return [...document.querySelectorAll('body *')].filter(e=>visible(e)&&e.children.length===0&&norm(e.textContent)===wanted);
  };
  const clickExact=(value)=>{
    const nodes=leafText(value);
    const el=nodes.find(e=>e.closest('button,[role="button"],[role="option"],li')||e);
    if(!el)return false;
    (el.closest('button,[role="button"],[role="option"],li')||el).click();
    return true;
  };
  const monthNames=['january','february','march','april','may','june','july','august','september','october','november','december'];
  async function chooseCalendarDate(field,raw,index){
    let day,month,year;
    if(/^\\d{4}-\\d{2}-\\d{2}$/.test(raw)){[year,month,day]=raw.split('-');}
    else if(/^\\d{2}-\\d{2}-\\d{4}$/.test(raw)||/^\\d{2}\\/\\d{2}\\/\\d{4}$/.test(raw)){[day,month,year]=raw.split(/[-/]/);}
    else {say('Date invalide pour le spectateur '+(index+1)+'.');return false;}
    const targetMonth=monthNames[Number(month)-1];
    if(!targetMonth)return false;
    field.click();
    await wait(250);
    // Le titre du calendrier ouvre le sélecteur d'année.
    const header=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&e.children.length===0&&/^[a-z]+ \\d{4}$/i.test(norm(e.textContent)));
    if(!header.length){say('Calendrier du spectateur '+(index+1)+' non reconnu.');return false;}
    header[header.length-1].click();
    await wait(180);
    if(!clickExact(year)){say('Année '+year+' introuvable dans le calendrier du spectateur '+(index+1)+'.');return false;}
    await wait(180);
    // Certains calendriers affichent une grille de mois après le choix de l'année.
    const monthLeaf=leafText(targetMonth);
    if(monthLeaf.length){
      const monthGrid=monthLeaf.find(e=>e.closest('button,[role="button"],[role="option"]'));
      if(monthGrid){(monthGrid.closest('button,[role="button"],[role="option"]')).click();await wait(180);}
    }
    // Si le calendrier affiche directement les jours, utiliser les flèches de mois.
    for(let tries=0;tries<24;tries++){
      const heads=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&e.children.length===0&&/^[a-z]+ \\d{4}$/i.test(norm(e.textContent)));
      const current=heads.length?norm(heads[heads.length-1].textContent):'';
      const match=current.match(/^([a-z]+) (\\d{4})$/);
      if(match&&match[1]===targetMonth&&match[2]===year)break;
      const currentIndex=match?monthNames.indexOf(match[1]):-1;
      const currentYear=match?Number(match[2]):NaN;
      if(currentIndex<0||!Number.isFinite(currentYear))break;
      const delta=(Number(year)-currentYear)*12+(Number(month)-1-currentIndex);
      if(delta===0)break;
      const labels=[...document.querySelectorAll('button,[role="button"]')].filter(visible);
      const re=delta>0?/next|right|forward/i:/prev|previous|left|back/i;
      const arrow=labels.find(b=>re.test([b.getAttribute('aria-label'),b.title,b.innerText,b.textContent].join(' ')));
      if(!arrow){say('Flèche de mois introuvable pour le spectateur '+(index+1)+'.');return false;}
      arrow.click();await wait(100);
    }
    const dayNum=String(Number(day));
    const dayCandidates=[...document.querySelectorAll('button,[role="button"],[role="gridcell"],td')].filter(e=>visible(e)&&norm(e.textContent)===dayNum&&!e.matches(':disabled,[aria-disabled="true"]'));
    const chosen=dayCandidates.find(e=>!e.className.toString().match(/outside|other|disabled/i));
    if(!chosen){say('Jour '+day+' introuvable dans le calendrier du spectateur '+(index+1)+'.');return false;}
    chosen.click();
    await wait(180);
    const val=String(field.value||'').trim();
    if(!val){say('La date du spectateur '+(index+1)+' ne semble pas sélectionnée. Vérifie le calendrier.');return false;}
    return true;
  }
  async function fillSpectators(){
    const data=profiles();const group=Number(GM_getValue(GROUP,1))===2?2:1;const people=data?.people?.slice((group-1)*5,group*5);if(!people||people.length!==5)return false;
    const all=[...document.querySelectorAll('input,select,textarea')].filter(visible);
    const byPlaceholder=(re)=>all.filter(e=>re.test(norm(e.placeholder||e.getAttribute('aria-label'))));
    const ids=byPlaceholder(/please provide your id number|id number/i);
    const first=byPlaceholder(/enter yor first name|enter your first name|first name/i);
    const last=byPlaceholder(/enter your last name|last name/i);
    const dates=all.filter(e=>{const hint=norm([e.placeholder,e.getAttribute('aria-label'),e.name,e.id,e.getAttribute('autocomplete'),e.closest('label')?.innerText].filter(Boolean).join(' '));return e.type==='date'||/date of birth|day of birth|birth date|birthday|dd[\\/-]mm[\\/-]yyyy|date/i.test(hint);});
    if(ids.length<5||first.length<5||last.length<5||dates.length<5){say('Formulaire détecté, mais les 5 séries de champs ne sont pas reconnues. Rien n’a été validé.');return 'manual';}
    for(let i=0;i<5;i++){
      const p=people[i];
      if(!p.nationalNumber||!p.firstName||!p.lastName||!p.birthDate){say('Profil '+(i+1)+' incomplet.');return 'manual';}
      setVal(ids[i],p.nationalNumber);setVal(first[i],p.firstName);setVal(last[i],p.lastName);
      const ok=await chooseCalendarDate(dates[i],String(p.birthDate).trim(),i);
      if(!ok){GM_setValue(RUN,false);return 'manual';}
    }
    say('Les cinq dates ont été sélectionnées dans les calendriers. Vérifie visuellement les cinq fiches avant validation.');
    return true;
  }
  let busy=false;
  async function tick(){
    if(busy||!GM_getValue(RUN,false))return;busy=true;
    try{
      const txt=norm(document.body.innerText);
      if(/spectators information|ticket assignment/.test(txt)){
        const done=await fillSpectators();
        if(done===true){
          const verify=clickText(/verify informations|verify information/);
          if(verify){GM_setValue(RUN,false);say('Verify Informations lancé. Arrêt effectué : à toi de vérifier puis de continuer manuellement.');}
          else say('Données remplies : bouton Verify Informations non reconnu. Clique-le toi-même après vérification.');
        }else if(done==='manual')GM_setValue(RUN,false);
      }else if(/zones listing/.test(txt)||/zone 01 \(sud\)/.test(txt)){
        const result=chooseZone();
        if(result===true){setTimeout(()=>{if(GM_getValue(RUN,false)){if(!clickText(/^next$|^suivant$/))say('5 billets Sud sélectionnés. Clique Next / Suivant manuellement.');}},700);}
        else if(result==='manual')GM_setValue(RUN,false);
      }else if(!sessionStorage.getItem('ts-buy-clicked')&&clickText(/buy tickets|acheter les billets/)){sessionStorage.setItem('ts-buy-clicked','1');say('Buy tickets sélectionné. Attente de la page des zones.');}
      else if(!sessionStorage.getItem('ts-book-clicked')&&clickText(/book your ticket|réserver votre billet|book ticket/)){sessionStorage.setItem('ts-book-clicked','1');say('Réservation ouverte. Attente du bouton Buy tickets.');}
      else say('Page ouverte. Connecte-toi si nécessaire et attends que le bouton Book your ticket soit visible.');
    }catch(e){say('Sécurité : étape interrompue ('+e.message+').');GM_setValue(RUN,false);}
    finally{busy=false;}
  }
  panel();
  // DigiTicket peut reconstruire son interface sans recharger la page (SPA) et supprimer le panneau.
  // On le remonte automatiquement s'il disparaît.
  setInterval(()=>{ if(!document.querySelector('#ts-helper')) panel(); },700);
  GM_registerMenuCommand('TICKET SNIPER : importer les profils',()=>document.querySelector('#ts-import')?.click());
  setInterval(tick,1600);
})();