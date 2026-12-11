(() => {
  if(typeof sb==='undefined'||typeof renderTabs!=='function'||typeof showPage!=='function')return;
  const KIDS=['Nicolai','Even'];
  const q=id=>document.getElementById(id);
  let qp=null,workouts=[],rivals=[];
  const isKid=()=>KIDS.includes(currentProfile?.name);
  const thresholds=[0,300,700,1200,1800,2500,3300,4200,5200,6300];
  const levelInfo=xp=>{let level=1;for(let i=1;i<thresholds.length;i++)if(xp>=thresholds[i])level=i+1;const start=thresholds[level-1]??0,next=thresholds[level]??(start+1200);return{level,start,next,pct:Math.max(0,Math.min(100,((xp-start)/(next-start))*100))}};
  const totalXp=()=>workouts.reduce((n,w)=>n+(Number(w.xp_awarded)||0),0);
  const byType=t=>workouts.filter(w=>w.workout_type===t);
  const secToTime=s=>{if(!s)return'—';const m=Math.floor(s/60),r=s%60;return String(m).padStart(2,'0')+':'+String(r).padStart(2,'0')};
  const parseMin=v=>{const n=Number(String(v||'').replace(',','.'));return Number.isFinite(n)&&n>0?Math.round(n*60):null};
  const today=()=>new Date().toISOString().slice(0,10);

  const ensure=()=>{
    const app=q('appView');if(!app)return;
    ['ql-home','ql-lower','ql-upper','ql-circuit','ql-side','ql-vs','ql-trophies'].forEach(id=>{if(!q(id)){const s=document.createElement('section');s.id=id;s.className='hidden';app.appendChild(s)}});
  };

  const ensureClaim=async()=>{
    if(!currentUser)return;
    const own=await sb.from('quest_profiles').select('player_name').eq('user_id',currentUser.id).maybeSingle();
    if(own.data?.player_name)return;
    const token=currentUser.user_metadata?.quest_invite_token;
    if(!token)return;
    const claim=await sb.rpc('claim_quest_invite',{invite_token:token});
    if(claim.error)throw claim.error;
    try{await sb.auth.updateUser({data:{quest_invite_token:null}})}catch(_){}
    currentProfile={...(currentProfile||{}),name:claim.data,role:'athlete'};
  };
  const load=async()=>{
    if(!currentUser)return;
    await ensureClaim();
    const [p,w,r]=await Promise.all([
      sb.from('quest_profiles').select('*').eq('user_id',currentUser.id).single(),
      sb.from('quest_workouts').select('*').eq('user_id',currentUser.id).order('workout_date',{ascending:false}).order('created_at',{ascending:false}),
      sb.rpc('quest_rivalry')
    ]);
    if(p.error)throw p.error;if(w.error)throw w.error;if(r.error)throw r.error;
    qp=p.data;workouts=w.data||[];rivals=r.data||[];
  };

  const rows=items=>items.map(([a,b])=>`<div class="kq-ex"><span>${a}</span><b>${b}</b></div>`).join('');
  const strengthInputs=items=>`<div class="kq-setgrid"><div></div><div class="h">SETT 1</div><div class="h">SETT 2</div><div class="h">SETT 3</div>${items.map((x,i)=>`<div class="name">${x.name}<div class="kq-sub">${x.max?'maks gode reps':x.reps+' reps'}</div></div><input data-ex="${i}" data-set="0" inputmode="decimal" placeholder="${x.max?'reps':'kg'}"><input data-ex="${i}" data-set="1" inputmode="decimal" placeholder="${x.max?'reps':'kg'}"><input data-ex="${i}" data-set="2" inputmode="decimal" placeholder="${x.max?'reps':'kg'}">`).join('')}</div>`;

  const strengthPage=(type,title,xp,items)=>`<div class="kq-card kq-mission"><h2>${title}</h2><div class="kq-sub">MAIN MISSION · +${xp} XP</div><div class="kq-form"><label>Dato</label><input id="ql-date-${type}" type="date" value="${today()}"><div class="kq-fixed"><b>Oppvarming:</b> mølle 7–10 min, rolig gange, ca. 5–8 % stigning.</div>${strengthInputs(items)}${type==='upper'?'<label>Beste pullups akkurat nå (valgfritt)</label><input id="ql-pullups" type="number" min="0" inputmode="numeric" placeholder="f.eks. 1">':''}<div class="kq-fixed"><b>Nedvarming:</b> mølle 7–10 min, rolig gange.</div><div class="kq-fixed"><b>🪝 Finisher:</b> Dead hang · 3 × 30 sek</div><label>Kommentar</label><textarea id="ql-comment-${type}" rows="2" placeholder="Hvordan føltes økta?"></textarea><button class="kq-btn" onclick="questSaveStrength('${type}')">MISSION COMPLETE · +${xp} XP</button></div></div>`;

  const rivalryHtml=()=>{
    const get=name=>rivals.find(x=>x.player_name===name)||{xp:0,workout_count:0,best_pullups:0,best_5k_seconds:null};
    const n=get('Nicolai'),e=get('Even'),sum=Math.max(1,Number(n.xp)+Number(e.xp)),np=Math.round(Number(n.xp)/sum*100),ep=100-np;
    const nl=levelInfo(Number(n.xp)||0),el=levelInfo(Number(e.xp)||0);
    return `<div class="kq-card"><h2>⚔️ BROTHER RIVALRY</h2><div class="kq-sub">Samme mål · hver sin progresjon</div><div class="kq-vs"><div class="kq-vs-player"><strong>NICOLAI</strong><small>LEVEL ${nl.level}</small></div><div class="kq-vs-mid">VS</div><div class="kq-vs-player"><strong>EVEN</strong><small>LEVEL ${el.level}</small></div></div><div class="kq-compare"><div class="kq-compare-row"><div class="v">${n.xp||0} XP</div><div><div class="label">XP</div><div class="kq-dualbar"><i class="n" style="width:${np}%"></i><i class="e" style="width:${ep}%"></i></div></div><div class="v">${e.xp||0} XP</div></div><div class="kq-compare-row"><div class="v">${n.workout_count||0}</div><div class="label">Økter</div><div class="v">${e.workout_count||0}</div></div><div class="kq-compare-row"><div class="v">${n.best_pullups||0}/5</div><div class="label">Pullups</div><div class="v">${e.best_pullups||0}/5</div></div><div class="kq-compare-row"><div class="v">${secToTime(n.best_5k_seconds)}</div><div class="label">5 km best</div><div class="v">${secToTime(e.best_5k_seconds)}</div></div></div></div>`;
  };

  const trophyHtml=()=>{
    const count=workouts.length,types=new Set(workouts.map(w=>w.workout_type));
    const t=[
      ['🥉','First Steps','Første registrerte økt',count>=1],
      ['🥉','Leg Day Unlocked','Første underkroppsøkt',types.has('lower')],
      ['🥉','Upper Body Unlocked','Første overkroppsøkt',types.has('upper')],
      ['🥉','Circuit Initiated','Første sirkeløkt',types.has('circuit')],
      ['🥉','Side Quest','Første kondisjonsøkt',types.has('side')],
      ['🥈','Getting Started','5 gjennomførte økter',count>=5],
      ['🥈','Double Digits','10 gjennomførte økter',count>=10],
      ['🥇','Committed','25 gjennomførte økter',count>=25],
      ['🥇','Pull-Up Hunter','Første pullup',(qp?.best_pullups||0)>=1],
      ['🥇','Five Strong','5 pullups',(qp?.best_pullups||0)>=5],
      ['🥇','5K Finisher','Første 5 km',qp?.best_5k_seconds!=null],
      ['🏆','Sub-30','5 km under 30:00',(qp?.best_5k_seconds||999999)<1800]
    ];
    return `<div class="kq-card"><h2>🏆 Trophy Case</h2><div class="kq-sub">Låses opp automatisk</div><div class="kq-trophies">${t.map(([i,n,d,ok])=>`<div class="kq-trophy" style="opacity:${ok?1:.35}"><div class="kq-trophy-icon">${ok?i:'🔒'}</div><div><b>${n}</b><small>${d}</small></div></div>`).join('')}</div></div>`;
  };

  const render=()=>{
    ensure();if(!isKid()||!qp)return;
    const xp=totalXp(),li=levelInfo(xp),pct=li.pct.toFixed(1),me=currentProfile.name;
    document.body.classList.add('kid-preview-active');document.body.classList.toggle('kid-even',me==='Even');
    q('kq-home')?.classList.add('hidden');
    q('ql-home').innerHTML=`<div class="kq-shell"><div class="kq-player"><div><div class="kq-kicker">GainTrain · Wasteland Quest Mode</div><div class="kq-name">${me.toUpperCase()}</div><div class="kq-title">Rookie · Build strength · Earn XP · Level up</div></div><div class="kq-level"><small>LEVEL</small><b>${li.level}</b></div></div><div class="kq-xp-head"><span>XP PROGRESS</span><span>${xp-li.start} / ${li.next-li.start} XP</span></div><div class="kq-xpbar"><span style="width:${pct}%"></span></div><div class="kq-mainquest"><div class="tag">★ HOVEDOPPDRAG</div><strong>SUB 30 MIN</strong><span>5 KM LØP · beste: ${secToTime(qp.best_5k_seconds)} · mål 29:59</span></div><div class="kq-subquest"><strong>5 PULLUPS</strong><span>DEL OPPDRAG · nå ${qp.best_pullups||0}/5</span></div></div>${rivalryHtml()}<div class="kq-grid"><div class="kq-card kq-mission"><h2>🦵 Underkropp</h2><span class="kq-xp-chip">+100 XP</span>${rows([['Goblet squat','3 × 8'],['RDL','3 × 8'],['Utfall bakover','3 × 8/bein'],['Beinpress','3 × 8'],['Leg curl','3 × 8'],['Tåhev','3 × 15']])}<button class="kq-btn" style="margin-top:9px" onclick="showPage('ql-lower')">START MISSION</button></div><div class="kq-card kq-mission"><h2>💪 Overkropp</h2><span class="kq-xp-chip">+100 XP</span><div class="kq-fixed">Styrke + progresjon mot 5 pullups.</div><button class="kq-btn" style="margin-top:9px" onclick="showPage('ql-upper')">START MISSION</button></div><div class="kq-card kq-mission"><h2>⏱️ Sirkeløkt</h2><span class="kq-xp-chip">+120 XP</span><div class="kq-fixed">4 runder · 2 min pause · tiden er resultatet.</div><button class="kq-btn" style="margin-top:9px" onclick="showPage('ql-circuit')">START MISSION</button></div><div class="kq-card kq-sidequest"><h2>🗺️ Side Quests</h2><span class="kq-xp-chip">+80 XP</span><div class="kq-fixed">Gåtur, gå/jogg, rolig jogg, mølle eller annen kondisjon.</div><button class="kq-btn secondary" style="margin-top:9px" onclick="showPage('ql-side')">OPEN SIDE QUESTS</button></div></div>`;

    q('ql-lower').innerHTML=strengthPage('lower','🦵 Underkropp',100,[{name:'Goblet squat',reps:8},{name:'Rumensk markløft · 2 manualer',reps:8},{name:'Utfall bakover',reps:8},{name:'Beinpress',reps:8},{name:'Leg curl',reps:8},{name:'Tåhev',reps:15}]);
    q('ql-upper').innerHTML=strengthPage('upper','💪 Overkropp',100,[{name:'Markløft',reps:8},{name:'Nedtrekk',reps:8},{name:'Skrå brystpress med manualer',reps:8},{name:'Sittende roing',reps:8},{name:'Skulderpress',reps:8},{name:'Biceps curl',reps:8},{name:'Armhevninger',max:true}]);
    q('ql-circuit').innerHTML=`<div class="kq-card kq-mission"><h2>⏱️ Sirkeløkt</h2><div class="kq-sub">MAIN MISSION · +120 XP</div><div class="kq-fixed"><b>Fast oppsett:</b> 15 knebøy · 10 step-up/bein · 10 armhevninger mot benk · 20 mountain climbers · 8 utfall/bein · 6 burpees uten pushup.</div><div class="kq-form"><label>Dato</label><input id="ql-circuit-date" type="date" value="${today()}"><label>Runde 1</label><input data-circle="0" placeholder="03:45"><label>Runde 2</label><input data-circle="1" placeholder="03:50"><label>Runde 3</label><input data-circle="2" placeholder="04:00"><label>Runde 4</label><input data-circle="3" placeholder="04:05"><div class="kq-fixed">2 min pause mellom rundene.</div><div class="kq-fixed"><b>🪝 Finisher:</b> Dead hang · 3 × 30 sek</div><button class="kq-btn" onclick="questSaveCircuit()">MISSION COMPLETE · +120 XP</button></div></div>`;
    q('ql-side').innerHTML=`<div class="kq-card kq-sidequest"><h2>🗺️ Side Quest</h2><div class="kq-sub">FRIVILLIG KONDISJON · +80 XP</div><div class="kq-form"><label>Type</label><select id="ql-side-type"><option>Gåtur</option><option>Gå / jogg</option><option>Rolig jogg</option><option>Mølle</option><option>Annet</option></select><label>Dato</label><input id="ql-side-date" type="date" value="${today()}"><label>Tid</label><input id="ql-side-time" inputmode="decimal" placeholder="minutter, f.eks. 31,5"><label>Distanse</label><input id="ql-side-dist" inputmode="decimal" placeholder="km"><label>Kommentar</label><textarea id="ql-side-comment" rows="2" placeholder="Valgfritt"></textarea><div class="kq-fixed"><b>🪝 Finisher:</b> Dead hang · 3 × 30 sek</div><button class="kq-btn" onclick="questSaveSide()">SIDE QUEST COMPLETE · +80 XP</button></div></div>`;
    q('ql-vs').innerHTML=rivalryHtml();q('ql-trophies').innerHTML=trophyHtml();
  };

  const toast=t=>{const x=q('toast');if(x){x.textContent=t;x.classList.add('show');setTimeout(()=>x.classList.remove('show'),1800)}};
  const refresh=async()=>{await load();render();renderQuestTabs();showPage('ql-home')};

  window.questSaveStrength=async type=>{
    const page=q(type==='lower'?'ql-lower':'ql-upper'),vals=[...page.querySelectorAll('[data-ex]')];
    const sets={};vals.forEach(el=>{const i=el.dataset.ex,s=el.dataset.set;(sets[i]??=[])[s]=el.value.trim()});
    const date=q('ql-date-'+type).value,comment=q('ql-comment-'+type).value.trim();
    if(!date)return alert('Velg dato.');
    const payload={sets,comment};
    const r=await sb.from('quest_workouts').insert({user_id:currentUser.id,workout_type:type,workout_date:date,payload});
    if(r.error)return alert(r.error.message);
    if(type==='upper'){const pu=Number(q('ql-pullups')?.value||0);if(pu>(qp?.best_pullups||0)){await sb.from('quest_profiles').update({best_pullups:pu,updated_at:new Date().toISOString()}).eq('user_id',currentUser.id)}}
    toast('MISSION COMPLETE');await refresh();
  };
  window.questSaveCircuit=async()=>{
    const times=[...q('ql-circuit').querySelectorAll('[data-circle]')].map(x=>x.value.trim());
    if(times.some(x=>!/^[0-9]{1,2}:[0-5][0-9]$/.test(x)))return alert('Fyll inn alle rundetidene som mm:ss.');
    const payload={round_times:times};
    const r=await sb.from('quest_workouts').insert({user_id:currentUser.id,workout_type:'circuit',workout_date:q('ql-circuit-date').value,payload});
    if(r.error)return alert(r.error.message);toast('MISSION COMPLETE · +120 XP');await refresh();
  };
  window.questSaveSide=async()=>{
    const dist=Number(String(q('ql-side-dist').value||'').replace(',','.')),seconds=parseMin(q('ql-side-time').value);
    const payload={type:q('ql-side-type').value,time_minutes:q('ql-side-time').value,distance_km:dist||null,comment:q('ql-side-comment').value.trim()};
    const r=await sb.from('quest_workouts').insert({user_id:currentUser.id,workout_type:'side',workout_date:q('ql-side-date').value,payload});
    if(r.error)return alert(r.error.message);
    if(dist>=5&&seconds&&(!qp.best_5k_seconds||seconds<qp.best_5k_seconds)){await sb.from('quest_profiles').update({best_5k_seconds:seconds,updated_at:new Date().toISOString()}).eq('user_id',currentUser.id)}
    toast('SIDE QUEST COMPLETE · +80 XP');await refresh();
  };

  const baseShow=showPage;
  showPage=function(p){
    if(!isKid())return baseShow(p);
    const ids=['ql-home','ql-lower','ql-upper','ql-circuit','ql-side','ql-vs','ql-trophies'],id=ids.includes(p)?p:'ql-home';
    document.querySelectorAll('#tabs .tab').forEach(x=>x.classList.toggle('active',x.dataset.p===id));
    document.querySelectorAll('#appView > section').forEach(x=>x.classList.toggle('hidden',x.id!==id));scrollTo(0,0);
  };
  function renderQuestTabs(){
    if(!isKid())return;
    q('tabs').innerHTML=[['ql-home','Start'],['ql-lower','Underkropp'],['ql-upper','Overkropp'],['ql-circuit','Sirkel'],['ql-side','Side Quests'],['ql-vs','VS'],['ql-trophies','Trophies']].map((x,i)=>`<button class="tab ${i===0?'active':''}" data-p="${x[0]}">${x[1]}</button>`).join('');
    q('tabs').querySelectorAll('.tab').forEach(b=>b.onclick=()=>showPage(b.dataset.p));
  }
  const baseTabs=renderTabs;
  renderTabs=function(...args){if(!isKid())return baseTabs(...args);renderQuestTabs()};

  const activate=async()=>{
    if(!isKid())return false;
    ensure();await load();
    const who=q('who');if(who)who.textContent='Innlogget: '+currentProfile.name+' · Quest Mode';
    const copy=document.querySelector('.gaintrain-title');if(copy)copy.textContent=currentProfile.name+' · Quest Mode';
    const sub=document.querySelector('.gaintrain-subtitle');if(sub)sub.textContent='Build strength · Earn XP · Level up';
    ['coachPreviewBtn','espenPreviewBtn','nicolaiPreviewBtn','evenPreviewBtn'].forEach(id=>q(id)?.remove());
    q('gaintrainThemeRow')?.classList.add('hidden');
    render();renderQuestTabs();showPage('ql-home');return true;
  };

  const baseStart=startSession;
  startSession=async function(...args){const out=await baseStart(...args);try{await activate()}catch(e){console.error('Quest Mode:',e);authMessage('Quest Mode-feil: '+e.message)}return out};

  const questLogin=()=>{
    if(new URLSearchParams(location.search).get('quest')!=='1'||currentProfile)return;
    const card=q('authView')?.querySelector('.card');if(!card)return;
    const h=card.querySelector('h2');if(h)h.textContent='Quest Mode – logg inn';
    const m=card.querySelector('.muted');if(m)m.textContent='Nicolai og Even logger inn med e-post og passord fra sin private invitasjon.';
    const person=card.querySelector('.person');if(person)person.style.display='none';
    const labels=[...card.querySelectorAll('label')];labels.find(x=>x.textContent==='Bruker')?.classList.add('hidden');
    const buttons=[...card.querySelectorAll('.actions button')];if(buttons[1])buttons[1].style.display='none';
    q('gaintrainThemeRow')?.classList.add('hidden');
  };

  questLogin();ensure();
  if(typeof currentProfile!=='undefined'&&isKid())activate().catch(e=>console.error(e));
})();