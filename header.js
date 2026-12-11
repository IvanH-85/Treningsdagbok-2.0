(() => {
  const loadScript = src => new Promise((resolve,reject) => {
    const s=document.createElement('script');
    s.src=src;
    s.async=false;
    s.onload=resolve;
    s.onerror=reject;
    document.head.appendChild(s);
  });

  (async()=>{
    try{
      await loadScript('ui-core.js?v=20260903');
      await loadScript('challenge.js?v=20260903');
      await loadScript('coach-preview.js?v=20260903');
      await loadScript('profile-enhancements.js?v=20260903');
      await loadScript('pb-workout.js?v=20260924a');
      await loadScript('coach-challenge-tab.js?v=20260903b');
      await loadScript('coach-activity-alert.js?v=20260905');
      await loadScript('fun-updates.js?v=20260924b');
      await loadScript('brag-balance.js?v=20260924b');
      await loadScript('training-calendar.js?v=20260907d');
      await loadScript('espen-login-greeting.js?v=20260907');
      await loadScript('workout-names.js?v=20260907b');
      await loadScript('next-workout.js?v=20260907');
      await loadScript('espen-preview.js?v=20260907b');
      await loadScript('progression-best.js?v=20260908b');
      await loadScript('challenge-status-history.js?v=20260914');
      await loadScript('gaintrain-fun.js?v=20260921');
      await loadScript('straffekassa.js?v=20260921-coach-reward');
    }catch(e){
      console.error('Kunne ikke laste GainTrain-moduler',e);
    } finally {
      try { await loadScript('action-theme-v2.js?v=20260924a'); }
      catch(e) { console.error('Kunne ikke laste Action Mode v2',e); }
      try { await loadScript('circle-time-standard.js?v=20260924d'); }
      catch(e) { console.error('Kunne ikke laste fast sirkeløkt',e); }
      try { await loadScript('son-preview.js?v=20261211d'); }
      catch(e) { console.error('Kunne ikke laste sønn-forhåndsvisning',e); }
      try { await loadScript('quest-live.js?v=20261211a'); }
      catch(e) { console.error('Kunne ikke laste live Quest Mode',e); }
    }
  })();
})();