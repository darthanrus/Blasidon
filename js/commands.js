(() => {
  const B=window.Bladison, {$,escapeHTML,formatDate,formatTime,toast}=B;
  const commandNames=['help','clear','about','whoami','profile','loadout','favorites','character','philosophy','plan','date','time','neofetch','history','banner','echo','matrix','theme','exit','games','ownedgames','gameanalytics','gamecharts','topgames','mostplayed','leastplayed','highestachievement','mostachievements','lowcompletion','unplayed','ownedinfo','steam','achievements','randomgame','gameinfo','tictactoe','snake','guess','rps','reaction','hangman','leaderboard','discord','socials','contact','projects','skills','joke','quote','roll','flip','8ball','hack','ascii','riddle','answer','uptime'];
  const jokes=['Why do programmers prefer dark mode? Because light attracts bugs.','A SQL query walks into a bar and asks: can I join you?','There are 10 kinds of people: those who understand binary and those who do not.'];
  const quotes=['“The only way out is through.” — Robert Frost','“It always seems impossible until it is done.” — Nelson Mandela','“Stay hungry. Stay foolish.” — Steve Jobs'];
  const arts=['  /\\_/\\\\n ( o.o )\n  > ^ <','  .----.\n / .--. \\\\n| |    | |\n \\ `--` /\n  `----`',' [ SYSTEM ]\n  |  _  |\n  | |_| |\n  |_____|'];
  const riddles=[['I speak without a mouth and hear without ears. What am I?','echo'],['The more you take, the more you leave behind. What are they?','footsteps'],['What has keys but cannot open locks?','keyboard']];
  let riddle=null,gamePlayed=false;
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
        const groups = [
          ['BASICS', ['help','clear','about','whoami','profile','loadout','favorites','character','philosophy','plan','date','time','history','echo','theme','exit']],
          ['SYSTEM', ['neofetch','banner','matrix','hack','ascii','uptime']],
          ['ARCADE', ['games','randomgame','gameinfo','tictactoe','snake','guess','rps','reaction','hangman','leaderboard']],
          ['OWNED LIBRARY', ['ownedgames','gameanalytics','gamecharts','topgames','mostplayed','leastplayed','highestachievement','mostachievements','lowcompletion','unplayed','ownedinfo','achievements']],
          ['SOCIAL & PROJECTS', ['steam','discord','discordprofile','socials','contact','projects','skills']],
          ['EXTRAS', ['joke','quote','roll','flip','8ball','riddle','answer']]
        ];
        html(`<div class="terminal-card help-card"><h4>AVAILABLE COMMANDS</h4><div class="command-groups">${groups.map(([title,items]) => `<section class="command-group"><h5>${title}</h5><div class="command-list">${items.map(name => `<code>${name}</code>`).join('')}</div></section>`).join('')}</div><p class="muted help-tip">Tip: use TAB to autocomplete and ↑ / ↓ to browse history.</p></div>`);
        break;
      }
      case 'clear':B.terminal.clear();break;
      case 'about': {
        const p=window.BladisonProfileData;
        if(!p){line('BLASIDONS TERMINAL — a browser-based command line and arcade.');break;}
        html(`<section class="terminal-card profile-command-card"><p class="profile-kicker">${escapeHTML(p.identity.kicker)}</p><h3>${escapeHTML(p.identity.name)}</h3><p class="profile-title">${escapeHTML(p.identity.title)} <span>/ ${escapeHTML(p.identity.titleNote)}</span></p><p>${escapeHTML(p.identity.subtitle)}</p><blockquote>${escapeHTML(p.about.quote)}</blockquote><p>${escapeHTML(p.about.description)}</p><p class="profile-status"><b>CURRENT STATUS</b><br>${escapeHTML(p.about.currentStatus)}</p></section>`);
        break;
      }
      case 'whoami':line(window.BladisonProfileData?.identity?.name||'guest@blasidons — local browser session.');break;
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
      case 'neofetch':html(`<div class="terminal-card"><h4>BLASIDONS TERMINAL // WEB SESSION</h4><pre>       .----.       Host: BLASIDONS TERMINAL\n      / .--. \\      Platform: Browser\n     | |    | |     Runtime: Vanilla JS\n      \\ '--' /      Theme: ${escapeHTML(document.body.dataset.theme||'green')}\n       '----'       Storage: LocalStorage\n\n                     Shell: blasidons-cli\n                     Status: ONLINE</pre></div>`);break;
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
      case 'exit':line('Session remains active. Close this tab to disconnect.');break;
      case 'games':B.games.showArcade();break;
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
      case 'tictactoe':gamePlayed=true;B.games.startTicTacToe();break;
      case 'snake':gamePlayed=true;B.games.startSnake();break;
      case 'guess':gamePlayed=true;B.games.startGuess();break;
      case 'rps':gamePlayed=true;B.games.startRPS();break;
      case 'reaction':gamePlayed=true;B.games.startReaction();break;
      case 'hangman':gamePlayed=true;B.games.startHangman();break;
      case 'leaderboard':{const scores=B.store.get('scores',{});line(Object.keys(scores).length?Object.entries(scores).map(([k,v])=>`${k.padEnd(14)} ${v}`).join('\n'):'No local scores yet. Play a game to create a record.');break;}
      case 'discord':window.open('https://discord.gg/6aQRr8jx8C','_blank','noopener,noreferrer');line('Opening the Discord server invite in a new tab.');break;
      case 'discordprofile':window.open('https://discord.com/users/1121858423970078861','_blank','noopener,noreferrer');line('Opening your Discord profile in a new tab.');break;
      case 'socials':html('<div class="terminal-card"><h4>SOCIAL CHANNELS</h4><p>Discord Server: <a href="https://discord.gg/6aQRr8jx8C" target="_blank" rel="noopener noreferrer">JOIN SERVER ↗</a> <button class="inline-action" data-copy="https://discord.gg/6aQRr8jx8C">COPY INVITE</button></p><p>Discord Profile: <a href="https://discord.com/users/1121858423970078861" target="_blank" rel="noopener noreferrer">OPEN PROFILE ↗</a> <button class="inline-action" data-copy="https://discord.com/users/1121858423970078861">COPY PROFILE LINK</button></p><p>Steam: <a href="https://steamcommunity.com/profiles/76561199249888484/" target="_blank" rel="noopener noreferrer">OPEN PROFILE ↗</a> <button class="inline-action" data-copy="https://steamcommunity.com/profiles/76561199249888484/">COPY LINK</button></p></div>');break;
      case 'contact':html('<div class="terminal-card"><h4>CONTACT</h4><p>Discord Server: <a href="https://discord.gg/6aQRr8jx8C" target="_blank" rel="noopener noreferrer">JOIN SERVER ↗</a></p><button class="inline-action" data-copy="https://discord.gg/6aQRr8jx8C">COPY INVITE</button><p>Discord Profile: <a href="https://discord.com/users/1121858423970078861" target="_blank" rel="noopener noreferrer">OPEN PROFILE ↗</a></p><button class="inline-action" data-copy="https://discord.com/users/1121858423970078861">COPY PROFILE LINK</button></div>');break;
      case 'projects':line('Projects: BLASIDONS TERMINAL — browser-based command line and arcade. More commands can be added in js/commands.js.');break;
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