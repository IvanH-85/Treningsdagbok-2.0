(() => {
  if(typeof renderTabs!=='function'||typeof showPage!=='function')return;

  const allowed=()=>typeof currentProfile!=='undefined'&&currentProfile?.name==='Ivan'&&currentProfile?.role!=='coach';

  const style=document.createElement('style');
  style.textContent=`
    .son-preview-note{padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:#eef4ff;font-size:12px;line-height:1.45;margin-bottom:12px}
    .son-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .son-card{border:1px solid var(--line);border-radius:12px;background:#fafbfe;padding:12px}
    .son-card h2{margin:0 0 4px}.son-card .son-sub{font-size:11px;color:#6b7589;margin-bottom:9px}
    .son-ex{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:7px 0;border-bottom:1px solid #e5eaf2;font-size:12px}
    .son-ex:last-child{border-bottom:0}.son-ex b:last-child{text-align:right}
    .son-fixed{margin-top:9px;padding:8px 10px;border-radius:9px;background:#eef3fb;font-size:11px;line-height:1.45}
    .son-goal{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
    .son-goal>div{border:1px solid var(--line);border-radius:10px;padding:10px;text-align:center;background:#fff}
    .son-goal strong{display:block;font-size:18px}
    body.gt-action .son-preview-note,body.gt-action .son-card,body.gt-action .son-fixed,body.gt-action .son-goal>div{background:#303d4f!important;color:#f5f8ff!important;border-color:#64758c}
    body.gt-action .son-card .son-sub{color:#c8d4e4}
    body.gt-action .son-ex{border-color:#506176}
    body.gt-action .son-card h2{color:#ffbd70}
    @media(max-width:650px){.son-grid{grid-template-columns:1fr}.son-goal{grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(style);

  const ensurePage=()=>{
    const app=document.getElementById('appView');if(!app)return null;
    let page=document.getElementById('son-preview');
    if(!page){page=document.createElement('section');page.id='son-preview';page.className='hidden';app.appendChild(page)}
    return page;
  };

  const rows=items=>items.map(([name,work])=>`<div class="son-ex"><span>${name}</span><b>${work}</b></div>`).join('');

  const render=()=>{
    const page=ensurePage();if(!page)return;
    if(!allowed()){page.innerHTML='';page.classList.add('hidden');return}
    page.innerHTML=`
      <div class="card">
        <h2>👤 Sønn – treningsoppsett</h2>
        <div class="son-preview-note"><b>Forhåndsvisning for Ivan.</b> Dette er ikke en egen bruker ennå. Neste steg blir privat innlogging og lagring som bare sønnen din og du får tilgang til.</div>
        <div class="son-goal">
          <div><strong>5</strong><span class="muted">pullups – mål</span></div>
          <div><strong>&lt;30:00</strong><span class="muted">5 km – mål</span></div>
        </div>
      </div>

      <div class="son-grid">
        <div class="son-card">
          <h2>🦵 Underkropp</h2>
          <div class="son-sub">3 sett • kontrollert teknikk • øk vekten gradvis</div>
          <div class="son-fixed"><b>Oppvarming:</b> mølle 7–10 min, rolig gange, ca. 5–8 % stigning.</div>
          ${rows([
            ['Goblet squat','3 × 8'],
            ['Rumensk markløft – 2 manualer','3 × 8'],
            ['Utfall bakover','3 × 8 / bein'],
            ['Beinpress','3 × 8'],
            ['Leg curl','3 × 8'],
            ['Tåhev','3 × 15']
          ])}
          <div class="son-fixed"><b>Nedvarming:</b> mølle 7–10 min, rolig gange.</div>
        </div>

        <div class="son-card">
          <h2>💪 Overkropp</h2>
          <div class="son-sub">3 sett • styrke og progresjon mot 5 pullups</div>
          <div class="son-fixed"><b>Oppvarming:</b> mølle 7–10 min, rolig gange, ca. 5–8 % stigning.</div>
          ${rows([
            ['Markløft','3 × 8'],
            ['Nedtrekk','3 × 8'],
            ['Skrå brystpress med manualer','3 × 8'],
            ['Sittende roing','3 × 8'],
            ['Skulderpress','3 × 8'],
            ['Biceps curl','3 × 8'],
            ['Armhevninger','3 × maks gode reps']
          ])}
          <div class="son-fixed"><b>Nedvarming:</b> mølle 7–10 min, rolig gange.</div>
        </div>

        <div class="son-card">
          <h2>⏱️ Sirkeløkt</h2>
          <div class="son-sub">4 runder • 2 min pause • tiden er resultatet</div>
          ${rows([
            ['Knebøy med kroppsvekt','15'],
            ['Step-up på benk/kasse','10 / bein'],
            ['Armhevninger mot benk','10'],
            ['Mountain climbers','20 totalt'],
            ['Utfall bakover uten vekt','8 / bein'],
            ['Burpees uten pushup','6']
          ])}
          <div class="son-fixed"><b>Fokus:</b> jevnt arbeid rundt 7/10 intensitet. Målet er at siste runde skal kunne holdes omtrent like kontrollert som første. Appen skal registrere rundetider og totaltid – ikke vekter.</div>
        </div>

        <div class="son-card">
          <h2>🏃 Kondisjon</h2>
          <div class="son-sub">Frivillig aktivitet som kan registreres når han ønsker</div>
          ${rows([
            ['Gåtur','tid + distanse'],
            ['Gå / jogg','tid + distanse'],
            ['Rolig jogg','tid + distanse'],
            ['Mølle','tid + distanse'],
            ['Annet','tid + kommentar']
          ])}
          <div class="son-fixed">Senere kan 5 km-resultater få egen progresjon mot målet <b>under 30:00</b>.</div>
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
        const b=document.createElement('button');b.className='tab';b.dataset.p='son-preview';b.textContent='Sønn';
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