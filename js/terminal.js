(() => {
  const B=window.Bladison, {$,escapeHTML,store,toast}=B;
  const output=$('#terminalOutput'),input=$('#terminalInput'),form=$('#terminalForm');
  const history=store.get('history',[]);let pointer=history.length,tabMatches=[],tabIndex=0;
  function write(text='',cls=''){const el=document.createElement('div');el.className='output-line '+cls;el.textContent=String(text);output.appendChild(el);output.scrollTop=output.scrollHeight;}
  function writeHTML(markup){const el=document.createElement('div');el.className='output-line';el.innerHTML=markup;output.appendChild(el);output.scrollTop=output.scrollHeight;}
  function commandHistorySave(){store.set('history',history.slice(-80));}
  function clear(){output.innerHTML='';}
  function submit(value){const raw=value??input.value; if(!raw.trim())return;write(raw,'command-line');B.commands.run(raw);input.value='';pointer=history.length;tabMatches=[];}
  function matrix(){const glyphs='01';const lines=Array.from({length:12},()=>Array.from({length:52},()=>Math.random()>.58?glyphs[Math.floor(Math.random()*glyphs.length)]:' ').join(''));write(lines.join('\n'),'success');}
  function hack(){const steps=['[CONNECT] Establishing secure channel...','[SCAN] Enumerating fictional nodes...','[AUTH] Testing simulated credentials...','[DONE] Simulation complete. No systems were accessed.'];let i=0;const tick=()=>{if(i<steps.length){write(steps[i++],i===4?'success':'');setTimeout(tick,420);}};tick();}
  function saveHistory(){store.set('history',history.slice(-80));}
  function resetSession(){
    clear();
    write('BLASIDON OS [Version 2.0.0]','welcome-line');
    write('Interactive browser shell initialised.','muted');
    write('Type help to view commands. Use ↑ / ↓ for history and TAB to autocomplete.','muted');
    input.value='';
    history.length=0;
    pointer=0;
    tabMatches=[];
    tabIndex=0;
    store.set('history',[]);
    try{localStorage.removeItem('blasidons_terminal_history');}catch{}
  }
  form.addEventListener('submit',e=>{e.preventDefault();const v=input.value.trim();if(!v)return;submit(v);});
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowUp'){e.preventDefault();if(!history.length)return;pointer=Math.max(0,pointer-1);input.value=history[pointer]||'';}
    else if(e.key==='ArrowDown'){e.preventDefault();pointer=Math.min(history.length,pointer+1);input.value=history[pointer]||'';}
    else if(e.key==='Tab'){e.preventDefault();const prefix=input.value.toLowerCase();if(!tabMatches.length)tabMatches=B.commands.names.filter(x=>x.startsWith(prefix));if(tabMatches.length){input.value=tabMatches[tabIndex%tabMatches.length];tabIndex++;}}
    else if(e.key==='Escape'){input.value='';}
  });
  $('#clearTerminal').addEventListener('click',clear);
  output.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(b)B.copy(b.dataset.copy);});
  document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.command;form.requestSubmit();}));
  B.terminal={write,writeHTML,clear,resetSession,commandHistory:history,saveHistory,matrix,hack};
  B.terminalInput=input;
  input.addEventListener('focus',()=>{if(!document.querySelector('.terminal-input-row .autocomplete')){const box=document.createElement('div');box.className='autocomplete';box.id='autocomplete';input.parentElement.appendChild(box);}});
})();