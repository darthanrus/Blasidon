(() => {
  const B=window.Bladison, {$,store,toast,formatDate,formatTime}=B;
  const boot=$('#bootScreen');
  if(boot){
    const log=$('#bootLog'),progress=$('#bootProgress'),percent=$('#bootPercent');
    const stages=[
      {at:5,text:'POWERING ON CORE SYSTEMS'},
      {at:22,text:'MOUNTING LOCAL ENVIRONMENT'},
      {at:43,text:'LOADING COMMAND MODULES'},
      {at:67,text:'INDEXING GAME ARCHIVE'},
      {at:86,text:'CALIBRATING INTERFACE'},
      {at:100,text:'BLASIDONS TERMINAL // ONLINE'}
    ];
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let finished=false,timers=[];
    const finish=()=>{
      if(finished)return;finished=true;
      timers.forEach(clearTimeout);
      if(progress)progress.style.width='100%';
      if(percent)percent.textContent='100%';
      if(log)log.textContent='BLASIDONS TERMINAL // ONLINE';
      boot.classList.add('done');
      setTimeout(()=>$('#terminalInput')?.focus(),reduced?0:450);
    };
    if(reduced){finish();}
    else{
      stages.forEach((stage,index)=>timers.push(setTimeout(()=>{
        if(finished)return;
        if(log)log.textContent=stage.text;
        if(progress)progress.style.width=stage.at+'%';
        if(percent)percent.textContent=String(stage.at).padStart(2,'0')+'%';
        if(index===stages.length-1)timers.push(setTimeout(finish,420));
      },index*590)));
      boot.addEventListener('pointerdown',finish,{once:true});
      document.addEventListener('keydown',e=>{if(!finished&&e.key!=='Tab'){finish();}},{once:true});
    }
  }
  const footerYear=$('#footerYear'); if(footerYear)footerYear.textContent=new Date().getFullYear();
  const themes=['green','amber','ice'],labels={green:'GREEN',amber:'AMBER',ice:'ICE'};
  B.setTheme=theme=>{if(!themes.includes(theme))return;document.body.dataset.theme=theme;store.set('theme',theme);const toggle=$('#themeToggle');if(toggle)toggle.textContent='THEME: '+labels[theme];};
  B.setTheme(store.get('theme','green'));
  $('#themeToggle')?.addEventListener('click',()=>{const current=document.body.dataset.theme;B.setTheme(themes[(themes.indexOf(current)+1)%themes.length]);toast('Theme: '+labels[document.body.dataset.theme]);});
  let sound=false;
  B.playTone=()=>{if(!sound)return;try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const ctx=new Ctx(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=660;gain.gain.setValueAtTime(.025,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.07);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.07);osc.onended=()=>ctx.close();}catch{}};
  document.addEventListener('click',e=>{if(e.target.closest('button'))B.playTone();});
  $('#soundToggle')?.addEventListener('click',()=>{sound=!sound;const toggle=$('#soundToggle');toggle.textContent='SOUND: '+(sound?'ON':'OFF');toggle.setAttribute('aria-pressed',String(sound));toast('Sound '+(sound?'enabled':'disabled')+'.');});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#terminalInput')?.focus();}if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#terminalInput')?.focus();}});
  B.copy=async text=>{try{await navigator.clipboard.writeText(text);toast('Copied to clipboard.');}catch{toast('Clipboard access unavailable in this context.');}};
})();
