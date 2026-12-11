(() => {
  if(typeof renderTabs!=='function'||typeof showPage!=='function')return;

  const allowed=()=>typeof currentProfile!=='undefined'&&currentProfile?.name==='Ivan'&&currentProfile?.role!=='coach';

  const style=document.createElement('style');
  style.textContent=`
    .nq-shell{background:linear-gradient(180deg,#111923 0%,#172331 42%,#0e151e 100%);border:1px solid #344a60;border-radius:16px;padding:14px;color:#edf5ff;box-shadow:0 14px 32px #0005}
    .nq-player{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center}
    .nq-kicker{font-size:10px;font-weight:900;letter-spacing:.18em;color:#83d8ff;text-transform:uppercase}
    .nq-name{font-size:26px;font-weight:1000;letter-spacing:.04em}
    .nq-title{font-size:11px;color:#aebfd0;margin-top:2px}
    .nq-level{font-size:13px;font-weight:900;border:1px solid #426986;background:#172b3b;padding:7px 10px;border-radius:10px;white-space:nowrap}
    .nq-xp-head{display:flex;justify-content:space-between;gap:10px;margin-top:14px;font-size:11px;font-weight:800}
    .nq-xpbar{height:14px;background:#0b1219;border:1px solid #38546a;border-radius:999px;overflow:hidden;margin-top:5px}
    .nq-xpbar>span{display:block;height:100%;width:0%;background:linear-gradient(90deg,#3fc9ff,#7ef07d);box-shadow:0 0 14px #4ddcff88}
    .nq-goals{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
    .nq-goal{border:1px solid #38546a;background:#13202b;border-radius:11px;padding:10px}
    .nq-goal strong{display:block;font-size:20px;color:#fff}.nq-goal span{font-size:10px;color:#aebfd0}
    .nq-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
    .nq-card{border:1px solid #344d61;border-radius:13px;background:#141f2a;padding:12px;color:#edf5ff;box-shadow:inset 0 1px 0 #ffffff08}
    .nq-card h2{margin:0 0 3px;font-size:17px;color:#fff}.nq-sub{font-size:10px;color:#9fb3c6;margin-bottom:8px}
    .nq-mission{border-left:4px solid #57c9ff}.nq-sidequest{border-left:4px solid #d7b25e}
    .nq-xp-chip{display:inline-block;background:#173a4b;border:1px solid #39738b;border-radius:999px;padding:4px 7px;font-size:10px;font-weight:900;color:#8ee4ff;margin-bottom:8px}
    .nq-ex{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #2c3f50;font-size:11px}.nq-ex:last-child{border-bottom:0}.nq-ex b{text-align:right;color:#fff}
    .nq-fixed{margin-top:8px;padding:8px 9px;border-radius:9px;background:#1b2b39;border:1px solid #30485b;font-size:10px;line-height:1.45}
    .nq-xplist{display:grid;gap:7px}.nq-xprow{display:grid;grid-template-columns:1fr auto;gap:8px;padding:8px 9px;background:#13202b;border:1px solid #2f4659;border-radius:9px;font-size:11px}.nq-xprow b{color:#7fe0ff}
    .nq-trophies{display:grid;grid-template-columns:1fr 1fr;gap:8px}.nq-trophy{border:1px solid #31485a;background:#13202b;border-radius:10px;padding:9px;display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center}.nq-trophy-icon{font-size:23px}.nq-trophy b{display:block;font-size:11px}.nq-trophy small{font-size:9px;color:#9cb0c3}
    .nq-bronze{color:#d99a67}.nq-silver{color:#d9e3ec}.nq-gold{color:#ffd25d}.nq-platinum{color:#8fe8ff}
    .nq-preview-note{margin-top:10px;padding:8px 10px;border-radius:9px;background:#241f16;border:1px solid #6c5a2e;color:#ebdca6;font-size:10px}
    @media(max-width:650px){.nq-grid{grid-template-columns:1fr}.nq-trophies{grid-template-columns:1fr 1fr}.nq-name{font-size:23px}}
  `;
  document.head.appendChild(style);

  const ensurePage=()=>{
    const app=document.getElementById('appView');if(!app)return null;
    let page=document.getElementById('son-preview');
    if(!page){page=document.createElement('section');page.id='son-preview';page.className='hidden';app.appendChild(page)}
    return page;
  };

  const rows=items=>items.map(([name,work])=>`<div class="nq-ex"><span>${name}</span><b>${work}</b></div>`).join('');

  const render=()=>{
    const page=ensurePage();if(!page)return;
    if(!allowed()){page.innerHTML='';page.classList.add('hidden');return}
    page.innerHTML=`
      <div class="nq-shell">
        <div class="nq-player">
          <div>
            <div class="nq-kicker">GainTrain · Quest Mode</div>
            <div class="nq-name">NICOLAI</div>
            <div class="nq-title">Rookie · Build strength. Earn XP. Level up.</div>
          </div>
          <div class="nq-level">LEVEL 1</div>
        </div>
        <div class="nq-xp-head"><span>XP PROGRESS</span><span>0 / 300 XP</span></div>
        <div class="nq-xpbar"><span></span></div>
        <div class="nq-goals">
          <div class="nq-goal"><strong>5</strong><span>PULLUPS · MAIN QUEST</span></div>
          <div class="nq-goal"><strong>&lt;30:00</strong><span>5 KM · MAIN QUEST</span></div>
        </div>
        <div class="nq-preview-note">👁️ Du ser nå oppsettet slik Nicolai skal se det. XP og trophies er foreløpig demo – de kobles til faktiske økter når vi oppretter brukeren.</div>
      </div>

      <div class="nq-grid">
        <div class="nq-card nq-mission">
          <h2>🦵 Underkropp</h2><div class="nq-sub">MAIN MISSION · styrke</div><span class="nq-xp-chip">+100 XP</span>
          <div class="nq-fixed"><b>Warm-up:</b> mølle 7–10 min, rolig gange, ca. 5–8 % stigning.</div>
          ${rows([['Goblet squat','3 × 8'],['Rumensk markløft · 2 manualer','3 × 8'],['Utfall bakover','3 × 8 / bein'],['Beinpress','3 × 8'],['Leg curl','3 × 8'],['Tåhev','3 × 15']])}
          <div class="nq-fixed"><b>Cooldown:</b> mølle 7–10 min, rolig gange.</div>
        </div>

        <div class="nq-card nq-mission">
          <h2>💪 Overkropp</h2><div class="nq-sub">MAIN MISSION · styrke</div><span class="nq-xp-chip">+100 XP</span>
          <div class="nq-fixed"><b>Warm-up:</b> mølle 7–10 min, rolig gange, ca. 5–8 % stigning.</div>
          ${rows([['Markløft','3 × 8'],['Nedtrekk','3 × 8'],['Skrå brystpress med manualer','3 × 8'],['Sittende roing','3 × 8'],['Skulderpress','3 × 8'],['Biceps curl','3 × 8'],['Armhevninger','3 × maks gode reps']])}
          <div class="nq-fixed"><b>Cooldown:</b> mølle 7–10 min, rolig gange.</div>
        </div>

        <div class="nq-card nq-mission">
          <h2>⏱️ Sirkeløkt</h2><div class="nq-sub">MAIN MISSION · arbeidskapasitet</div><span class="nq-xp-chip">+120 XP</span>
          ${rows([['Knebøy med kroppsvekt','15'],['Step-up på benk/kasse','10 / bein'],['Armhevninger mot benk','10'],['Mountain climbers','20 totalt'],['Utfall bakover uten vekt','8 / bein'],['Burpees uten pushup','6']])}
          <div class="nq-fixed"><b>4 runder · 2 min pause.</b> Rundetider og totaltid er resultatet. Hold omtrent 7/10 intensitet og prøv å holde siste runde nær første.</div>
        </div>

        <div class="nq-card nq-sidequest">
          <h2>🗺️ Side Quests</h2><div class="nq-sub">frivillig kondisjon · ekstra XP</div><span class="nq-xp-chip">+80 XP</span>
          ${rows([['Gåtur','tid + distanse'],['Gå / jogg','tid + distanse'],['Rolig jogg','tid + distanse'],['Mølle','tid + distanse'],['Annet','tid + kommentar']])}
          <div class="nq-fixed">5 km-resultater kobles til <b>5K Main Quest</b> og progresjonen mot sub 30:00.</div>
        </div>

        <div class="nq-card">
          <h2>⚡ XP Rewards</h2><div class="nq-sub">slik tjenes XP</div>
          <div class="nq-xplist">
            <div class="nq-xprow"><span>Underkropp fullført</span><b>+100 XP</b></div>
            <div class="nq-xprow"><span>Overkropp fullført</span><b>+100 XP</b></div>
            <div class="nq-xprow"><span>Sirkeløkt fullført</span><b>+120 XP</b></div>
            <div class="nq-xprow"><span>Side Quest fullført</span><b>+80 XP</b></div>
            <div class="nq-xprow"><span>Ny personlig rekord</span><b>+40 XP</b></div>
            <div class="nq-xprow"><span>Ukemål fullført</span><b>+150 XP</b></div>
          </div>
          <div class="nq-fixed"><b>Level 2:</b> 300 XP. Senere nivåer krever gradvis mer XP.</div>
        </div>

        <div class="nq-card">
          <h2>🏆 Trophy Case</h2><div class="nq-sub">PS5-inspirert trophy-progresjon · egne GainTrain-symboler</div>
          <div class="nq-trophies">
            <div class="nq-trophy"><div class="nq-trophy-icon nq-bronze">🏆</div><div><b>First Steps</b><small>Første registrerte økt</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-bronze">🏆</div><div><b>Leg Day Unlocked</b><small>Første underkroppsøkt</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-bronze">🏆</div><div><b>Upper Body Unlocked</b><small>Første overkroppsøkt</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-bronze">🏆</div><div><b>Circuit Initiated</b><small>Første sirkeløkt</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-bronze">🏆</div><div><b>Side Quest</b><small>Første kondisjonsøkt</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-silver">🏆</div><div><b>Getting Started</b><small>5 gjennomførte økter</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-silver">🏆</div><div><b>Double Digits</b><small>10 gjennomførte økter</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-gold">🏆</div><div><b>Committed</b><small>25 gjennomførte økter</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-gold">🏆</div><div><b>Pull-Up Hunter</b><small>Første pullup</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-gold">🏆</div><div><b>Five Strong</b><small>5 pullups</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-gold">🏆</div><div><b>5K Finisher</b><small>Første 5 km</small></div></div>
            <div class="nq-trophy"><div class="nq-trophy-icon nq-platinum">🏆</div><div><b>Sub-30</b><small>5 km under 30:00</small></div></div>
          </div>
        </div>
      </div>
    `;
  };

  const baseTabs=renderTabs;
  renderTabs=function(...args){
    const out=baseTabs(...args);
    if(allowed()){
      const tabs=document.getElementById('tabs');
      if(tabs&&!tabs.querySelector('[data-p="son-preview"]')){
        const b=document.createElement('button');b.className='tab';b.dataset.p='son-preview';b.textContent='Nicolai';
        b.onclick=()=>showPage('son-preview');tabs.appendChild(b);
      }
    }
    return out;
  };

  const baseShow=showPage;
  showPage=function(p){
    if(p!=='son-preview')return baseShow(p);
    if(!allowed())return baseShow('home');
    document.querySelectorAll('#tabs .tab').forEach(x=>x.classList.toggle('active',x.dataset.p===p));
    document.querySelectorAll('#appView > section').forEach(x=>x.classList.toggle('hidden',x.id!==p));
    render();scrollTo(0,0);
  };

  const basePages=renderPages;
  renderPages=function(...args){const out=basePages(...args);ensurePage();render();renderTabs();return out};

  const baseStart=startSession;
  startSession=async function(...args){const out=await baseStart(...args);ensurePage();render();renderTabs();return out};

  ensurePage();
  if(typeof currentProfile!=='undefined'&&currentProfile){render();renderTabs()}
})();