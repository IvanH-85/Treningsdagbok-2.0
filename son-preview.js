(() => {
  if(typeof renderTabs!=='function'||typeof renderPages!=='function'||typeof showPage!=='function')return;

  let activeKid=null;
  const realIvan=()=>typeof currentUser!=='undefined'&&currentUser&&profileById(currentUser.id)?.name==='Ivan';
  const q=id=>document.getElementById(id);
  const kids={
    Nicolai:{accent:'cyan',title:'Rookie',xp:0,level:1,workouts:0,pullups:0,fiveK:null},
    Even:{accent:'amber',title:'Rookie',xp:0,level:1,workouts:0,pullups:0,fiveK:null}
  };
  const current=()=>activeKid?kids[activeKid]:null;
  const levelInfo=xp=>{
    const thresholds=[0,300,700,1200,1800,2500,3300,4200,5200,6300];
    let level=1;for(let i=1;i<thresholds.length;i++)if(xp>=thresholds[i])level=i+1;
    const start=thresholds[level-1]??0,next=thresholds[level]??(start+1200);
    return {level,start,next,pct:Math.max(0,Math.min(100,((xp-start)/(next-start))*100))};
  };

  const style=document.createElement('style');
  style.textContent=`
    .kid-preview-btn{white-space:nowrap}
    .kid-preview-banner{margin:8px auto 0;max-width:1100px;padding:9px 12px;border:1px solid #5e6e43;border-radius:8px;background:#171d15;color:#d9e8b6;font-size:11px;display:flex;justify-content:space-between;gap:10px;align-items:center;box-shadow:inset 0 0 18px #91b95a10}
    .kid-preview-banner b{font-weight:900;color:#d8ff91}
    body.kid-preview-active{background:#0c100b;color:#e9f5d5}
    body.kid-preview-active header{background:linear-gradient(120deg,#11170f,#1d2618,#33251a)!important;box-shadow:0 4px 0 #718d4b,0 12px 32px #0009}
    body.kid-preview-active #gaintrainThemeRow{display:none!important}
    body.kid-preview-active #appView{max-width:1100px}
    body.kid-preview-active .tab{background:#182016;color:#cbdcaf;border-color:#536348}
    body.kid-preview-active .tab.active{background:#b5d66c;color:#11170f;border-color:#d9f594;box-shadow:0 0 13px #a9d75f44}
    body.kid-even .tab.active{background:#df9f4d;border-color:#ffc36f;box-shadow:0 0 13px #f6a53f44}

    .kq-shell{background:linear-gradient(180deg,#121912 0%,#1a2419 52%,#11170f 100%);border:1px solid #5b6c4c;border-radius:12px;padding:14px;color:#edf6dc;box-shadow:0 14px 35px #0008,inset 0 0 45px #88a9570c;position:relative;overflow:hidden}
    .kq-shell:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(180deg,transparent 0 3px,#d8efae06 4px);mix-blend-mode:screen}
    .kq-player{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:start;position:relative;z-index:1}
    .kq-kicker{font-size:10px;font-weight:900;letter-spacing:.19em;color:#a8d96d;text-transform:uppercase}
    .kq-name{font-size:36px;font-weight:1000;letter-spacing:.06em;line-height:.95;margin-top:7px;text-shadow:0 0 15px #a8d96d25}
    .kq-title{font-size:12px;color:#bdcda7;margin-top:8px;text-transform:uppercase;letter-spacing:.08em}
    .kq-level{min-width:112px;text-align:center;border:2px solid #839d5d;background:linear-gradient(#202c1b,#131b12);padding:9px 12px;border-radius:9px;box-shadow:0 0 16px #a7d66628}
    .kq-level small{display:block;font-size:9px;letter-spacing:.12em}.kq-level b{display:block;font-size:30px;color:#d9ff92;line-height:1}
    body.kid-even .kq-kicker,body.kid-even .kq-level b{color:#ffbf62}.kid-even .kq-level{border-color:#9a6d3a;box-shadow:0 0 16px #ff9b3425}

    .kq-xp-head{display:flex;justify-content:space-between;gap:10px;margin-top:16px;font-size:11px;font-weight:900;position:relative;z-index:1}
    .kq-xpbar{height:16px;background:#080d08;border:1px solid #5a6d49;border-radius:4px;overflow:hidden;margin-top:5px;position:relative;z-index:1;box-shadow:inset 0 0 8px #000}
    .kq-xpbar>span{display:block;height:100%;background:linear-gradient(90deg,#739f3e,#c7ec7c);box-shadow:0 0 14px #b5e66f70}
    body.kid-even .kq-xpbar>span{background:linear-gradient(90deg,#985d2e,#f0a54a);box-shadow:0 0 14px #f0a54a70}

    .kq-mainquest{margin-top:14px;border:2px solid #9a6c34;border-radius:10px;padding:13px;background:linear-gradient(110deg,#2a2016,#1b2117 56%,#2e2115);box-shadow:0 0 22px #e68b2723;position:relative;z-index:1}
    .kq-mainquest .tag{font-size:9px;font-weight:1000;letter-spacing:.15em;color:#ffb34f}.kq-mainquest strong{display:block;font-size:31px;line-height:1;margin:7px 0 3px;color:#fff2cf;text-shadow:0 0 12px #ff9b3250}.kq-mainquest span{font-size:11px;color:#d8c39f}
    .kq-subquest{margin-top:9px;border:1px solid #596e4a;border-radius:9px;padding:10px;background:#161e14;position:relative;z-index:1}.kq-subquest strong{font-size:20px}.kq-subquest span{font-size:10px;color:#acbea0;margin-left:7px}

    .kq-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.kq-card{border:1px solid #536247;border-radius:10px;background:#141b13;padding:11px;color:#edf6dc;box-shadow:inset 0 1px 0 #ffffff06}.kq-card h2{margin:0 0 3px;font-size:17px;color:#f2f8e7}.kq-sub{font-size:10px;color:#9bad90}.kq-mission{border-left:4px solid #8fbf55}.kq-sidequest{border-left:4px solid #cb8d46}
    .kq-xp-chip{display:inline-block;background:#21301c;border:1px solid #5f7d47;border-radius:4px;padding:4px 7px;font-size:10px;font-weight:900;color:#cafa8a;margin:6px 0}.kq-ex{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #2d3828;font-size:11px}.kq-ex:last-child{border-bottom:0}.kq-ex b{text-align:right}
    .kq-fixed{margin-top:8px;padding:8px 9px;border-radius:7px;background:#1b2419;border:1px solid #3e4e37;font-size:10px;line-height:1.45}
    .kq-form{display:grid;gap:9px}.kq-form label{font-size:11px;font-weight:800;color:#d9e7ca}.kq-form input,.kq-form select,.kq-form textarea{width:100%;padding:10px;border-radius:7px;border:1px solid #526444;background:#0b110a;color:#ecf5df}.kq-form input::placeholder,.kq-form textarea::placeholder{color:#7d8b73}
    .kq-setgrid{display:grid;grid-template-columns:1fr 76px 76px 76px;gap:6px;align-items:center}.kq-setgrid .h{font-size:9px;font-weight:900;color:#8fa083;text-align:center}.kq-setgrid .name{font-size:11px;font-weight:700}.kq-setgrid input{text-align:center;padding:8px 4px}
    .kq-btn{border:1px solid #a5c86e;border-radius:7px;padding:11px 13px;background:#789b46;color:#0b1109;font-weight:1000;cursor:pointer}.kq-btn.secondary{background:#2a3226;color:#d8e5cb;border:1px solid #596950}body.kid-even .kq-btn{background:#b97837;border-color:#e0a35e;color:#180e07}
    .kq-trophies{display:grid;grid-template-columns:1fr 1fr;gap:8px}.kq-trophy{border:1px solid #425039;background:#161e14;border-radius:8px;padding:9px;display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center}.kq-trophy-icon{font-size:23px}.kq-trophy b{display:block;font-size:11px}.kq-trophy small{font-size:9px;color:#94a68a}
    .kq-demo-note{padding:8px 10px;border:1px solid #75643e;border-radius:7px;background:#241f16;color:#e6d59a;font-size:10px;margin-top:8px}

    .kq-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:stretch}.kq-vs-player{border:1px solid #526348;border-radius:9px;background:#141c13;padding:10px;text-align:center}.kq-vs-player strong{display:block;font-size:19px}.kq-vs-player small{font-size:9px;color:#95a58a}.kq-vs-mid{display:grid;place-items:center;font-size:18px;font-weight:1000;color:#e0b164}
    .kq-compare{margin-top:10px;display:grid;gap:6px}.kq-compare-row{display:grid;grid-template-columns:68px 1fr 68px;gap:7px;align-items:center}.kq-compare-row .v{text-align:center;font-weight:900;font-size:12px}.kq-compare-row .label{text-align:center;font-size:9px;color:#9eb090;text-transform:uppercase;letter-spacing:.08em}.kq-dualbar{height:8px;background:#0a0f09;border:1px solid #3e4d36;border-radius:4px;overflow:hidden;display:flex}.kq-dualbar i{height:100%;display:block}.kq-dualbar .n{background:#8fc65d}.kq-dualbar .e{background:#d58b43}

    @media(max-width:650px){header .headrow{flex-wrap:wrap!important}.kid-preview-btn{flex:1 1 100%;width:100%}.kq-grid{grid-template-columns:1fr}.kq-setgrid{grid-template-columns:1fr 64px 64px 64px}.kq-trophies{grid-template-columns:1fr 1fr}.kq-name{font-size:31px}.kid-preview-banner{margin:7px 8px 0;align-items:flex-start;flex-direction:column}.kq-level{min-width:92px}.kq-compare-row{grid-template-columns:58px 1fr 58px}}
  `;document.head.appendChild(style);

  const sections=['kq-home','kq-lower','kq-upper','kq-circuit','kq-side','kq-trophies','kq-vs'];
  const ensureSections=()=>{const app=q('appView');if(!app)return;sections.forEach(id=>{if(!q(id)){const s=document.createElement('section');s.id=id;s.className='hidden';app.appendChild(s)}})};
  const rows=items=>items.map(([a,b])=>`<div class="kq-ex"><span>${a}</span><b>${b}</b></div>`).join('');

  const strengthForm=(title,xp,items)=>`
    <div class="kq-card kq-mission"><h2>${title}</h2><div class="kq-sub">MAIN MISSION</div><span class="kq-xp-chip">+${xp} XP ved fullført økt</span>
    <div class="kq-form"><label>Dato</label><input type="date" value="${new Date().toISOString().slice(0,10)}">
    <div class="kq-fixed"><b>Oppvarming:</b> mølle 7–10 min, rolig gange, ca. 5–8 % stigning.</div>
    <div class="kq-setgrid"><div></div><div class="h">SETT 1</div><div class="h">SETT 2</div><div class="h">SETT 3</div>
    ${items.map(([name,reps,max])=>`<div class="name">${name}<div class="kq-sub">${max?'maks gode reps':reps+' reps'}</div></div><input inputmode="decimal" placeholder="${max?'reps':'kg'}"><input inputmode="decimal" placeholder="${max?'reps':'kg'}"><input inputmode="decimal" placeholder="${max?'reps':'kg'}">`).join('')}</div>
    <div class="kq-fixed"><b>Nedvarming:</b> mølle 7–10 min, rolig gange.</div><div class="kq-fixed"><b>🪝 Finisher:</b> Dead hang · 3 × 30 sek</div><label>Kommentar</label><textarea rows="2" placeholder="Hvordan føltes økta?"></textarea>
    <button class="kq-btn" onclick="kidDemoSave('${title}',${xp})">MISSION COMPLETE · +${xp} XP</button></div></div>`;

  const comparison=()=>{
    const n=kids.Nicolai,e=kids.Even,nl=levelInfo(n.xp),el=levelInfo(e.xp);
    const total=Math.max(1,n.xp+e.xp),np=Math.round((n.xp/total)*100),ep=100-np;
    return `<div class="kq-card"><h2>⚔️ BROTHER RIVALRY</h2><div class="kq-sub">Vennskapelig sammenligning · samme mål · hver sin progresjon</div>
      <div class="kq-vs"><div class="kq-vs-player"><strong>NICOLAI</strong><small>LEVEL ${nl.level}</small></div><div class="kq-vs-mid">VS</div><div class="kq-vs-player"><strong>EVEN</strong><small>LEVEL ${el.level}</small></div></div>
      <div class="kq-compare">
        <div class="kq-compare-row"><div class="v">${n.xp} XP</div><div><div class="label">XP</div><div class="kq-dualbar"><i class="n" style="width:${np}%"></i><i class="e" style="width:${ep}%"></i></div></div><div class="v">${e.xp} XP</div></div>
        <div class="kq-compare-row"><div class="v">${n.workouts}</div><div class="label">Økter</div><div class="v">${e.workouts}</div></div>
        <div class="kq-compare-row"><div class="v">${n.pullups}/5</div><div class="label">Pullups</div><div class="v">${e.pullups}/5</div></div>
        <div class="kq-compare-row"><div class="v">${n.fiveK||'—'}</div><div class="label">5 km best</div><div class="v">${e.fiveK||'—'}</div></div>
      </div>
      <div class="kq-fixed">Sammenligningen viser framgang, men XP deles ikke og den ene kan ikke “ta” noe fra den andre. Begge jakter samme Main Quests: <b>Sub 30 min</b> og <b>5 pullups</b>.</div></div>`;
  };

  const renderAll=()=>{
    ensureSections();if(!activeKid)return;
    const p=current(),li=levelInfo(p.xp),pct=li.pct.toFixed(1);
    q('kq-home').innerHTML=`
      <div class="kq-shell"><div class="kq-player"><div><div class="kq-kicker">GainTrain · Wasteland Quest Mode</div><div class="kq-name">${activeKid.toUpperCase()}</div><div class="kq-title">${p.title} · Build strength · Earn XP · Level up</div></div><div class="kq-level"><small>LEVEL</small><b>${li.level}</b></div></div>
      <div class="kq-xp-head"><span>XP PROGRESS</span><span>${p.xp-li.start} / ${li.next-li.start} XP</span></div><div class="kq-xpbar"><span style="width:${pct}%"></span></div>
      <div class="kq-mainquest"><div class="tag">★ HOVEDOPPDRAG</div><strong>SUB 30 MIN</strong><span>5 KM LØP · mål: 29:59 eller bedre</span></div>
      <div class="kq-subquest"><strong>5 PULLUPS</strong><span>DEL OPPDRAG · nå ${p.pullups}/5</span></div></div>
      ${comparison()}
      <div class="kq-grid">
        <div class="kq-card kq-mission"><h2>🦵 Underkropp</h2><div class="kq-sub">MAIN MISSION</div><span class="kq-xp-chip">+100 XP</span>${rows([['Goblet squat','3 × 8'],['RDL','3 × 8'],['Utfall bakover','3 × 8/bein'],['Beinpress','3 × 8'],['Leg curl','3 × 8'],['Tåhev','3 × 15']])}<button class="kq-btn" style="margin-top:9px" onclick="showPage('kq-lower')">START MISSION</button></div>
        <div class="kq-card kq-mission"><h2>💪 Overkropp</h2><div class="kq-sub">MAIN MISSION</div><span class="kq-xp-chip">+100 XP</span>${rows([['Markløft','3 × 8'],['Nedtrekk','3 × 8'],['Skrå brystpress','3 × 8'],['Sittende roing','3 × 8'],['Skulderpress','3 × 8'],['Biceps curl','3 × 8'],['Armhevninger','3 × maks']])}<button class="kq-btn" style="margin-top:9px" onclick="showPage('kq-upper')">START MISSION</button></div>
        <div class="kq-card kq-mission"><h2>⏱️ Sirkeløkt</h2><div class="kq-sub">MAIN MISSION</div><span class="kq-xp-chip">+120 XP</span><div class="kq-fixed">4 runder · 2 min pause · rundetid er hovedresultatet.</div><button class="kq-btn" style="margin-top:9px" onclick="showPage('kq-circuit')">START MISSION</button></div>
        <div class="kq-card kq-sidequest"><h2>🗺️ Side Quests</h2><div class="kq-sub">KONDISJON</div><span class="kq-xp-chip">+80 XP</span><div class="kq-fixed">Gåtur, gå/jogg, rolig jogg, mølle eller annen kondisjon.</div><button class="kq-btn secondary" style="margin-top:9px" onclick="showPage('kq-side')">OPEN SIDE QUESTS</button></div>
      </div><div class="kq-demo-note">👁️ Demo: du er innlogget som Ivan. Fullførte demo-økter teller bare fram til siden lastes på nytt.</div>`;

    q('kq-lower').innerHTML=strengthForm('🦵 Underkropp',100,[['Goblet squat',8],['Rumensk markløft · 2 manualer',8],['Utfall bakover',8],['Beinpress',8],['Leg curl',8],['Tåhev',15]]);
    q('kq-upper').innerHTML=strengthForm('💪 Overkropp',100,[['Markløft',8],['Nedtrekk',8],['Skrå brystpress med manualer',8],['Sittende roing',8],['Skulderpress',8],['Biceps curl',8],['Armhevninger','',true]]);
    q('kq-circuit').innerHTML=`<div class="kq-card kq-mission"><h2>⏱️ Sirkeløkt</h2><div class="kq-sub">MAIN MISSION · +120 XP</div><div class="kq-fixed"><b>Fast oppsett:</b> 15 knebøy · 10 step-up/bein · 10 armhevninger mot benk · 20 mountain climbers · 8 utfall/bein · 6 burpees uten pushup.</div><div class="kq-form"><label>Dato</label><input type="date" value="${new Date().toISOString().slice(0,10)}"><label>Runde 1</label><input placeholder="03:45"><label>Runde 2</label><input placeholder="03:50"><label>Runde 3</label><input placeholder="04:00"><label>Runde 4</label><input placeholder="04:05"><div class="kq-fixed">2 min pause mellom rundene. Målet er jevnt arbeid rundt 7/10.</div><div class="kq-fixed"><b>🪝 Finisher:</b> Dead hang · 3 × 30 sek</div><button class="kq-btn" onclick="kidDemoSave('⏱️ Sirkeløkt',120)">MISSION COMPLETE · +120 XP</button></div></div>`;
    q('kq-side').innerHTML=`<div class="kq-card kq-sidequest"><h2>🗺️ Side Quest</h2><div class="kq-sub">FRIVILLIG KONDISJON · +80 XP</div><div class="kq-form"><label>Type</label><select><option>Gåtur</option><option>Gå / jogg</option><option>Rolig jogg</option><option>Mølle</option><option>Annet</option></select><label>Dato</label><input type="date" value="${new Date().toISOString().slice(0,10)}"><label>Tid</label><input inputmode="decimal" placeholder="minutter"><label>Distanse</label><input inputmode="decimal" placeholder="km"><label>Kommentar</label><textarea rows="2" placeholder="Valgfritt"></textarea><div class="kq-fixed"><b>🪝 Finisher:</b> Dead hang · 3 × 30 sek</div><button class="kq-btn" onclick="kidDemoSave('🗺️ Side Quest',80)">SIDE QUEST COMPLETE · +80 XP</button></div></div>`;
    q('kq-trophies').innerHTML=`<div class="kq-card"><h2>🏆 Trophy Case</h2><div class="kq-sub">GainTrain trophies · bronse / sølv / gull / platinum</div><div class="kq-trophies">${[['🥉','First Steps','Første registrerte økt'],['🥉','Leg Day Unlocked','Første underkroppsøkt'],['🥉','Upper Body Unlocked','Første overkroppsøkt'],['🥉','Circuit Initiated','Første sirkeløkt'],['🥉','Side Quest','Første kondisjonsøkt'],['🥈','Getting Started','5 gjennomførte økter'],['🥈','Double Digits','10 gjennomførte økter'],['🥇','Committed','25 gjennomførte økter'],['🥇','Pull-Up Hunter','Første pullup'],['🥇','Five Strong','5 pullups'],['🥇','5K Finisher','Første 5 km'],['🏆','Sub-30','5 km under 30:00']].map(([i,n,d])=>`<div class="kq-trophy"><div class="kq-trophy-icon">${i}</div><div><b>${n}</b><small>${d}</small></div></div>`).join('')}</div></div>`;
    q('kq-vs').innerHTML=comparison();
  };

  window.kidDemoSave=(name,xp)=>{
    if(!activeKid)return;const p=current();p.xp+=xp;p.workouts+=1;p.level=levelInfo(p.xp).level;renderAll();renderTabs();showPage('kq-home');
    const toast=q('toast');if(toast){toast.textContent=`${activeKid}: ${name} fullført · +${xp} XP (demo)`;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800)}
  };

  const ensureControls=()=>{
    const head=document.querySelector('header .headrow');if(!head||(!realIvan()&&!activeKid))return;
    [['Nicolai','nicolaiPreviewBtn'],['Even','evenPreviewBtn']].forEach(([name,id])=>{
      let btn=q(id);if(!btn){btn=document.createElement('button');btn.id=id;btn.className='btn small secondary kid-preview-btn';btn.onclick=()=>window.toggleKidPreview(name);head.appendChild(btn)}
      btn.textContent=activeKid===name?'Tilbake til Ivan':'Vis som '+name;btn.style.display=activeKid&&activeKid!==name?'none':'';
    });
    ['coachPreviewBtn','espenPreviewBtn'].forEach(id=>{const el=q(id);if(el)el.style.display=activeKid?'none':''});
    let banner=q('kidPreviewBanner');
    if(activeKid){if(!banner){banner=document.createElement('div');banner.id='kidPreviewBanner';banner.className='kid-preview-banner';const tabs=q('tabs');tabs?.parentNode?.insertBefore(banner,tabs.nextSibling)}banner.innerHTML=`<div><b>☢️ Forhåndsvisning: ${activeKid}</b><div>Retro-futuristisk Quest Mode. Demo-data lagres ikke.</div></div><button class="btn small secondary" onclick="toggleKidPreview('${activeKid}')">Tilbake til Ivan</button>`} else banner?.remove();
  };

  const baseTabs=renderTabs;
  renderTabs=function(...args){
    if(!activeKid){const out=baseTabs(...args);setTimeout(ensureControls,0);return out}
    const tabs=q('tabs');tabs.innerHTML=[['kq-home','Start'],['kq-lower','Underkropp'],['kq-upper','Overkropp'],['kq-circuit','Sirkel'],['kq-side','Side Quests'],['kq-vs','VS'],['kq-trophies','Trophies']].map((x,i)=>`<button class="tab ${i===0?'active':''}" data-p="${x[0]}">${x[1]}</button>`).join('');tabs.querySelectorAll('.tab').forEach(b=>b.onclick=()=>showPage(b.dataset.p));setTimeout(ensureControls,0);
  };

  const baseShow=showPage;
  showPage=function(p){
    if(!activeKid)return baseShow(p);
    const id=sections.includes(p)?p:'kq-home';document.querySelectorAll('#tabs .tab').forEach(x=>x.classList.toggle('active',x.dataset.p===id));document.querySelectorAll('#appView > section').forEach(x=>x.classList.toggle('hidden',x.id!==id));scrollTo(0,0);
  };

  const basePages=renderPages;
  renderPages=function(...args){if(!activeKid)return basePages(...args);renderAll();renderTabs();showPage('kq-home')};

  window.toggleKidPreview=name=>{
    if(!activeKid){if(!realIvan())return;if(document.body.classList.contains('espen-preview-active')&&typeof toggleEspenPreview==='function')toggleEspenPreview();try{if(localStorage.getItem('gaintrain_coach_preview')==='1'&&typeof toggleCoachPreview==='function')toggleCoachPreview()}catch(_){}activeKid=name;document.body.classList.add('kid-preview-active');document.body.classList.toggle('kid-even',name==='Even');renderAll();renderTabs();showPage('kq-home')}
    else {activeKid=null;document.body.classList.remove('kid-preview-active','kid-even');sections.forEach(id=>q(id)?.classList.add('hidden'));baseTabs();basePages();baseShow('home')}
    ensureControls();
  };
  window.toggleNicolaiPreview=()=>window.toggleKidPreview('Nicolai');
  window.toggleEvenPreview=()=>window.toggleKidPreview('Even');

  const baseStart=startSession;
  startSession=async function(...args){const out=await baseStart(...args);ensureSections();ensureControls();return out};

  ensureSections();ensureControls();
})();