(() => {
  const B=window.Bladison, {$,$$,escapeHTML,store,toast}=B;
  const library=[
    {name:'Elden Ring',category:'action',icon:'◇',desc:'Explore a vast dark-fantasy world and challenge its formidable foes.',favourite:true},
    {name:'Warhammer 40,000: Darktide',category:'action',icon:'⚔',desc:'Co-operative combat in the grim darkness of the far future.',favourite:true},
    {name:'Baldur’s Gate 3',category:'strategy',icon:'✦',desc:'A party-based role-playing adventure shaped by your choices.',favourite:true},
    {name:'Cyberpunk 2077',category:'action',icon:'⌁',desc:'A neon-soaked open-world RPG set in Night City.',favourite:false},
    {name:'RimWorld',category:'strategy',icon:'▦',desc:'Build and manage a colony on the edge of known space.',favourite:false},
    {name:'Deep Rock Galactic',category:'action',icon:'⛏',desc:'Co-operative mining, exploration, and alien bug extermination.',favourite:false}
  ];
  let filter='all', search='';
  const favs=()=>store.get('favourites',library.filter(g=>g.favourite).map(g=>g.name));
  function renderLibrary(){
    const grid=$('#gameGrid'); if(!grid)return;
    const fav=favs();
    const list=library.filter(g=>(filter==='all'||(filter==='favourites'?fav.includes(g.name):g.category===filter))&&g.name.toLowerCase().includes(search));
    grid.innerHTML=list.length?list.map(g=>`<article class="game-card"><div class="game-art" aria-hidden="true">${g.icon}</div><div class="game-card-content"><h3>${escapeHTML(g.name)}</h3><p>${escapeHTML(g.desc)}</p><div class="game-card-foot"><span class="game-category">${g.category.toUpperCase()}</span><div class="game-card-actions"><button data-fav="${escapeHTML(g.name)}" class="${fav.includes(g.name)?'fav':''}" aria-label="Toggle favourite for ${escapeHTML(g.name)}">${fav.includes(g.name)?'★':'☆'}</button><button data-info="${escapeHTML(g.name)}">INFO</button></div></div></div></article>`).join(''):'<p class="muted">No titles match this filter.</p>';
    $('#gameCount').textContent=String(library.length).padStart(2,'0'); $('#favouriteCount').textContent=String(fav.length).padStart(2,'0');
    $('#recordCount').textContent=String(Object.keys(store.get('scores',{})).length).padStart(2,'0');
  }
  function record(game,score){const scores=store.get('scores',{});scores[game]=Math.max(Number(scores[game]||0),Number(score||0));store.set('scores',scores);renderLibrary();}
  function showModal(title,html){$('#gameModalTitle').textContent=title.toUpperCase();$('#gameModalBody').innerHTML=html;$('#gameModal').classList.add('open');$('#gameModal').setAttribute('aria-hidden','false');$('#closeGameModal').focus();}
  function closeModal(){$('#gameModal').classList.remove('open');$('#gameModal').setAttribute('aria-hidden','true');if(B.terminalInput)B.terminalInput.focus();}
  function startSnake(){
    let snake=[{x:7,y:8},{x:6,y:8},{x:5,y:8}],dir={x:1,y:0},next={...dir},food={x:11,y:8},score=0,alive=true,timer;
    const html=`<div class="game-ui"><div class="game-score">SCORE <span id="snakeScore">0</span></div><p>Arrow keys or WASD to move. Avoid walls and your own tail.</p><div id="snakeBoard" class="snake-board" role="img" aria-label="Snake game board"></div><p id="snakeStatus" class="game-status">Press an arrow key to begin.</p><button id="snakeRestart">RESTART</button></div>`;
    showModal('Snake',html);
    const board=$('#snakeBoard');
    function draw(){const body=new Set(snake.map(p=>p.x+','+p.y));let out='';for(let y=0;y<16;y++)for(let x=0;x<16;x++){const k=x+','+y;out+=`<i class="snake-cell ${body.has(k)?'snake':''} ${food.x===x&&food.y===y?'food':''}"></i>`;}board.innerHTML=out;$('#snakeScore').textContent=score;}
    function step(){if(!alive)return;dir=next;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.x>=16||head.y<0||head.y>=16||snake.some(p=>p.x===head.x&&p.y===head.y)){alive=false;clearInterval(timer);$('#snakeStatus').textContent='GAME OVER — score '+score;record('snake',score);return;}snake.unshift(head);if(head.x===food.x&&head.y===food.y){score+=10;do{food={x:Math.floor(Math.random()*16),y:Math.floor(Math.random()*16)}}while(snake.some(p=>p.x===food.x&&p.y===food.y));}else snake.pop();draw();}
    function key(e){const map={ArrowUp:{x:0,y:-1},w:{x:0,y:-1},ArrowDown:{x:0,y:1},s:{x:0,y:1},ArrowLeft:{x:-1,y:0},a:{x:-1,y:0},ArrowRight:{x:1,y:0},d:{x:1,y:0}};const n=map[e.key];if(n){e.preventDefault();if(n.x!==-dir.x||n.y!==-dir.y)next=n;if(!timer&&alive){timer=setInterval(step,125);$('#snakeStatus').textContent='RUNNING';}}}
    window.addEventListener('keydown',key);$('#snakeRestart').onclick=()=>{clearInterval(timer);window.removeEventListener('keydown',key);startSnake();};$('#closeGameModal').onclick=()=>{clearInterval(timer);window.removeEventListener('keydown',key);closeModal();};draw();
  }
  function startTicTacToe(){
    let board=Array(9).fill(''),over=false,score=0;
    showModal('Tic-Tac-Toe',`<div class="game-ui"><p>You are X. The computer is O.</p><div class="ttt-board" id="tttBoard">${board.map((_,i)=>`<button class="ttt-cell" data-cell="${i}" aria-label="Cell ${i+1}"></button>`).join('')}</div><p id="tttStatus" class="game-status">Your move.</p><button id="tttRestart">NEW ROUND</button></div>`);
    const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    function winner(){for(const line of wins){const [a,b,c]=line;if(board[a]&&board[a]===board[b]&&board[b]===board[c])return board[a];}return board.every(Boolean)?'draw':null;}
    function render(){board.forEach((v,i)=>{const el=$(`[data-cell="${i}"]`);el.textContent=v;el.disabled=!!v||over;});}
    function finish(){const w=winner();if(!w)return false;over=true;$('#tttStatus').textContent=w==='draw'?'Draw.':w==='X'?'You win.':'Computer wins.';if(w==='X'){score++;record('tictactoe',score);}render();return true;}
    function computer(){const empty=board.map((v,i)=>v?null:i).filter(v=>v!==null);if(!empty.length)return;const i=empty[Math.floor(Math.random()*empty.length)];board[i]='O';render();finish();}
    $('#tttBoard').onclick=e=>{const btn=e.target.closest('[data-cell]');if(!btn||over||board[+btn.dataset.cell])return;board[+btn.dataset.cell]='X';render();if(!finish())computer();};
    $('#tttRestart').onclick=()=>startTicTacToe();
  }
  function startGuess(){
    let target=Math.floor(Math.random()*100)+1,tries=0,done=false;
    showModal('Number Guess',`<div class="game-ui"><p>Find the hidden number between 1 and 100. You have 7 attempts.</p><div class="game-score" id="guessAttempts">7</div><input id="guessInput" type="number" min="1" max="100" placeholder="1–100"><button id="guessSubmit">GUESS</button><p id="guessStatus" class="game-status">Enter a number to begin.</p><button id="guessRestart">NEW NUMBER</button></div>`);
    const submit=()=>{if(done)return;const n=Number($('#guessInput').value);if(!Number.isInteger(n)||n<1||n>100){$('#guessStatus').textContent='Enter a whole number from 1 to 100.';return;}tries++;const left=7-tries;$('#guessAttempts').textContent=Math.max(0,left);if(n===target){done=true;$('#guessStatus').textContent=`Correct — solved in ${tries} attempts.`;record('guess',Math.max(1,8-tries));}else if(left===0){done=true;$('#guessStatus').textContent=`No attempts left. The number was ${target}.`;}else $('#guessStatus').textContent=(n<target?'Higher. ':'Lower. ')+left+' attempts remaining.';$('#guessInput').value='';};
    $('#guessSubmit').onclick=submit;$('#guessInput').onkeydown=e=>{if(e.key==='Enter')submit();};$('#guessRestart').onclick=startGuess;$('#guessInput').focus();
  }
  function startRPS(){
    let wins=0,losses=0,draws=0;
    showModal('Rock Paper Scissors',`<div class="game-ui"><p>Choose your move.</p><div class="rps-choices"><button data-rps="rock">ROCK</button><button data-rps="paper">PAPER</button><button data-rps="scissors">SCISSORS</button></div><p id="rpsStatus" class="game-status">Awaiting input.</p><div class="game-score" id="rpsScore">0 W — 0 L — 0 D</div></div>`);
    $('#gameModalBody').onclick=e=>{const b=e.target.closest('[data-rps]');if(!b)return;const p=b.dataset.rps,c=['rock','paper','scissors'][Math.floor(Math.random()*3)];let result='Draw';if(p!==c){result=({rock:'scissors',paper:'rock',scissors:'paper'})[p]===c?'You win':'Computer wins';}if(result==='You win')wins++;else if(result==='Computer wins')losses++;else draws++;$('#rpsStatus').textContent=`You: ${p.toUpperCase()} / CPU: ${c.toUpperCase()} — ${result}`;$('#rpsScore').textContent=`${wins} W — ${losses} L — ${draws} D`;record('rps',wins);};
  }
  function startReaction(){
    let state='idle',start=0,timer=null;
    showModal('Reaction Test',`<div class="game-ui"><p>Click the pad when it turns green. False starts reset the test.</p><button id="reactionPad" class="reaction-pad">START TEST</button><p id="reactionStatus" class="game-status">Ready when you are.</p></div>`);
    const pad=$('#reactionPad');pad.onclick=()=>{if(state==='idle'){state='wait';pad.className='reaction-pad waiting';pad.textContent='WAIT...';$('#reactionStatus').textContent='Wait for green.';timer=setTimeout(()=>{state='ready';start=performance.now();pad.className='reaction-pad ready';pad.textContent='CLICK NOW';},1000+Math.random()*3000);}else if(state==='wait'){clearTimeout(timer);state='idle';pad.className='reaction-pad';pad.textContent='FALSE START — TRY AGAIN';$('#reactionStatus').textContent='Clicked too early.';}else{const ms=Math.round(performance.now()-start);state='idle';pad.className='reaction-pad';pad.textContent='TRY AGAIN';$('#reactionStatus').textContent=`Reaction time: ${ms} ms`;record('reaction',Math.max(0,1000-ms));}};
  }
  function startHangman(){
    const words=['TERMINAL','CYBERPUNK','WARHAMMER','KEYBOARD','STRATEGY','GALAXY','DRAGON'];let word=words[Math.floor(Math.random()*words.length)],used=[],wrong=0,done=false;
    showModal('Hangman',`<div class="game-ui"><p>Guess the hidden word. Six incorrect guesses allowed.</p><div class="game-score" id="hangmanLives">♥ ♥ ♥ ♥ ♥ ♥</div><div class="hangman-word" id="hangmanWord"></div><div class="hangman-letters" id="hangmanLetters"></div><p class="game-status" id="hangmanStatus">Select a letter.</p><button id="hangmanRestart">NEW WORD</button></div>`);
    const render=()=>{$('#hangmanWord').textContent=word.split('').map(c=>used.includes(c)?c:'_').join(' ');$('#hangmanLives').textContent='♥ '.repeat(6-wrong)+'♡ '.repeat(wrong);$('#hangmanLetters').innerHTML='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(c=>`<button data-letter="${c}" ${used.includes(c)||done?'disabled':''}>${c}</button>`).join('');};
    $('#hangmanLetters').onclick=e=>{const b=e.target.closest('[data-letter]');if(!b||done)return;used.push(b.dataset.letter);if(!word.includes(b.dataset.letter))wrong++;if(word.split('').every(c=>used.includes(c))){done=true;$('#hangmanStatus').textContent='You solved it.';record('hangman',Math.max(1,6-wrong));}else if(wrong>=6){done=true;$('#hangmanStatus').textContent='Out of attempts. Word: '+word;}render();};
    $('#hangmanRestart').onclick=startHangman;render();
  }
  function showArcade(){
    const options=[
      ['snake','SNAKE','Eat, grow, survive.'],
      ['tictactoe','TIC-TAC-TOE','Challenge the computer.'],
      ['guess','NUMBER GUESS','Find the hidden number.'],
      ['rps','ROCK PAPER SCISSORS','Beat the computer.'],
      ['reaction','REACTION TEST','Test your reflexes.'],
      ['hangman','HANGMAN','Guess the hidden word.']
    ];
    showModal('Arcade',`<div class="game-ui arcade-menu"><p>SELECT A GAME TO LAUNCH</p><div class="arcade-menu-grid">${options.map(([id,name,desc])=>`<button type="button" data-launch-game="${id}"><strong>${name}</strong><small>${desc}</small></button>`).join('')}</div></div>`);
    $('#gameModalBody').onclick=e=>{
      const button=e.target.closest('[data-launch-game]');
      if(!button)return;
      const game=button.dataset.launchGame;
      ({snake:startSnake,tictactoe:startTicTacToe,guess:startGuess,rps:startRPS,reaction:startReaction,hangman:startHangman})[game]?.();
    };
  }
  function gameInfo(name){const g=library.find(x=>x.name.toLowerCase()===name.toLowerCase());return g?`${g.name} [${g.category}]\n${g.desc}\nFavourite: ${favs().includes(g.name)?'yes':'no'}`:'No matching game in the library.';}
  function randomGame(){const g=library[Math.floor(Math.random()*library.length)];toast('Random pick: '+g.name);return g.name;}
  document.addEventListener('click',e=>{const fav=e.target.closest('[data-fav]'),info=e.target.closest('[data-info]');if(fav){const list=favs(),n=fav.dataset.fav;store.set('favourites',list.includes(n)?list.filter(x=>x!==n):[...list,n]);renderLibrary();}if(info){const g=library.find(x=>x.name===info.dataset.info);toast(g.name+' — '+g.desc);}});
  $('#gameSearch')?.addEventListener('input',e=>{search=e.target.value.toLowerCase();renderLibrary();});
  $$('.filter-tabs button').forEach(b=>b.addEventListener('click',()=>{$$('.filter-tabs button').forEach(x=>x.classList.remove('active'));b.classList.add('active');filter=b.dataset.filter;renderLibrary();}));
  $('#randomGameBtn')?.addEventListener('click',()=>toast('Random pick: '+randomGame()));
  $('#closeGameModal')?.addEventListener('click',closeModal);
  $('#gameModal')?.addEventListener('click',e=>{if(e.target.dataset.close)closeModal();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  B.games={library,renderLibrary,record,showModal,closeModal,showArcade,startSnake,startTicTacToe,startGuess,startRPS,startReaction,startHangman,gameInfo,randomGame};
  renderLibrary();
})();