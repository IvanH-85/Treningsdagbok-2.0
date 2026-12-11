(() => {
  if(typeof renderTabs!=='function'||typeof renderPages!=='function'||typeof showPage!=='function')return;

  let previewNicolai=false;
  const realIvan=()=>typeof currentUser!=='undefined'&&currentUser&&profileById(currentUser.id)?.name==='Ivan';
  const qn=id=>document.getElementById(id);

  const style=document.createElement('style');
  style.textContent=`
    .nicolai-preview-btn{white-space:nowrap}
    .nicolai-preview-banner{margin:8px auto 0;max-width:1100px;padding:9px 12px;border:1px solid #416b87;border-radius:10px;background:#13202b;color:#eaf5ff;font-size:11px;display:flex;justify-content:space-between;gap:10px;align-items:center}
    .nicolai-preview-banner b{font-weight:900;color:#8fe5ff}
    body.nicolai-preview-active{background:#0d141c;color:#edf5ff}
    body.nicolai-preview-active header{background:linear-gradient(120deg,#101820,#162735,#18384a)!important;box-shadow:0 4px 0 #3ebfe8,0 12px 30px #0008}
    body.nicolai-preview-active #gaintrainThemeRow{display:none!important}
    body.nicolai-preview-active #appView{max-width:1100px}
    body.nicolai-preview-active .tab{background:#182633;color:#dbe9f5;border-color:#385166}
    body.nicolai-preview-active .tab.active{background:#34bde8;color:#071119;border-color:#5edfff;box-shadow:0 0 14px #36c7f055}
    .nq-shell{background:linear-gradient(180deg,#111923 0%,#172331 45%,#0d151d 100%);border:1px solid #344a60;border-radius:16px;padding:14px;color:#edf5ff;box-shadow:0 14px 32px #0005}
    .nq-player{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center}.nq-kicker{font-size:10px;font-weight:900;letter-spacing:.18em;color:#83d8ff;text-transform:uppercase}.nq-name{font-size:26px;font-weight:1000;letter-spacing:.04em}.nq-title{font-size:11px;color:#aebfd0;margin-top:2px}.nq-level{font-size:13px;font-weight:900;border:1px solid #426986;background:#172b3b;padding:7px 10px;border-radius:10px;white-space:nowrap}
    .nq-xp-head{display:flex;justify-content:space-between;gap:10px;margin-top:14px;font-size:11px;font-weight:800}.nq-xpbar{height:14px;background:#0b1219;border:1px solid #38546a;border-radius:999px;overflow:hidden;margin-top:5px}.nq-xpbar>span{display:block;height:100%;width:0;background:linear-gradient(90deg,#3fc9ff,#7ef07d);box-shadow:0 0 14px #4ddcff88}
    .nq-goals,.nq-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.nq-goal,.nq-card{border:1px solid #344d61;border-radius:12px;background:#141f2a;padding:11px;color:#edf5ff}.nq-goal strong{display:block;font-size:20px}.nq-goal span,.nq-sub{font-size:10px;color:#9fb3c6}.nq-card h2{margin:0 0 3px;font-size:17px;color:#fff}
    .nq-mission{border-left:4px solid #57c9ff}.nq-sidequest{border-left:4px solid #d7b25e}.nq-xp-chip{display:inline-block;background:#173a4b;border:1px solid #39738b;border-radius:999px;padding:4px 7px;font-size:10px;font-weight:900;color:#8ee4ff;margin:6px 0}
    .nq-ex{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #2c3f50;font-size:11px}.nq-ex:last-child{border-bottom:0}.nq-ex b{text-align:right}
    .nq-fixed{margin-top:8px;padding:8px 9px;border-radius:9px;background:#1b2b39;border:1px solid #30485b;font-size:10px;line-height:1.45}
    .nq-form{display:grid;gap:9px}.nq-form label{font-size:11px;font-weight:800;color:#dceaf6}.nq-form input,.nq-form select,.nq-form textarea{width:100%;padding:10px;border-radius:9px;border:1px solid #466178;background:#0f1922;color:#fff}.nq-form input::placeholder,.nq-form textarea::placeholder{color:#7f93a5}
    .nq-setgrid{display:grid;grid-template-columns:1fr 76px 76px 76px;gap:6px;align-items:center}.nq-setgrid .h{font-size:9px;font-weight:900;color:#8ea5b9;text-align:center}.nq-setgrid .name{font-size:11px;font-weight:700}.nq-setgrid input{text-align:center;padding:8px 4px}
    .nq-btn{border:0;border-radius:9px;padding:11px 13px;background:#39c5ef;color:#061219;font-weight:1000;cursor:pointer}.nq-btn.secondary{background:#233544;color:#d9e8f4;border:1px solid #405d73}
    .nq-trophies{display:grid;grid-template-columns:1fr 1fr;gap:8px}.nq-trophy{border:1px solid #31485a;background:#13202b;border-radius:10px;padding:9px;display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center}.nq-trophy-icon{font-size:23px}.nq-trophy b{display:block;font-size:11px}.nq-trophy small{font-size:9px;color:#9cb0c3}
    .nq-bronze{filter:sepia(1) saturate(2)}.nq-silver{filter:grayscale(.3)}.nq-gold{filter:sepia(1) saturate(4)}.nq-platinum{filter:hue-rotate(145deg) saturate(1.5)}
    .nq-demo-note{padding:8px 10px;border:1px solid #6d5a2e;border-radius:9px;background:#241f16;color:#e8d89f;font-size:10px;margin-top:8px}
    @media(max-width:650px){header .headrow{flex-wrap:wrap!important}.nicolai-preview-btn{flex:1 1 100%;width:100%}.nq-grid,.nq-goals{grid-template-columns:1fr}.nq-setgrid{grid-template-columns:1fr 64px 64px 64px}.nq-trophies{grid-template-columns:1fr 1fr}.nq-name{font-size:23px}.nicolai-preview-banner{margin:7px 8px 0;align-items:flex-start;flex-direction:column}}
  `;
  document.head.appendChild(style);

  const sections=['nq-home','nq-lower','nq-upper','nq-circuit','nq-side','nq-trophies'];
  const ensureSections=()=>{
    const app=document.getElementById('appView');if(!app)return;
    sections.forEach(id=>{if(!qn(id)){const s=document.createElement('section');s.id=id;s.className='hidden';app.appendChild(s)}});
  };

  const exerciseRows=items=>items.map(([a,b])=>`<div class="nq-ex"><span>${a}</span><b>${b}</b></div>`).join('');
  const strengthForm=(title,xp,items)=>`
    <div class="nq-card nq-mission"><h2>${title}</h2><div class="nq-sub">MAIN MISSION</div><span class="nq-xp-chip">+${xp} XP ved fullført økt</span>
    <div class="nq-form"><label>Dato</label><input type="date" value="${new Date().toISOString().slice(0,10)}">
    <div class="nq-fixed"><b>Oppvarming:</b> mølle 7–10 min, rolig gange, ca. 5–8 % stigning.</div>
    <div class="nq-setgrid"><div></div><div class="h">SETT 1</div><div class="h">SETT 2</div><div class="h">SETT 3</div>
      ${items.map(([name,reps,max])=>`<div class="name">${name}<div class="nq-sub">${max?'maks gode reps':reps+' reps'}</div></div>
        <input inputmode="decimal" placeholder="${max?'reps':'kg'}"><input inputmode="decimal" placeholder="${max?'reps':'kg'}"><input inputmode="decimal" placeholder="${max?'reps':'kg'}">`).join('')}
    </div>
    <div class="nq-fixed"><b>Nedvarming:</b> mølle 7–10 min, rolig gange.</div>
    <label>Kommentar</label><textarea rows="2" placeholder="Hvordan føltes økta?"></textarea>
    <button class="nq-btn" onclick="nicolaiDemoSave('${title}',${xp})">MISSION COMPLETE · +${xp} XP</button></div></div>`;

  const renderAll=()=>{
    ensureSections();
    qn('nq-home').innerHTML=`
      <div class="nq-shell"><div class="nq-player"><div><div class="nq-kicker">GainTrain · Quest Mode</div><div class="nq-name">NICOLAI</div><div class="nq-title">Rookie · Build strength. Earn XP. Level up.</div></div><div class="nq-level">LEVEL 1</div></div>
      <div class="nq-xp-head"><span>XP PROGRESS</span><span>0 / 300 XP</span></div><div class="nq-xpbar"><span></span></div>
      <div class="nq-goals"><div class="nq-goal"><strong>5</strong><span>PULLUPS · MAIN QUEST</span></div><div class="nq-goal"><strong>&lt;30:00</strong><span>5 KM · MAIN QUEST</span></div></div></div>
      <div class="nq-grid">
        <div class="nq-card nq-mission"><h2>🦵 Underkropp</h2><div class="nq-sub">MAIN MISSION</div><span class="nq-xp-chip">+100 XP</span>${exerciseRows([['Goblet squat','3 × 8'],['RDL','3 × 8'],['Utfall bakover','3 × 8/bein'],['Beinpress','3 × 8'],['Leg curl','3 × 8'],['Tåhev','3 × 15']])}<button class="nq-btn" style="margin-top:9px" onclick="showPage('nq-lower')">START MISSION</button></div>
        <div class="nq-card nq-mission"><h2>💪 Overkropp</h2><div class="nq-sub">MAIN MISSION</div><span class="nq-xp-chip">+100 XP</span>${exerciseRows([['Markløft','3 × 8'],['Nedtrekk','3 × 8'],['Skrå brystpress','3 × 8'],['Sittende roing','3 × 8'],['Skulderpress','3 × 8'],['Biceps curl','3 × 8'],['Armhevninger','3 × maks']])}<button class="nq-btn" style="margin-top:9px" onclick="showPage('nq-upper')">START MISSION</button></div>
        <div class="nq-card nq-mission"><h2>⏱️ Sirkeløkt</h2><div class="nq-sub">MAIN MISSION</div><span class="nq-xp-chip">+120 XP</span><div class="nq-fixed">4 runder · 2 min pause · rundetid er hovedresultatet.</div><button class="nq-btn" style="margin-top:9px" onclick="showPage('nq-circuit')">START MISSION</button></div>
        <div class="nq-card nq-sidequest"><h2>🗺️ Side Quests</h2><div class="nq-sub">KONDISJON</div><span class="nq-xp-chip">+80 XP</span><div class="nq-fixed">Gåtur, gå/jogg, rolig jogg, mølle eller annen kondisjon.</div><button class="nq-btn secondary" style="margin-top:9px" onclick="showPage('nq-side')">OPEN SIDE QUESTS</button></div>
      </div><div class="nq-demo-note">👁️ Demo-visning: du er fortsatt innlogget som Ivan. Ingen registreringer lagres.</div>`;

    qn('nq-lower').innerHTML=strengthForm('🦵 Underkropp',100,[['Goblet squat',8],['Rumensk markløft · 2 manualer',8],['Utfall bakover',8],['Beinpress',8],['Leg curl',8],['Tåhev',15]]);
    qn('nq-upper').innerHTML=strengthForm('💪 Overkropp',100,[['Markløft',8],['Nedtrekk',8],['Skrå brystpress med manualer',8],['Sittende roing',8],['Skulderpress',8],['Biceps curl',8],['Armhevninger','',true]]);

    qn('nq-circuit').innerHTML=`<div class="nq-card nq-mission"><h2>⏱️ Sirkeløkt</h2><div class="nq-sub">MAIN MISSION · +120 XP</div>
      <div class="nq-fixed"><b>Fast oppsett:</b> 15 knebøy · 10 step-up/bein · 10 armhevninger mot benk · 20 mountain climbers · 8 utfall/bein · 6 burpees uten pushup.</div>
      <div class="nq-form"><label>Dato</label><input type="date" value="${new Date().toISOString().slice(0,10)}">
      <label>Runde 1</label><input placeholder="03:45"><label>Runde 2</label><input placeholder="03:50"><label>Runde 3</label><input placeholder="04:00"><label>Runde 4</label><input placeholder="04:05">
      <div class="nq-fixed">2 min pause mellom rundene. Målet er jevnt arbeid rundt 7/10 intensitet.</div>
      <button class="nq-btn" onclick="nicolaiDemoSave('⏱️ Sirkeløkt',120)">MISSION COMPLETE · +120 XP</button></div></div>`;

    qn('nq-side').innerHTML=`<div class="nq-card nq-sidequest"><h2>🗺️ Side Quest</h2><div class="nq-sub">FRIVILLIG KONDISJON · +80 XP</div>
      <div class="nq-form"><label>Type</label><select><option>Gåtur</option><option>Gå / jogg</option><option>Rolig jogg</option><option>Mølle</option><option>Annet</option></select>
      <label>Dato</label><input type="date" value="${new Date().toISOString().slice(0,10)}"><label>Tid</label><input inputmode="decimal" placeholder="minutter"><label>Distanse</label><input inputmode="decimal" placeholder="km"><label>Kommentar</label><textarea rows="2" placeholder="Valgfritt"></textarea>
      <button class="nq-btn" onclick="nicolaiDemoSave('🗺️ Side Quest',80)">SIDE QUEST COMPLETE · +80 XP</button></div></div>`;

    qn('nq-trophies').innerHTML=`<div class="nq-card"><h2>🏆 Trophy Case</h2><div class="nq-sub">GainTrain trophies · inspirert av konsoll-trophies</div><div class="nq-trophies">
      ${[['🥉','First Steps','Første registrerte økt'],['🥉','Leg Day Unlocked','Første underkroppsøkt'],['🥉','Upper Body Unlocked','Første overkroppsøkt'],['🥉','Circuit Initiated','Første sirkeløkt'],['🥉','Side Quest','Første kondisjonsøkt'],['🥈','Getting Started','5 gjennomførte økter'],['🥈','Double Digits','10 gjennomførte økter'],['🥇','Committed','25 gjennomførte økter'],['🥇','Pull-Up Hunter','Første pullup'],['🥇','Five Strong','5 pullups'],['🥇','5K Finisher','Første 5 km'],['🏆','Sub-30','5 km under 30:00']].map(([i,n,d])=>`<div class="nq-trophy"><div class="nq-trophy-icon">${i}</div><div><b>${n}</b><small>${d}</small></div></div>`).join('')}</div></div>`;
  };

  window.nicolaiDemoSave=(name,xp)=>{
    const toast=document.getElementById('toast');
    if(toast){toast.textContent=`${name} fullført · +${xp} XP (demo)`;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800)}
    else alert(`${name} fullført · +${xp} XP (demo)`);
  };

  const ensureControls=()=>{
    const head=document.querySelector('header .headrow');if(!head||(!realIvan()&&!previewNicolai))return;
    let btn=qn('nicolaiPreviewBtn');
    if(!btn){btn=document.createElement('button');btn.id='nicolaiPreviewBtn';btn.className='btn small secondary nicolai-preview-btn';btn.onclick=()=>window.toggleNicolaiPreview();head.appendChild(btn)}
    btn.textContent=previewNicolai?'Tilbake til Ivan':'Vis som Nicolai';
    ['coachPreviewBtn','espenPreviewBtn'].forEach(id=>{const el=qn(id);if(el)el.style.display=previewNicolai?'none':''});
    let banner=qn('nicolaiPreviewBanner');
    if(previewNicolai){
      if(!banner){banner=document.createElement('div');banner.id='nicolaiPreviewBanner';banner.className='nicolai-preview-banner';const tabs=qn('tabs');tabs?.parentNode?.insertBefore(banner,tabs.nextSibling)}
      banner.innerHTML='<div><b>🎮 Forhåndsvisning: Nicolai</b><div>Du ser nå appen slik Nicolai skal bruke den. Registrering er demo og lagres ikke.</div></div><button class="btn small secondary" onclick="toggleNicolaiPreview()">Tilbake til Ivan</button>';
    } else banner?.remove();
  };

  const baseTabs=renderTabs;
  renderTabs=function(...args){
    if(!previewNicolai){const out=baseTabs(...args);setTimeout(ensureControls,0);return out}
    const tabs=qn('tabs');
    tabs.innerHTML=[['nq-home','Start'],['nq-lower','Underkropp'],['nq-upper','Overkropp'],['nq-circuit','Sirkel'],['nq-side','Side Quests'],['nq-trophies','Trophies']].map((x,i)=>`<button class="tab ${i===0?'active':''}" data-p="${x[0]}">${x[1]}</button>`).join('');
    tabs.querySelectorAll('.tab').forEach(b=>b.onclick=()=>showPage(b.dataset.p));
    setTimeout(ensureControls,0);
  };

  const baseShow=showPage;
  showPage=function(p){
    if(!previewNicolai)return baseShow(p);
    const id=sections.includes(p)?p:'nq-home';
    document.querySelectorAll('#tabs .tab').forEach(x=>x.classList.toggle('active',x.dataset.p===id));
    document.querySelectorAll('#appView > section').forEach(x=>x.classList.toggle('hidden',x.id!==id));
    scrollTo(0,0);
  };

  const basePages=renderPages;
  renderPages=function(...args){
    if(!previewNicolai)return basePages(...args);
    renderAll();renderTabs();showPage('nq-home');
  };

  window.toggleNicolaiPreview=()=>{
    if(!previewNicolai){
      if(!realIvan())return;
      if(document.body.classList.contains('espen-preview-active')&&typeof toggleEspenPreview==='function')toggleEspenPreview();
      try{if(localStorage.getItem('gaintrain_coach_preview')==='1'&&typeof toggleCoachPreview==='function')toggleCoachPreview()}catch(_){}
      previewNicolai=true;document.body.classList.add('nicolai-preview-active');
      renderAll();renderTabs();showPage('nq-home');
    } else {
      previewNicolai=false;document.body.classList.remove('nicolai-preview-active');
      sections.forEach(id=>qn(id)?.classList.add('hidden'));
      baseTabs();basePages();baseShow('home');
    }
    ensureControls();
  };

  const baseStart=startSession;
  startSession=async function(...args){const out=await baseStart(...args);ensureSections();ensureControls();return out};

  ensureSections();ensureControls();
})();