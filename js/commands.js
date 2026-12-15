(() => {
  const B=window.Bladison, {$,escapeHTML,formatDate,formatTime,toast}=B;
  const commandNames=['help','clear','sysinfo','version','user','files','open','create','delete','rename','mkdir','rmdir','cd','pwd','run','processes','kill','memory','storage','network','connect','shutdown','restart','logout','about','whoami','profile','loadout','favorites','character','philosophy','plan','date','time','neofetch','history','banner','echo','matrix','theme','exit','games','ownedgames','gameanalytics','gamecharts','topgames','mostplayed','leastplayed','highestachievement','mostachievements','lowcompletion','unplayed','ownedinfo','steam','achievements','randomgame','gameinfo','tictactoe','snake','guess','rps','reaction','hangman','leaderboard','discord','discordprofile','socials','contact','projects','skills','joke','quote','roll','flip','8ball','hack','ascii','riddle','answer','uptime'];
  const jokes=['Why do programmers prefer dark mode? Because light attracts bugs.','A SQL query walks into a bar and asks: can I join you?','There are 10 kinds of people: those who understand binary and those who do not.'];
  const quotes=['“The only way out is through.” — Robert Frost','“It always seems impossible until it is done.” — Nelson Mandela','“Stay hungry. Stay foolish.” — Steve Jobs'];
  const arts=['  /\\_/\\\\n ( o.o )\n  > ^ <','  .----.\n / .--. \\\\n| |    | |\n \\ `--` /\n  `----`',' [ SYSTEM ]\n  |  _  |\n  | |_| |\n  |_____|'];
  const riddles=[['I speak without a mouth and hear without ears. What am I?','echo'],['The more you take, the more you leave behind. What are they?','footsteps'],['What has keys but cannot open locks?','keyboard']];
  let riddle=null,gamePlayed=false;
  const fsKey='blasidon_virtual_fs_v2', cwdKey='blasidon_virtual_cwd_v2', dirsKey='blasidon_virtual_dirs_v2';
  const defaultFs={ 'readme.txt':'BLASIDON OS virtual file system. Use help to view shell commands.', 'about.txt':'BLASIDON OS is a personal browser desktop environment.', 'notes.txt':'' };
  let vfs=(()=>{try{return {...defaultFs,...JSON.parse(localStorage.getItem(fsKey)||'{}')};}catch{return {...defaultFs};}})();
  let cwd=(()=>{try{return localStorage.getItem(cwdKey)||'/home/noir';}catch{return '/home/noir';}})();
  const folders=new Set(['/','/home','/home/noir',...(()=>{try{return JSON.parse(localStorage.getItem(dirsKey)||'[]');}catch{return [];}})()]);
  const processes=[{id:1,name:'blasidon-desktop',status:'running',protected:true},{id:2,name:'terminal-shell',status:'running',protected:true}];
  let nextPid=3;
  const saveFs=()=>{try{localStorage.setItem(fsKey,JSON.stringify(vfs));localStorage.setItem(cwdKey,cwd);localStorage.setItem(dirsKey,JSON.stringify([...folders]));}catch{line('Storage is full or unavailable; changes may not persist.','error');}};
  const normPath=value=>{let raw=value.startsWith('/')?value:`${cwd==='/'?'':cwd}/${value}`;const out=[];for(const part of raw.split('/')){if(!part||part==='.')continue;if(part==='..')out.pop();else out.push(part);}return '/'+out.join('/');};
  const fileName=value=>normPath(value);
  const usage=(command)=>line(`Usage: ${command}`,'error');
  const trackProcess=name=>{if(!processes.some(p=>p.name===name&&p.status==='running'))processes.push({id:nextPid++,name,status:'running',protected:false});};
  const launchProgram=name=>{const aliases={terminal:'help',arcade:'games','tic-tac-toe':'tictactoe','number-guess':'guess'};const target=aliases[name]||name;if(B.commands.names.includes(target)){if(['games','snake','tictactoe','guess','rps','reaction','hangman'].includes(target)){const old=processes.find(p=>p.name===target&&p.status==='running');if(!old)processes.push({id:nextPid++,name:target,status:'running',protected:false});}line(`Starting ${target}...`,'success');run(target);}else line(`Program not found: ${name}. Try: games, snake, tictactoe, guess, rps, hangman, reaction.`,'error');};
  function line(text='',cls=''){B.terminal.write(text,cls);}
  function html(content){B.terminal.writeHTML(content);}
  function svgBars(title, rows, value, format, suffix=''){
    if(!rows.length)return `<section class="game-chart"><h5>${title}</h5><p class="muted">No records available.</p></section>`;
    const W=820,labelW=270,barW=410,rowH=31,top=18,H=top+rows.length*rowH+8;
    const max=Math.max(1,...rows.map(value)),ticks=4;
    const grid=Array.from({length:ticks+1},(_,i)=>{const x=labelW+(barW*i/ticks);return `<line x1="${x}" y1="8" x2="${x}" y2="${H-5}" stroke="#26362b" stroke-width="1" stroke-dasharray="2 5"/><text x="${x}" y="10" fill="#73877a" font-size="9" text-anchor="middle">${format(max*i/ticks)}${suffix}</text>`}).join('');
    const bars=rows.map((g,i)=>{const y=top+i*rowH+9,w=Math.max(2,barW*value(g)/max);return `<text x="0" y="${y+4}" fill="#c8d3ca" font-size="11">${i+1}. ${escapeHTML(g.name.length>34?g.name.slice(0,32)+'…':g.name)}</text><rect x="${labelW}" y="${y-8}" width="${barW}" height="10" fill="#142219"/><rect x="${labelW}" y="${y-8}" width="${w}" height="10" fill="#70d889"/><text x="${labelW+barW+12}" y="${y+1}" fill="#a5efb3" font-size="10">${escapeHTML(format(value(g)))}${suffix}</text>`}).join('');
    return `<section class="game-chart"><h5>${title}</h5><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}" preserveAspectRatio="xMinYMin meet">${grid}${bars}</svg></section>`;
  }
  function renderGameCharts(){
    const list=window.BladisonOwnedGames||[],tracked=list.filter(g=>Number.isFinite(g.minutesPlayed)),ach=list.filter(g=>g.achievements&&g.achievements.total>0);
    const top=[...tracked].sort((a,b)=>b.minutesPlayed-a.minutesPlayed).slice(0,8);
    const completion=[...ach].sort((a,b)=>b.achievements.unlocked/b.achievements.total-a.achievements.unlocked/a.achievements.total).slice(0,8);
    const buckets=[{name:'Under 1 hour',min:0,max:60},{name:'1–10 hours',min:60,max:600},{name:'10–50 hours',min:600,max:3000},{name:'50–100 hours',min:3000,max:6000},{name:'100+ hours',min:6000,max:Infinity}].map(b=>({...b,count:tracked.filter(g=>g.minutesPlayed>=b.min&&g.minutesPlayed<b.max).length}));
    const totalMins=tracked.reduce((n,g)=>n+g.minutesPlayed,0),unlocked=ach.reduce((n,g)=>n+g.achievements.unlocked,0),possible=ach.reduce((n,g)=>n+g.achievements.total,0);
    const bars=svgBars('MOST PLAYED // HOURS',top,g=>g.minutesPlayed/60,v=>v.toFixed(1),'h');
    const achievements=svgBars('ACHIEVEMENT COMPLETION // TOP RATIO',completion,g=>100*g.achievements.unlocked/g.achievements.total,v=>v.toFixed(0),'%');
    const distribution=svgBars('LIBRARY PLAYTIME DISTRIBUTION // TITLES',buckets,g=>g.count,v=>String(Math.round(v)),'');
    html(`<section class="terminal-card analytics-card game-visual-report"><h4>GAME LIBRARY // GRAPHICAL ANALYSIS</h4><div class="analytics-grid"><div><small>OWNED TITLES</small><strong>${list.length}</strong></div><div><small>TRACKED PLAYTIME</small><strong>${tracked.length}</strong></div><div><small>TOTAL PLAYTIME</small><strong>${B.ownedGames.formatTime(totalMins)}</strong></div><div><small>ACHIEVEMENTS</small><strong>${unlocked.toLocaleString()} / ${possible.toLocaleString()}</strong></div></div>${bars}${achievements}${distribution}</section>`);
  }
  function run(raw){
    const input=raw.trim();if(!input)return;const [cmd,...parts]=input.split(/\s+/),arg=parts.join(' '),c=cmd.toLowerCase();
    if(!['clear','history'].includes(c))B.terminal.commandHistory.push(input);
    B.terminal.saveHistory();
    const pick=a=>a[Math.floor(Math.random()*a.length)];
    switch(c){
      case 'help': {
        const entries = [
          ['help','Show all commands'],['clear','Clear the screen'],['sysinfo','Show OS information'],['version','Show OS version'],['user','Show current user'],['files','List files'],
          ['open <file>','Open a file'],['create <file>','Create a file'],['delete <file>','Delete a file'],['rename <old> <new>','Rename a file'],['mkdir <name>','Create a folder'],['rmdir <name>','Delete a folder'],
          ['cd <path>','Change directory'],['pwd','Show current location'],['run <program>','Run a program'],['processes','List running processes'],['kill <id>','Stop a process'],['memory','Show memory usage'],['storage','Show storage usage'],
          ['network','Show network information'],['connect <address>','Open an HTTP(S) address'],['shutdown','End the desktop session'],['restart','Reload BLASIDON OS'],['logout','Return to sign-in'],['exit','Exit the shell']
        ];
        const all=[...new Set([...commandNames,...entries.map(x=>x[0].split(' ')[0])])];
        const descriptions=new Map(entries.map(([name,description])=>[name.split(' ')[0],{syntax:name,description}]));
        html(`<div class="help-card"><h4>COMMAND REFERENCE // 2.0.0</h4><div class="help-reference-list">${all.map(name=>{const item=descriptions.get(name);return `<div class="help-reference-item"><code>${escapeHTML(item?.syntax||name)}</code><span>${escapeHTML(item?.description||'Run '+name+' command')}</span></div>`;}).join('')}</div><p class="muted help-tip">TAB completes commands · ↑ / ↓ browses history · Virtual files are stored in this browser.</p></div>`);
        break;
      }
      case 'clear':B.terminal.clear();break;
      case 'sysinfo':line(`BLASIDON OS 2.0.0\nRuntime: Browser JavaScript\nPlatform: ${navigator.platform||'Unknown'}\nViewport: ${innerWidth} × ${innerHeight}\nOnline: ${navigator.onLine?'yes':'no'}\nStorage: Browser-local virtual filesystem`);break;
      case 'version':line('BLASIDON OS 2.0.0 // BLD-200');break;
      case 'user':case 'whoami':line(window.BladisonProfileData?.identity?.name||'noir@blasidon');break;
      case 'files':{const prefix=cwd==='/'?'/':cwd+'/';const rows=Object.keys(vfs).filter(k=>k.startsWith(prefix)&&!k.slice(prefix.length).includes('/')).map(k=>`- ${k.slice(prefix.length)}`);const dirs=[...folders].filter(k=>k!==cwd&&k.startsWith(prefix)&&!k.slice(prefix.length).includes('/')).map(k=>`[DIR] ${k.slice(prefix.length)}`);line([...dirs,...rows].join('\n')||'Directory is empty.');break;}
      case 'pwd':line(cwd);break;
      case 'cd':{if(!arg){cwd='/home/noir';saveFs();line(cwd);break;}const dest=normPath(arg);if(folders.has(dest)){cwd=dest;saveFs();line(cwd);}else line(`Directory not found: ${arg}`,'error');break;}
      case 'open':{if(!arg)return usage('open <file>');const path=fileName(arg);if(Object.prototype.hasOwnProperty.call(vfs,path))line(vfs[path]||'(empty file)');else line(`File not found: ${arg}`,'error');break;}
      case 'create':{if(!arg)return usage('create <file>');const path=fileName(arg),parent=path.slice(0,path.lastIndexOf('/'))||'/';if(!folders.has(parent)){line(`Parent directory does not exist: ${parent}`,'error');break;}if(Object.prototype.hasOwnProperty.call(vfs,path)||folders.has(path)){line(`Already exists: ${arg}`,'error');break;}vfs[path]='';saveFs();line(`Created ${path}`,'success');break;}
      case 'delete':{if(!arg)return usage('delete <file>');const path=fileName(arg);if(!Object.prototype.hasOwnProperty.call(vfs,path)){line(`File not found: ${arg}`,'error');break;}delete vfs[path];saveFs();line(`Deleted ${path}`,'success');break;}
      case 'rename':{const [oldName,newName]=parts;if(!oldName||!newName)return usage('rename <old> <new>');const from=fileName(oldName),to=fileName(newName);if(!Object.prototype.hasOwnProperty.call(vfs,from)){line(`File not found: ${oldName}`,'error');break;}if(Object.prototype.hasOwnProperty.call(vfs,to)||folders.has(to)){line(`Destination already exists: ${newName}`,'error');break;}vfs[to]=vfs[from];delete vfs[from];saveFs();line(`Renamed ${from} → ${to}`,'success');break;}
      case 'mkdir':{if(!arg)return usage('mkdir <name>');const path=fileName(arg);if(folders.has(path)||Object.prototype.hasOwnProperty.call(vfs,path)){line(`Already exists: ${arg}`,'error');break;}const parent=path.slice(0,path.lastIndexOf('/'))||'/';if(!folders.has(parent)){line(`Parent directory does not exist: ${parent}`,'error');break;}folders.add(path);saveFs();line(`Created directory ${path}`,'success');break;}
      case 'rmdir':{if(!arg)return usage('rmdir <name>');const path=fileName(arg);if(!folders.has(path)||['/','/home','/home/noir'].includes(path)){line(`Directory cannot be removed: ${arg}`,'error');break;}if([...folders].some(x=>x!==path&&x.startsWith(path+'/'))||Object.keys(vfs).some(x=>x.startsWith(path+'/'))){line('Directory is not empty.','error');break;}folders.delete(path);if(cwd===path)cwd='/home/noir';saveFs();line(`Removed directory ${path}`,'success');break;}
      case 'run':if(!arg)return usage('run <program>');launchProgram(arg.toLowerCase());break;
      case 'processes':line(processes.map(p=>`${String(p.id).padEnd(4)} ${p.status.padEnd(9)} ${p.name}${p.protected?' [SYSTEM]':''}`).join('\n'));break;
      case 'kill':{const id=Number(arg),p=processes.find(x=>x.id===id);if(!Number.isInteger(id)||!p){line(`Process not found: ${arg||'(missing id)'}`,'error');break;}if(p.protected){line('Permission denied: protected system process.','error');break;}p.status='stopped';if(['snake','tictactoe','guess','rps','reaction','hangman'].includes(p.name))$('#closeGameModal')?.click();line(`Stopped process ${id} (${p.name}).`,'success');break;}
      case 'memory':{const m=performance.memory;line(m?`JS heap used: ${(m.usedJSHeapSize/1048576).toFixed(1)} MB\nJS heap limit: ${(m.jsHeapSizeLimit/1048576).toFixed(1)} MB`:'Detailed memory metrics are not exposed by this browser.');break;}
      case 'storage':{const bytes=new Blob([JSON.stringify(vfs)]).size;line(`Virtual files: ${Object.keys(vfs).length}\nVirtual file data: ${(bytes/1024).toFixed(2)} KB\nPersistence: ${(()=>{try{return localStorage.getItem(fsKey)!==null?'enabled':'browser-local';}catch{return 'unavailable';}})()}`);break;}
      case 'network':line(`Browser online: ${navigator.onLine?'yes':'no'}\nConnection type: ${navigator.connection?.effectiveType||'not exposed'}\nDownlink: ${navigator.connection?.downlink?`${navigator.connection.downlink} Mbps`:'not exposed'}`);break;
      case 'connect':{if(!arg)return usage('connect <address>');let url;try{url=new URL(/^https?:\/\//i.test(arg)?arg:`https://${arg}`);}catch{line('Invalid address. Use a valid domain or https:// URL.','error');break;}if(!['http:','https:'].includes(url.protocol)){line('Only HTTP and HTTPS addresses are supported.','error');break;}window.open(url.href,'_blank','noopener,noreferrer');line(`Opening ${url.href} in a new tab.`);break;}
      case 'shutdown':line('Ending the BLASIDON desktop session. A browser shell cannot power off the physical device.');B.os?.logout?.();break;
      case 'restart':line('Restarting BLASIDON OS...');window.setTimeout(()=>location.reload(),250);break;
      case 'logout':line('Returning to the BLASIDON sign-in screen...');B.os?.logout?.();break;
      case 'about': {
        const p=window.BladisonProfileData;
        if(!p){line('BLASIDON OS — a personal browser operating system.');break;}
        html(`<section class="terminal-card profile-command-card"><p class="profile-kicker">${escapeHTML(p.identity.kicker)}</p><h3>${escapeHTML(p.identity.name)}</h3><p class="profile-title">${escapeHTML(p.identity.title)} <span>/ ${escapeHTML(p.identity.titleNote)}</span></p><p>${escapeHTML(p.identity.subtitle)}</p><blockquote>${escapeHTML(p.about.quote)}</blockquote><p>${escapeHTML(p.about.description)}</p><p class="profile-status"><b>CURRENT STATUS</b><br>${escapeHTML(p.about.currentStatus)}</p></section>`);
        break;
      }
      case 'profile': {
        const p=window.BladisonProfileData;
        if(!p){line('Profile data unavailable.','error');break;}
        html(`<section class="terminal-card profile-command-card"><p class="profile-kicker">${escapeHTML(p.identity.kicker)}</p><h3>${escapeHTML(p.identity.name)}</h3><p class="profile-title">${escapeHTML(p.identity.title)} <span>/ ${escapeHTML(p.identity.titleNote)}</span></p><p>${escapeHTML(p.identity.subtitle)}</p><blockquote>${escapeHTML(p.about.quote)}</blockquote><p>${escapeHTML(p.about.description)}</p><p class="profile-status"><b>CURRENT STATUS</b><br>${escapeHTML(p.about.currentStatus)}</p></section>`);
        break;
      }
      case 'loadout': {
        const items=window.BladisonProfileData?.loadout||[];
        line(items.map((x,i)=>`${String(i+1).padStart(2,'0')} / ${x.category.toUpperCase()}\n${x.item}\n${x.detail}`).join('\n\n')||'No loadout data.');
        break;
      }
      case 'favorites': {
        const items=window.BladisonProfileData?.favouriteGames||[];
        line('TOP 5 / PLAYER’S PICKS\nFAVOURITE GAMES\n'+items.map(x=>`${x.rank} / ${x.category}\n${x.name}`).join('\n\n'));
        break;
      }
      case 'character': {
        const x=window.BladisonProfileData?.character;
        line(x?`${x.heading}\n${x.motto}\n${x.title}\n“${x.quote}”`:'No character data.');
        break;
      }
      case 'philosophy': {
        const x=window.BladisonProfileData?.philosophy;
        line(x?`“${x.quote}”\n— ${x.attribution}`:'No philosophy data.');
        break;
      }
      case 'plan': {
        const x=window.BladisonProfileData?.plan;
        line(x?`${x.destination}\n${x.heading}\n${x.answer}\n${x.signoff}`:'No plan data.');
        break;
      }
      case 'date':line(formatDate(new Date()));break;
      case 'time':line(formatTime(new Date()));break;
      case 'neofetch':html(`<div class="terminal-card"><h4>BLASIDON OS // WEB SESSION</h4><pre>       .----.       Host: BLASIDON OS\n      / .--. \\      Platform: Browser\n     | |    | |     Runtime: Vanilla JS\n      \\ '--' /      Theme: ${escapeHTML(document.body.dataset.theme||'green')}\n       '----'       Storage: LocalStorage\n\n                     Shell: blasidon-shell\n                     Status: ONLINE</pre></div>`);break;
      case 'history':line(B.terminal.commandHistory.map((x,i)=>`${String(i+1).padStart(3,' ')}  ${x}`).join('\n')||'No command history.');break;
      case 'banner': {
        html(`<pre class="ascii-art banner-art"> ____  _        _    ____  ___ ____   ___  _   _  _   _  ____  ____  
| __ )| |      / \\  |  _ \\|_ _/ ___| / _ \\| \\ | || \\ | |/ ___|
|  _ \\| |     / _ \\ | | | || |\\___ \\| | | |  \\| ||  \\| |\\___ \\
| |_) | |___ / ___ \\| |_| || | ___) | |_| | |\\  | | |\\  | |___) |
|____/|_____/_/   \\_\\____/|___|____/ \\___/|_| \\_| |_| \\_|____/</pre>`);
        break;
      }
      case 'echo':line(arg);break;
      case 'matrix':B.terminal.matrix();break;
      case 'theme':{const themes=['green','amber','ice'];const current=document.body.dataset.theme||'green';const next=arg&&themes.includes(arg)?arg:themes[(themes.indexOf(current)+1)%themes.length];B.setTheme(next);line('Theme set to '+next+'.','success');break;}
      case 'exit':line('Exiting the terminal session.');$('#windowClose')?.click();break;
      case 'games':trackProcess('arcade');B.os?.minimizeTerminal?.();B.games.showArcade();break;
      case 'ownedgames': {
        const list=window.BladisonOwnedGames||[];
        const q=arg.toLowerCase();
        const matches=list.filter(g=>!q||g.name.toLowerCase().includes(q));
        html(`<div class="terminal-card library-card"><h4>OWNED GAME LIBRARY // ${matches.length} TITLES</h4><p class="muted">${q?'Search: '+escapeHTML(arg):'All owned titles.'}</p><div class="library-list">${matches.map(g=>`<div class="library-row"><span>${escapeHTML(g.name)}</span><small>${g.minutesPlayed==null?'PLAYTIME N/A':escapeHTML(B.ownedGames.formatTime(g.minutesPlayed))}</small></div>`).join('')||'<p>No matching games.</p>'}</div></div>`);
        break;
      }
      case 'gameanalytics':case 'gamecharts': {
        renderGameCharts();
        break;
      }
      case 'topgames':case 'mostplayed': {
        const list=(window.BladisonOwnedGames||[]).filter(g=>g.minutesPlayed!=null).sort((a,b)=>b.minutesPlayed-a.minutesPlayed).slice(0,10);
        html(B.ownedGames.renderRanked('MOST PLAYED GAMES',list,g=>B.ownedGames.formatTime(g.minutesPlayed)));break;
      }
      case 'leastplayed': {
        const list=(window.BladisonOwnedGames||[]).filter(g=>g.minutesPlayed!=null).sort((a,b)=>a.minutesPlayed-b.minutesPlayed).slice(0,10);
        html(B.ownedGames.renderRanked('LEAST PLAYED // TRACKED',list,g=>B.ownedGames.formatTime(g.minutesPlayed)));break;
      }
      case 'highestachievement': {
        const list=(window.BladisonOwnedGames||[]).filter(g=>g.achievements).sort((a,b)=>b.achievements.unlocked/b.achievements.total-a.achievements.unlocked/a.achievements.total).slice(0,10);
        html(B.ownedGames.renderRanked('HIGHEST ACHIEVEMENT COMPLETION',list,g=>`${Math.round(g.achievements.unlocked/g.achievements.total*100)}% (${g.achievements.unlocked}/${g.achievements.total})`));break;
      }
      case 'mostachievements': {
        const list=(window.BladisonOwnedGames||[]).filter(g=>g.achievements).sort((a,b)=>b.achievements.unlocked-a.achievements.unlocked).slice(0,10);
        html(B.ownedGames.renderRanked('MOST ACHIEVEMENTS UNLOCKED',list,g=>`${g.achievements.unlocked}/${g.achievements.total}`));break;
      }
      case 'lowcompletion': {
        const list=(window.BladisonOwnedGames||[]).filter(g=>g.achievements&&g.achievements.unlocked/g.achievements.total<=.10).sort((a,b)=>a.achievements.unlocked/a.achievements.total-b.achievements.unlocked/b.achievements.total);
        html(B.ownedGames.renderRanked('10% COMPLETION OR LOWER',list,g=>`${(g.achievements.unlocked/g.achievements.total*100).toFixed(1)}% (${g.achievements.unlocked}/${g.achievements.total})`));break;
      }
      case 'unplayed': {
        const list=(window.BladisonOwnedGames||[]).filter(g=>g.minutesPlayed===0);
        const unknown=(window.BladisonOwnedGames||[]).filter(g=>g.minutesPlayed==null);
        html(`<div class="terminal-card analytics-card"><h4>UNTOUCHED / NO PLAYTIME RECORD</h4><p><b>Confirmed 0-minute games:</b> ${list.length}</p>${list.length?list.map(g=>escapeHTML(g.name)).join('<br>'):'No games are explicitly recorded with 0 minutes.'}</div>`);break;
      }
      case 'ownedinfo': {
        const q=arg.toLowerCase(),g=(window.BladisonOwnedGames||[]).find(x=>x.name.toLowerCase()===q)||(window.BladisonOwnedGames||[]).find(x=>x.name.toLowerCase().includes(q));
        if(!arg)line('Usage: ownedinfo [game name]');
        else if(!g)line('No owned game matched: '+arg,'error');
        else html(`<div class="terminal-card analytics-card"><h4>${escapeHTML(g.name)}</h4><p><b>PLAYTIME:</b> ${g.minutesPlayed==null?'—':B.ownedGames.formatTime(g.minutesPlayed)}</p><p><b>LAST PLAYED:</b> ${escapeHTML(g.lastPlayed||'—')}</p><p><b>ACHIEVEMENTS:</b> ${g.achievements?`${g.achievements.unlocked}/${g.achievements.total} (${Math.round(g.achievements.unlocked/g.achievements.total*100)}%)`:'—'}</p></div>`);
        break;
      }
      case 'steam':window.open('https://steamcommunity.com/profiles/76561199249888484/','_blank','noopener,noreferrer');line('Opening Steam profile in a new tab.');break;
      case 'achievements': { const a=(window.BladisonOwnedGames||[]).filter(g=>g.achievements); const n=a.reduce((v,g)=>v+g.achievements.unlocked,0),t=a.reduce((v,g)=>v+g.achievements.total,0); line(`Tracked achievements: ${n.toLocaleString()} / ${t.toLocaleString()}\nGames with achievement data: ${a.length}\nUse highestachievement, mostachievements, or lowcompletion for breakdowns.`); break; }
      case 'randomgame':line('Random pick: '+B.games.randomGame());break;
      case 'gameinfo':line(arg?B.games.gameInfo(arg):'Usage: gameinfo [game name]');break;
      case 'tictactoe':trackProcess('tictactoe');gamePlayed=true;B.games.startTicTacToe();break;
      case 'snake':trackProcess('snake');gamePlayed=true;B.games.startSnake();break;
      case 'guess':trackProcess('guess');gamePlayed=true;B.games.startGuess();break;
      case 'rps':trackProcess('rps');gamePlayed=true;B.games.startRPS();break;
      case 'reaction':trackProcess('reaction');gamePlayed=true;B.games.startReaction();break;
      case 'hangman':trackProcess('hangman');gamePlayed=true;B.games.startHangman();break;
      case 'leaderboard':{const scores=B.store.get('scores',{});line(Object.keys(scores).length?Object.entries(scores).map(([k,v])=>`${k.padEnd(14)} ${v}`).join('\n'):'No local scores yet. Play a game to create a record.');break;}
      case 'discord':window.open('https://discord.gg/6aQRr8jx8C','_blank','noopener,noreferrer');line('Opening the Discord server invite in a new tab.');break;
      case 'discordprofile':window.open('https://discord.com/users/1121858423970078861','_blank','noopener,noreferrer');line('Opening your Discord profile in a new tab.');break;
      case 'socials':html('<div class="terminal-card"><h4>SOCIAL CHANNELS</h4><p>Discord Server: <a href="https://discord.gg/6aQRr8jx8C" target="_blank" rel="noopener noreferrer">JOIN SERVER ↗</a> <button class="inline-action" data-copy="https://discord.gg/6aQRr8jx8C">COPY INVITE</button></p><p>Discord Profile: <a href="https://discord.com/users/1121858423970078861" target="_blank" rel="noopener noreferrer">OPEN PROFILE ↗</a> <button class="inline-action" data-copy="https://discord.com/users/1121858423970078861">COPY PROFILE LINK</button></p><p>Steam: <a href="https://steamcommunity.com/profiles/76561199249888484/" target="_blank" rel="noopener noreferrer">OPEN PROFILE ↗</a> <button class="inline-action" data-copy="https://steamcommunity.com/profiles/76561199249888484/">COPY LINK</button></p></div>');break;
      case 'contact':html('<div class="terminal-card"><h4>CONTACT</h4><p>Discord Server: <a href="https://discord.gg/6aQRr8jx8C" target="_blank" rel="noopener noreferrer">JOIN SERVER ↗</a></p><button class="inline-action" data-copy="https://discord.gg/6aQRr8jx8C">COPY INVITE</button><p>Discord Profile: <a href="https://discord.com/users/1121858423970078861" target="_blank" rel="noopener noreferrer">OPEN PROFILE ↗</a></p><button class="inline-action" data-copy="https://discord.com/users/1121858423970078861">COPY PROFILE LINK</button></div>');break;
      case 'projects':line('Projects: BLASIDON OS — personal browser operating system. More commands can be added in js/commands.js.');break;
      case 'skills':line('Interests: gaming, strategy, technology, experimentation.');break;
      case 'joke':line(pick(jokes));break;
      case 'quote':line(pick(quotes));break;
      case 'roll':{const sides=Math.max(2,Math.min(10000,Number(arg)||6));line(`D${sides}: ${Math.floor(Math.random()*sides)+1}`);break;}
      case 'flip':line(Math.random()<.5?'HEADS':'TAILS');break;
      case '8ball':line(arg?pick(['It is certain.','Without a doubt.','Ask again later.','Outlook unclear.','My sources say no.','Very likely.']):'Usage: 8ball [question]');break;
      case 'hack':B.terminal.hack();break;
      case 'ascii':html(`<pre class="ascii-art">${escapeHTML(pick(arts))}</pre>`);break;
      case 'riddle':riddle=pick(riddles);line(riddle[0]+' Type: answer [your answer]');break;
      case 'answer':if(!riddle)line('Start with riddle first.');else{line(arg.toLowerCase()===riddle[1]?'Correct.':'Not quite. Answer: '+riddle[1],arg.toLowerCase()===riddle[1]?'success':'');riddle=null;}break;
      case 'uptime':{const s=Math.floor((Date.now()-B.startedAt)/1000);line(`${Math.floor(s/3600)}h ${Math.floor(s%3600/60)}m ${s%60}s`);break;}
      default:line(`Command not found: ${c}. Type "help" for available commands.`,'error');
    }
    if(B.terminal.commandHistory.length>0){const unlocked=$('#terminalAchievement');if(unlocked){unlocked.textContent='UNLOCKED';unlocked.classList.add('unlocked');}}
  }
  B.commands={run,names:commandNames};
})();