(() => {
  const B=window.Bladison, {$,store,toast,formatDate,formatTime}=B;
  const boot=$('#bootScreen'),signin=$('#signinScreen'),desktop=$('#osDesktop');
  let signedIn=false;
  const enterDesktop=()=>{
    if(signedIn)return;
    signedIn=true;
    desktop.hidden=false;
    desktop.classList.remove('desktop-enter');
    desktop.classList.add('desktop-preparing');
    requestAnimationFrame(()=>{
      desktop.classList.remove('desktop-preparing');
      desktop.classList.add('desktop-enter');
      signin.classList.add('signin-sliding-up');
    });
    window.setTimeout(()=>{
      signin.hidden=true;
      signin.classList.remove('signin-enter','signin-sliding-up');
    },900);
  };
  const bootDone=()=>{
    if(!boot || boot.classList.contains('done'))return;
    boot.classList.add('boot-complete');
    window.setTimeout(()=>{
      boot.classList.add('done');
      signin.hidden=false;
      signin.classList.add('signin-enter');
    },520);
  };
  if(boot){
    const log=$('#bootLog'),progress=$('#bootProgress'),percent=$('#bootPercent');
    const stages=[
      {at:8,text:'ESTABLISHING CONNECTION'},
      {at:24,text:'IGNITING THE CORE'},
      {at:46,text:'SUMMONING SYSTEM MODULES'},
      {at:68,text:'MOUNTING GAME ARCHIVE'},
      {at:88,text:'SYNCHRONISING DESKTOP'},
      {at:100,text:'BLASIDON OS // ONLINE'}
    ];
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let completed=false;
    const finish=()=>{
      if(completed)return; completed=true;
      if(progress)progress.style.width='100%';
      if(percent)percent.textContent='100%';
      if(log)log.textContent='BLASIDON OS // ONLINE';
      boot.classList.add('boot-complete');
      window.setTimeout(()=>{boot.classList.add('done');signin.hidden=false;signin.classList.add('signin-enter');},reduced?0:650);
    };
    if(reduced)finish();
    else stages.forEach((stage,index)=>window.setTimeout(()=>{
      if(completed)return;
      if(log)log.textContent=stage.text;
      if(progress)progress.style.width=stage.at+'%';
      if(percent)percent.textContent=String(stage.at).padStart(2,'0')+'%';
      if(index===stages.length-1)window.setTimeout(finish,700);
    },index*560));
    boot.addEventListener('pointerdown',finish,{once:true});
    document.addEventListener('keydown',e=>{if(!completed && e.key!=='Tab')finish();});
  }
  $('#signinEnter')?.addEventListener('click',enterDesktop);
  document.addEventListener('keydown',e=>{
    if(!signedIn && signin && !signin.hidden && !['Shift','Control','Alt','Meta','CapsLock','Tab'].includes(e.key)){
      e.preventDefault();enterDesktop();
    }
  });
  signin?.addEventListener('pointerdown',()=>{if(!signedIn)enterDesktop();});
  const terminalWindow=$('#terminalWindow');
  // Terminal-only frame geometry. Other desktop windows keep their existing behaviour.
  const terminalFrame=()=>{
    const topbar=document.querySelector('#osDesktop .desktop-topbar');
    const taskbar=document.querySelector('#osDesktop .desktop-taskbar');
    const desktop=document.querySelector('#osDesktop');
    const d=desktop?.getBoundingClientRect();
    const topbarBottom=topbar?.getBoundingClientRect().bottom ?? 34;
    const taskbarTop=taskbar?.getBoundingClientRect().top ?? window.innerHeight-46;
    const top=Math.max(0,Math.ceil(topbarBottom)+8);
    const bottom=Math.max(0,Math.ceil(window.innerHeight-taskbarTop)+8);
    const viewportHeight=window.visualViewport?.height ?? window.innerHeight;
    return {top,bottom,usableHeight:Math.max(120,viewportHeight-top-bottom),
      left:Math.max(0,d?.left ?? 0),right:Math.min(window.innerWidth,d?.right ?? window.innerWidth)};
  };
  const fitTerminalToDesktop=()=>{
    if(!terminalWindow || terminalWindow.hidden)return;
    const f=terminalFrame();
    terminalWindow.style.setProperty('--terminal-safe-top',f.top+'px');
    terminalWindow.style.setProperty('--terminal-safe-bottom',f.bottom+'px');
    terminalWindow.style.setProperty('--terminal-safe-left',f.left+'px');
    terminalWindow.style.setProperty('--terminal-safe-right',f.right+'px');
    if(!terminalWindow.classList.contains('window-maximised')){
      const r=terminalWindow.getBoundingClientRect();
      const maxHeight=f.usableHeight;
      if(r.height>maxHeight)terminalWindow.style.setProperty('--terminal-height',maxHeight+'px');
      else if(!terminalWindow.style.getPropertyValue('--terminal-height'))terminalWindow.style.setProperty('--terminal-height',Math.min(680,maxHeight)+'px');
      const currentTop=parseFloat(terminalWindow.style.getPropertyValue('--terminal-top'));
      const currentLeft=parseFloat(terminalWindow.style.getPropertyValue('--terminal-left'));
      if(Number.isFinite(currentTop))terminalWindow.style.setProperty('--terminal-top',Math.min(Math.max(f.top,currentTop),window.innerHeight-f.bottom-r.height)+'px');
      if(Number.isFinite(currentLeft))terminalWindow.style.setProperty('--terminal-left',Math.min(Math.max(f.left+8,currentLeft),f.right-r.width-8)+'px');
    }
  };
  const showTerminal=()=>{
    if(!terminalWindow)return;
    terminalWindow.hidden=false;
    terminalWindow.classList.remove('window-minimised','window-maximised');
    terminalWindow.style.removeProperty('--terminal-left');
    terminalWindow.style.removeProperty('--terminal-top');
    terminalWindow.style.removeProperty('--terminal-height');
    terminalWindow.classList.remove('window-open');
    void terminalWindow.offsetWidth;
    terminalWindow.classList.add('window-open');
    fitTerminalToDesktop();
    $('#taskbarTerminal')?.classList.add('active');
    window.setTimeout(()=>$('#terminalInput')?.focus(),180);
  };
  const windowMinimize=$('#windowMinimize'),windowMaximize=$('#windowMaximize'),windowClose=$('#windowClose');
  // Keep titlebar controls independent from the drag gesture, including in maximized mode.
  [windowMinimize,windowMaximize,windowClose].forEach(button=>{
    button?.addEventListener('pointerdown',event=>event.stopPropagation());
    button?.addEventListener('click',event=>event.stopPropagation());
  });
  windowMinimize?.addEventListener('click',()=>{
    terminalWindow.classList.add('window-minimised');
    $('#taskbarTerminal')?.classList.remove('active');
  });
  windowMaximize?.addEventListener('click',()=>{
    const maximised=terminalWindow.classList.toggle('window-maximised');
    fitTerminalToDesktop();
    windowMaximize.setAttribute('aria-label',maximised?'Restore window':'Maximize window');
  });
  windowClose?.addEventListener('click',()=>{
    // Exit ends the terminal session; unlike minimize, it intentionally discards session data.
    B.terminal?.resetSession();
    terminalWindow.classList.remove('window-minimised','window-maximised','window-open');
    terminalWindow.hidden=true;
    $('#taskbarTerminal')?.classList.remove('active');
  });
  $('#taskbarTerminal')?.addEventListener('click',()=>{
    if(terminalWindow.hidden || terminalWindow.classList.contains('window-minimised')) showTerminal();
    else { terminalWindow.classList.add('window-minimised'); $('#taskbarTerminal')?.classList.remove('active'); }
  });
  $('#desktopTerminal')?.addEventListener('click',showTerminal);
  B.os=B.os||{};
  B.os.minimizeTerminal=()=>{
    if(!terminalWindow||terminalWindow.hidden)return;
    terminalWindow.classList.add('window-minimised');
    $('#taskbarTerminal')?.classList.remove('active');
  };
  B.os.restoreTerminal=showTerminal;
  B.os.logout=()=>{
    if(terminalWindow){terminalWindow.hidden=true;terminalWindow.classList.remove('window-minimised','window-maximised','window-open');}
    $('#taskbarTerminal')?.classList.remove('active');
    desktop.hidden=true;
    signin.hidden=false;
    signin.classList.remove('signin-sliding-up');
    signin.classList.add('signin-enter');
    signedIn=false;
  };
  const aboutWindow=$('#aboutWindow');
  const showAbout=()=>{aboutWindow.hidden=false;$('#taskbarAbout')?.classList.add('active');};
  const hideAbout=()=>{aboutWindow.hidden=true;$('#taskbarAbout')?.classList.remove('active');};
  $('#taskbarAbout')?.addEventListener('click',()=>aboutWindow.hidden?showAbout():hideAbout());
  $('#desktopAbout')?.addEventListener('click',showAbout);
  $('#aboutClose')?.addEventListener('click',hideAbout);
  const runTerminalCommand=cmd=>{showTerminal();const input=$('#terminalInput');if(input){input.value=cmd;$('#terminalForm')?.requestSubmit();}};
  $('#desktopGames')?.addEventListener('click',()=>runTerminalCommand('games'));
  $('#settingsLaunchGames')?.addEventListener('click',()=>{ $('#settingsWindow').hidden=true;runTerminalCommand('games'); });
  const settings=$('#settingsWindow');
  const musicWindow=$('#musicWindow');
  $('#desktopSettings')?.addEventListener('click',()=>{settings.hidden=false;});
  $('#settingsClose')?.addEventListener('click',()=>{settings.hidden=true;});
  $('#taskbarStart')?.addEventListener('click',()=>{settings.hidden=!settings.hidden;});
  document.querySelectorAll('[data-settings-tab]').forEach(tab=>tab.addEventListener('click',()=>{
    document.querySelectorAll('[data-settings-tab]').forEach(t=>t.classList.toggle('active',t===tab));
    document.querySelectorAll('[data-settings-view]').forEach(view=>view.hidden=view.dataset.settingsView!==tab.dataset.settingsTab);
  }));

  // Compositor-driven dragging: pointer events are coalesced into animation frames.
  const appWindows=[
    {el:aboutWindow,handle:aboutWindow?.querySelector('.about-titlebar')},
    {el:settings,handle:settings?.querySelector('.settings-titlebar')},
    {el:musicWindow,handle:musicWindow?.querySelector('.music-titlebar')}
  ].filter(item=>item.el&&item.handle);
  let topWindowZ=30;
  const focusWindow=el=>{el.style.zIndex=String(++topWindowZ);};
  const TOP_SAFE=46, BOTTOM_SAFE=54, SIDE_SAFE=8;
  const clampWindow=el=>{
    if(!el || el.hidden || el.classList.contains('window-minimised') || el.classList.contains('window-maximised'))return;
    const r=el.getBoundingClientRect();
    const desktopRect=document.querySelector('#osDesktop')?.getBoundingClientRect();
    const viewTop=Math.max(TOP_SAFE,desktopRect?.top||0);
    const viewBottom=Math.min(window.innerHeight-BOTTOM_SAFE,desktopRect?.bottom||window.innerHeight);
    const maxH=Math.max(120,viewBottom-viewTop-12);
    if(r.height>maxH){el.style.maxHeight=maxH+'px';el.style.height=maxH+'px';}
    const w=Math.min(r.width,Math.max(160,window.innerWidth-SIDE_SAFE*2));
    const left=Math.min(window.innerWidth-SIDE_SAFE-w,Math.max(SIDE_SAFE,r.left));
    const actualH=Math.min(el.getBoundingClientRect().height,maxH);
    const top=Math.min(viewBottom-actualH,Math.max(viewTop,r.top));
    el.style.left=left+'px';el.style.top=top+'px';el.style.right='auto';el.style.bottom='auto';
    el.style.transform='none';el.style.margin='0';
  };
  // Dedicated terminal dragging: use CSS variables so no generic window rule can override it.
  const terminalTitlebar=terminalWindow?.querySelector('.terminal-titlebar');
  if(terminalWindow && terminalTitlebar){
    terminalTitlebar.style.touchAction='none';
    terminalTitlebar.style.cursor='grab';
    terminalTitlebar.addEventListener('pointerdown',event=>{
      if(event.button!==0 || event.target.closest('button') || terminalWindow.classList.contains('window-maximised'))return;
      const frame=terminalFrame();
      const rect=terminalWindow.getBoundingClientRect();
      const startX=event.clientX,startY=event.clientY;
      let left=rect.left,top=rect.top,dx=0,dy=0,raf=0;
      const move=e=>{
        const maxLeft=Math.max(frame.left+8,frame.right-rect.width-8);
        const maxTop=Math.max(frame.top,window.innerHeight-frame.bottom-rect.height);
        left=Math.min(maxLeft,Math.max(frame.left+8,rect.left+(e.clientX-startX)));
        top=Math.min(maxTop,Math.max(frame.top,rect.top+(e.clientY-startY)));
        dx=left;dy=top;
        if(!raf)raf=requestAnimationFrame(()=>{
          terminalWindow.style.setProperty('--terminal-left',dx+'px');
          terminalWindow.style.setProperty('--terminal-top',dy+'px');
          terminalWindow.style.setProperty('--terminal-dragged','1');raf=0;
        });
      };
      const stop=()=>{
        if(raf){cancelAnimationFrame(raf);raf=0;}
        terminalWindow.style.setProperty('--terminal-left',left+'px');
        terminalWindow.style.setProperty('--terminal-top',top+'px');
        terminalTitlebar.style.cursor='grab';
        terminalTitlebar.removeEventListener('pointermove',move);
        terminalTitlebar.removeEventListener('pointerup',stop);
        terminalTitlebar.removeEventListener('pointercancel',stop);
        terminalTitlebar.removeEventListener('lostpointercapture',stop);
      };
      terminalTitlebar.setPointerCapture(event.pointerId);
      terminalTitlebar.style.cursor='grabbing';
      terminalTitlebar.addEventListener('pointermove',move,{passive:true});
      terminalTitlebar.addEventListener('pointerup',stop,{once:true});
      terminalTitlebar.addEventListener('pointercancel',stop,{once:true});
      terminalTitlebar.addEventListener('lostpointercapture',stop,{once:true});
    });
  }
  appWindows.forEach(({el,handle})=>{
    el.style.willChange='transform';
    el.addEventListener('pointerdown',()=>focusWindow(el));
    handle.style.touchAction='none';
    handle.style.cursor='grab';
    handle.addEventListener('pointerdown',event=>{
      if(event.button!==0 || event.target.closest('button'))return;
      if(el.classList.contains('window-maximised'))return;
      clampWindow(el);
      const rect=el.getBoundingClientRect();
      const startX=event.clientX,startY=event.clientY;
      let dx=0,dy=0,frame=0;
      // Convert the current visual position into a stable layout origin once.
      el.style.left=rect.left+'px';el.style.top=rect.top+'px';
      el.style.right='auto';el.style.bottom='auto';el.style.transform='translate3d(0,0,0)';
      const move=e=>{
        const maxLeft=Math.max(SIDE_SAFE,window.innerWidth-SIDE_SAFE-rect.width);
        const maxTop=Math.max(TOP_SAFE,window.innerHeight-BOTTOM_SAFE-rect.height);
        const left=Math.min(maxLeft,Math.max(SIDE_SAFE,rect.left+(e.clientX-startX)));
        const top=Math.min(maxTop,Math.max(TOP_SAFE,rect.top+(e.clientY-startY)));
        dx=left-rect.left;dy=top-rect.top;
        if(!frame)frame=requestAnimationFrame(()=>{el.style.transform=`translate3d(${dx}px,${dy}px,0)`;frame=0;});
      };
      const stop=()=>{
        if(frame){cancelAnimationFrame(frame);frame=0;}
        // Commit the final position once, avoiding layout work during the drag.
        el.style.left=(rect.left+dx)+'px';el.style.top=(rect.top+dy)+'px';
        el.style.transform='none';
        handle.style.cursor='grab';
        handle.removeEventListener('pointermove',move);
        handle.removeEventListener('pointerup',stop);
        handle.removeEventListener('pointercancel',stop);
        handle.removeEventListener('lostpointercapture',stop);
      };
      handle.setPointerCapture(event.pointerId);
      handle.style.cursor='grabbing';
      handle.addEventListener('pointermove',move,{passive:true});
      handle.addEventListener('pointerup',stop);
      handle.addEventListener('pointercancel',stop);
      handle.addEventListener('lostpointercapture',stop);
    });
  });
  window.addEventListener('resize',()=>{appWindows.forEach(({el})=>clampWindow(el));fitTerminalToDesktop();});
  appWindows.forEach(({el})=>{if(!el.hidden)clampWindow(el);});
  fitTerminalToDesktop();

  // Battery Status API: reflect the visitor's actual device battery when supported.
  const batteryStatus=$('#batteryStatus'),batteryGlyph=$('#batteryGlyph'),batteryPercent=$('#batteryPercent');
  const renderBattery=battery=>{
    if(!batteryStatus)return;
    const percent=Math.round(battery.level*100);
    batteryPercent.textContent=percent+'%';
    batteryGlyph.textContent=battery.charging?'⚡':percent<=15?'▱':percent<=35?'▰':'▰';
    batteryStatus.title=(battery.charging?'Charging · ':'Battery · ')+percent+'%';
    batteryStatus.classList.toggle('battery-low',percent<=15&&!battery.charging);
    batteryStatus.classList.toggle('battery-charging',battery.charging);
  };
  if(navigator.getBattery){
    navigator.getBattery().then(battery=>{
      renderBattery(battery);
      battery.addEventListener('levelchange',()=>renderBattery(battery));
      battery.addEventListener('chargingchange',()=>renderBattery(battery));
    }).catch(()=>{if(batteryStatus)batteryStatus.hidden=true;});
  }else if(batteryStatus){batteryStatus.hidden=true;}

  // Use the visitor's own device locale and time zone; no fixed server location.
  const tickClock=()=>{
    const now=new Date();
    const value=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
    const date=now.toLocaleDateString([], {weekday:'short',day:'2-digit',month:'short',year:'numeric'});
    const taskTime=$('#taskbarClock');if(taskTime)taskTime.textContent=value;
    const taskDate=$('#taskbarDate');if(taskDate)taskDate.textContent=date;
    const lockTime=$('#lockClock');if(lockTime)lockTime.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',hour12:false});
    const lockDate=$('#lockDate');if(lockDate)lockDate.textContent=now.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'});
  };
  tickClock();window.setInterval(tickClock,15000);
  // Local music player: playback begins only after an explicit visitor action.
  const audio=$('#musicAudio');
  const tracks=[
    {title:'No Surprises',artist:'Radiohead',src:'assets/music/radiohead-no-surprises.mp3'},
    {title:'A Thousand Years',artist:'Christina Perri',src:'assets/music/christina-perri-a-thousand-years.mp3'}
  ];
  let trackIndex=0;
  const fmt=s=>{if(!Number.isFinite(s))return '0:00';const m=Math.floor(s/60),sec=Math.floor(s%60);return m+':'+String(sec).padStart(2,'0');};
  const renderTrack=()=>{
    const t=tracks[trackIndex];
    $('#musicTrackTitle').textContent=t.title;
    $('#musicTrackArtist').textContent=t.artist;
    audio.src=t.src;
    document.querySelectorAll('.music-track').forEach((el,i)=>el.classList.toggle('active',i===trackIndex));
    $('#musicPlay').textContent='▶';$('#musicPlay').setAttribute('aria-label','Play');
    $('#musicSeek').value=0;$('#musicCurrentTime').textContent='0:00';$('#musicDuration').textContent='0:00';
  };
  const showMusic=()=>{
    if(!musicWindow)return;
    musicWindow.hidden=false;
    musicWindow.classList.remove('music-open');
    void musicWindow.offsetWidth;
    musicWindow.classList.add('music-open');
    $('#taskbarMusic')?.classList.add('active');
  };
  const hideMusic=()=>{if(!musicWindow)return;musicWindow.hidden=true;musicWindow.classList.remove('music-open');$('#taskbarMusic')?.classList.remove('active');};
  $('#desktopMusic')?.addEventListener('click',showMusic);
  // Community links reuse the exact Discord invite and Steam profile already configured in commands.js.
  $('#desktopDiscord')?.addEventListener('click',()=>window.open('https://discord.gg/6aQRr8jx8C','_blank','noopener,noreferrer'));
  $('#desktopDiscordProfile')?.addEventListener('click',()=>window.open('https://discord.com/users/1121858423970078861','_blank','noopener,noreferrer'));
  $('#desktopSteam')?.addEventListener('click',()=>window.open('https://steamcommunity.com/profiles/76561199249888484/','_blank','noopener,noreferrer'));
  $('#taskbarMusic')?.addEventListener('click',()=>musicWindow.hidden?showMusic():hideMusic());
  $('#musicClose')?.addEventListener('click',hideMusic);
  $('#musicPlay')?.addEventListener('click',async()=>{
    if(audio.paused){try{await audio.play();$('#musicPlay').textContent='Ⅱ';$('#musicPlay').setAttribute('aria-label','Pause');}catch{toast('Audio could not be played in this browser.');}}
    else{audio.pause();$('#musicPlay').textContent='▶';$('#musicPlay').setAttribute('aria-label','Play');}
  });
  const changeTrack=next=>{trackIndex=(next+tracks.length)%tracks.length;renderTrack();audio.play().then(()=>{$('#musicPlay').textContent='Ⅱ';}).catch(()=>{});};
  $('#musicPrevious')?.addEventListener('click',()=>changeTrack(trackIndex-1));
  $('#musicNext')?.addEventListener('click',()=>changeTrack(trackIndex+1));
  document.querySelectorAll('.music-track').forEach(el=>el.addEventListener('click',()=>changeTrack(Number(el.dataset.track))));
  $('#musicVolume')?.addEventListener('input',e=>{audio.volume=Number(e.target.value);});
  $('#musicSeek')?.addEventListener('input',e=>{if(Number.isFinite(audio.duration))audio.currentTime=(Number(e.target.value)/1000)*audio.duration;});
  audio.volume=.8;
  audio.addEventListener('loadedmetadata',()=>$('#musicDuration').textContent=fmt(audio.duration));
  audio.addEventListener('timeupdate',()=>{
    $('#musicCurrentTime').textContent=fmt(audio.currentTime);
    if(Number.isFinite(audio.duration)&&audio.duration>0)$('#musicSeek').value=Math.round(audio.currentTime/audio.duration*1000);
  });
  audio.addEventListener('ended',()=>changeTrack(trackIndex+1));
  audio.addEventListener('pause',()=>{$('#musicPlay').textContent='▶';$('#musicPlay').setAttribute('aria-label','Play');});
  audio.addEventListener('play',()=>{$('#musicPlay').textContent='Ⅱ';$('#musicPlay').setAttribute('aria-label','Pause');});
  renderTrack();
  const footerYear=$('#footerYear'); if(footerYear)footerYear.textContent=new Date().getFullYear();
  const themes=['green','amber','ice'],labels={green:'GREEN',amber:'AMBER',ice:'ICE'};
  B.setTheme=theme=>{if(!themes.includes(theme))return;document.body.dataset.theme=theme;store.set('theme',theme);const toggle=$('#themeToggle');if(toggle)toggle.textContent='THEME: '+labels[theme];const select=$('#osThemeSelect');if(select)select.value=theme;};
  B.setTheme(store.get('theme','green'));
  const themeSelect=$('#osThemeSelect');
  if(themeSelect){themeSelect.value=store.get('theme','green');themeSelect.addEventListener('change',()=>B.setTheme(themeSelect.value));}

  $('#themeToggle')?.addEventListener('click',()=>{const current=document.body.dataset.theme;B.setTheme(themes[(themes.indexOf(current)+1)%themes.length]);toast('Theme: '+labels[document.body.dataset.theme]);});
  let sound=store.get('sound',false);
  const soundToggle=$('#osSoundToggle');
  if(soundToggle){
    soundToggle.textContent=sound?'ON':'OFF';soundToggle.setAttribute('aria-pressed',String(sound));
    soundToggle.addEventListener('click',()=>{
      sound=!sound;store.set('sound',sound);
      soundToggle.textContent=sound?'ON':'OFF';
      soundToggle.setAttribute('aria-pressed',String(sound));
    });
  }
  B.playTone=()=>{if(!sound)return;try{const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;const ctx=new Ctx(),osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=660;gain.gain.setValueAtTime(.025,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.07);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.07);osc.onended=()=>ctx.close();}catch{}};
  document.addEventListener('click',e=>{if(e.target.closest('button'))B.playTone();});
  $('#soundToggle')?.addEventListener('click',()=>{sound=!sound;const toggle=$('#soundToggle');toggle.textContent='SOUND: '+(sound?'ON':'OFF');toggle.setAttribute('aria-pressed',String(sound));toast('Sound '+(sound?'enabled':'disabled')+'.');});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#terminalInput')?.focus();}if(e.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();$('#terminalInput')?.focus();}});
  B.copy=async text=>{try{await navigator.clipboard.writeText(text);toast('Copied to clipboard.');}catch{toast('Clipboard access unavailable in this context.');}};
})();
