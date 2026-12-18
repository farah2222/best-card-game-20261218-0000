// LANTERNFALL DUEL — 84 cards · 6 suits · 8 champions · 6 modes · 12 relics ·
// 40-stage Lantern Road · 12 puzzles · 12 keywords. Original card battler.
import {CARDS,CARD_BY_ID,SUITS,KEYWORDS} from './data.js';
import {CHAMPIONS,RELICS,CAMPAIGN,PUZZLES,MODES,buildDeck,playerDeck,draftChoices} from './modes.js';
import {createDuel,playCard,attack,endTurn,useHeroPower,loadPuzzle,boardCreatures,legalAttackTargets,canPlay,heroPowerCost,makeInstance} from './engine.js';
import {aiTakeTurn} from './ai.js';
import {cardHTML,portraitSVG,heroPortrait,esc} from './render.js';
import {makeRng,hashSeed} from './rng.js';
import {sfx,setMuted,isMuted,startAmbient} from './audio.js';
const $=s=>document.querySelector(s);const app=$('#app');
const params=new URLSearchParams(location.search);
const ARCHETYPES=[['ember','tide','grove'],['gale','ember','star'],['stone','grove','tide'],['star','gale','ember'],['tide','star','stone'],['grove','stone','gale']];
const store={get(k,d){try{return JSON.parse(localStorage.getItem('lanternfall-'+k))??d}catch{return d}},
 set(k,v){try{localStorage.setItem('lanternfall-'+k,JSON.stringify(v))}catch{}}};
const G={screen:'title',duel:null,champ:CHAMPIONS[0],mode:'quick',stage:1,wave:1,relics:[],
 ownedRelics:store.get('relics',[]),unlocked:store.get('unlocked',1),arch:store.get('arch',0),
 stats:store.get('stats',{wins:0,losses:0,duels:0,puzzles:0}),selected:null,speech:'',
 codexSuit:'all',codexKind:'all',codexQ:'',draft:null,puzzle:null,paused:false,help:false,
 busy:false,seed:Number(params.get('seed')||7),message:'',dailyDone:store.get('daily','')};
const suitName=id=>SUITS.find(s=>s.id===id)?.name||id;
const champById=id=>CHAMPIONS.find(c=>c.id===id);
function saveStats(){store.set('stats',G.stats);store.set('unlocked',G.unlocked);store.set('relics',G.ownedRelics);store.set('arch',G.arch)}
function burst(x=640,y=400,n=26,color='#ffd166'){const cv=$('#fx'),ctx=cv.getContext('2d');
 const parts=Array.from({length:n},()=>({x,y,vx:(Math.random()-.5)*7,vy:-Math.random()*6-1,l:1}));
 (function tick(){ctx.clearRect(0,0,cv.width,cv.height);let alive=false;
  for(const p of parts){if(p.l<=0)continue;alive=true;p.x+=p.vx;p.y+=p.vy;p.vy+=.22;p.l-=.025;
   ctx.globalAlpha=Math.max(0,p.l);ctx.fillStyle=color;ctx.beginPath();ctx.arc(p.x,p.y,3.2,0,7);ctx.fill()}
  ctx.globalAlpha=1;if(alive)requestAnimationFrame(tick)})()}
function floater(text,x='50%',y='42%',color='#ffdf6b'){const d=document.createElement('div');
 d.className='floater';d.textContent=text;d.style.left=x;d.style.top=y;d.style.color=color;
 document.body.appendChild(d);setTimeout(()=>d.remove(),1200)}
function lanterns(){return `<div class="stars"></div><div class="lanterns">${'<div class="lantern"></div>'.repeat(7)}</div>`}
function render(){const fn={title:viewTitle,champions:viewChampions,stages:viewStages,puzzles:viewPuzzles,
 codex:viewCodex,draft:viewDraft,duel:viewDuel,victory:viewEnd,defeat:viewEnd,relic:viewRelic}[G.screen]||viewTitle;
 app.innerHTML=fn();const logEl=$('.log');if(logEl)logEl.scrollTop=logEl.scrollHeight}
function viewTitle(){return `${lanterns()}<div class="screen">
 <h1 class="title">🏮 LANTERNFALL DUEL</h1>
 <p class="subtitle">Light your lantern. Snuff theirs. A card battler on the last road of the year.</p>
 <div class="chips">${['84 cards','6 suits','8 champions','6 modes','12 relics','40-stage Lantern Road','12 puzzles','12 keywords'].map(c=>`<span class="chip">${c}</span>`).join('')}</div>
 <div class="modes">${MODES.map(m=>`<button class="mode" data-action="mode" data-id="${m.id}">
   <span class="ic">${m.icon}</span><h3>${m.name}</h3><p>${m.desc}</p></button>`).join('')}</div>
 <div class="champ-strip">${CHAMPIONS.map(c=>`<div class="champ-mini">${portraitSVG(c,62)}<div class="nm">${esc(c.name)}</div></div>`).join('')}</div>
 <div class="arch-row"><span style="align-self:center;color:var(--mut)">Your deck:</span>
  ${ARCHETYPES.map((a,i)=>`<button class="arch ${G.arch===i?'on':''}" data-action="arch" data-id="${i}">${a.map(suitName).join(' · ')}</button>`).join('')}
  <button class="btn ghost" data-action="codex">📖 Codex (84)</button>
  <button class="btn ghost" data-action="help">❓ How to play</button>
  <button class="btn ghost" data-action="mute">${isMuted()?'🔇 Sound off':'🔊 Sound on'}</button></div>
 <div class="showcase">${['ember-13','tide-13','grove-13','gale-13','stone-13','star-13'].map(id=>cardHTML(CARD_BY_ID[id])).join('')}</div>
 <p class="stats-line">Wins ${G.stats.wins} · Losses ${G.stats.losses} · Duels ${G.stats.duels} · Puzzles solved ${G.stats.puzzles}/12 · Lantern Road stage ${G.unlocked}/40 · Relics owned ${G.ownedRelics.length}/12 — click a mode, or press 1–6</p>
 ${G.help?helpOverlay():''}</div>`}
function helpOverlay(){return `<div class="overlay"><div class="panel"><h2>How to play</h2>
 <p>Both heroes start with a lantern (life). Spend ⚡ energy to play creatures and spells from your hand.
 Creatures attack the enemy hero or their creatures; a creature that attacks takes damage back.
 Reduce the enemy lantern to 0. Energy grows by 1 each turn (max 10). Empty deck = fatigue damage.</p>
 <p><b>Mouse:</b> click a glowing card, then click a target. Click your ready creature, then its victim.
 <b>Keys:</b> 1–9 play/select · E end turn · H hero power · Esc pause.</p>
 <div class="kw-grid">${Object.entries(KEYWORDS).map(([k,v])=>`<div><b>${k}</b> — ${v}</div>`).join('')}</div>
 <button class="btn big" data-action="close-help">Light the lantern 🏮</button></div></div>`}
function topbar(title,extra=''){return `<div class="topbar"><button class="btn ghost" data-action="home">← Menu</button><h2>${title}</h2>${extra}</div>`}
function viewChampions(){return `${lanterns()}<div class="screen">${topbar('⚔ Choose your champion')}
 <div class="grid champ-grid">${CHAMPIONS.map(c=>`<button class="champ-card" data-action="duel-champ" data-id="${c.id}">
  ${portraitSVG(c,86)}<h3>${esc(c.name)}</h3>
  <p>${c.suits.map(suitName).join(' · ')} · ❤ ${c.life}<br><b>${c.powerName}</b> — ${c.powerText}<br>
  Difficulty ${'★'.repeat(Math.round(c.diff*5))}${'☆'.repeat(5-Math.round(c.diff*5))} · “${esc(c.lines[0])}”</p></button>`).join('')}</div></div>`}
function viewStages(){return `${lanterns()}<div class="screen">${topbar('🏮 The Lantern Road — 40 stages',
 `<span class="chip">Relics: ${G.ownedRelics.length?G.ownedRelics.map(id=>RELICS.find(r=>r.id===id)?.icon).join(' '):'none yet — win stages to draft'}</span>`)}
 <div class="grid stage-grid">${CAMPAIGN.map(st=>{const c=champById(st.champion);
  return `<button class="stage ${st.stage<G.unlocked?'done':''}" data-action="stage" data-id="${st.stage}" ${st.stage>G.unlocked?'disabled':''}>
  <b>${st.stage}</b>${esc(st.name)}<br>${st.stage>G.unlocked?'🔒':esc(c.name.split(' ')[0])+' · ❤'+(c.life+st.lifeBonus)}</button>`}).join('')}</div></div>`}
function viewPuzzles(){return `${lanterns()}<div class="screen">${topbar('🧩 Puzzle Duels — find lethal this turn')}
 <div class="grid champ-grid">${PUZZLES.map(p=>`<button class="champ-card" data-action="puzzle" data-id="${p.id}">
  <div style="font-size:40px">🧩</div><h3>${p.id}. ${esc(p.name)}</h3>
  <p>Enemy lantern ❤ ${p.enemyLife} · You have ${p.energy}⚡<br>${esc(p.hint)}</p></button>`).join('')}</div></div>`}
function viewCodex(){const list=CARDS.filter(c=>(G.codexSuit==='all'||c.suit===G.codexSuit)&&
 (G.codexKind==='all'||c.kind===G.codexKind)&&(!G.codexQ||c.name.toLowerCase().includes(G.codexQ)));
 return `${lanterns()}<div class="screen">${topbar(`📖 Codex — ${list.length} of 84 cards`)}
 <div class="filters"><button data-action="codex-suit" data-id="all" class="${G.codexSuit==='all'?'on':''}">All suits</button>
 ${SUITS.map(s=>`<button data-action="codex-suit" data-id="${s.id}" class="${G.codexSuit===s.id?'on':''}">${s.glyph} ${s.name}</button>`).join('')}
 ${['all','creature','spell'].map(k=>`<button data-action="codex-kind" data-id="${k}" class="${G.codexKind===k?'on':''}">${k}</button>`).join('')}
 <input id="codex-q" placeholder="Search cards…" value="${esc(G.codexQ)}"></div>
 <div class="grid codex-grid" style="margin-top:12px">${list.map(c=>cardHTML(c)).join('')||'<p>No cards match.</p>'}</div></div>`}
function viewDraft(){const d=G.draft;const curve=Array(10).fill(0);
 d.deck.forEach(id=>curve[Math.min(9,CARD_BY_ID[id].cost)]++);
 return `${lanterns()}<div class="screen">${topbar(`🃏 Lantern Draft — pick ${d.pick+1} of 20`,
 `<span class="chip">Deck ${d.deck.length}/20</span><span class="chip">Curve ${curve.map((n,i)=>n?`${i}⚡×${n}`:'').filter(Boolean).join(' ')||'—'}</span>`)}
 <p class="subtitle">Choose one card. Twenty picks, then you duel a champion with what you built.</p>
 <div class="draft-row">${d.choices.map((id,i)=>cardHTML(CARD_BY_ID[id],{attrs:`data-action="draft-pick" data-id="${i}"`})).join('')}</div>
 <p class="stats-line">Drafted so far: ${d.deck.map(id=>CARD_BY_ID[id].name).join(' · ')||'nothing yet'}</p></div>`}
function viewRelic(){return `${lanterns()}<div class="screen">${topbar('✨ Choose a relic')}
 <p class="subtitle">${esc(G.message)}</p>
 <div class="draft-row">${G.relicChoices.map(id=>{const r=RELICS.find(x=>x.id===id);
  return `<button class="champ-card" style="width:230px" data-action="relic-pick" data-id="${id}">
  <div style="font-size:56px">${r.icon}</div><h3>${r.name}</h3><p>${r.desc}</p></button>`}).join('')}</div></div>`}
function heroRow(pi){const s=G.duel,p=s.players[pi],isFoe=pi===1;
 const pips='●'.repeat(Math.min(10,p.energy))+'○'.repeat(Math.max(0,Math.min(10,p.maxEnergy)-p.energy));
 return `<div class="hero-row">
  ${isFoe?portraitSVG(G.champ,78):heroPortrait('You',160,72)}
  <div class="hero-info"><div class="hn">${esc(p.name)} ${p.heroShield?`🛡${p.heroShield}`:''}</div>
   <span class="life">❤ ${p.life}</span> <span style="color:var(--mut)">/ ${p.maxLife}</span>
   <div class="energy">⚡ ${p.energy}/${p.maxEnergy} <span class="pips">${pips}</span></div>
   <div style="color:var(--mut);font-size:13px">🂠 deck ${p.deck.length} · hand ${p.hand.length}</div></div>
  ${isFoe?`<div class="speech">“${esc(G.speech||G.champ.lines[0])}”</div>
   <div class="opp-hand" title="Opponent hand">${p.hand.map(()=>'<div class="cardback">🏮</div>').join('')||'<span style="color:var(--mut)">empty hand</span>'}</div>`
  :`<button class="btn" data-action="power" ${p.powerUsed||p.energy<heroPowerCost(s,0)||s.active!==0?'disabled':''}>
     ✨ Hero power (${heroPowerCost(s,0)}⚡)${p.powerUsed?' — used':''}</button>
    <div class="speech">${esc(G.message||'Your move, traveller.')}</div>`}
 </div>`}
function boardRow(pi){const s=G.duel;
 return `<div class="board">${s.players[pi].board.map((c,slot)=>{
  const targetable=G.selected&&((G.selected.type==='board'&&pi===1)||(G.selected.type==='hand'&&spellNeedsTarget()));
  if(!c)return `<div class="slot ${targetable?'targetable':''}" data-action="slot" data-side="${pi}" data-id="${slot}"><span style="color:rgba(255,255,255,.35);font-size:22px">${pi===0?'✦':''}</span></div>`;
  const card=CARD_BY_ID[c.cardId];
  const ready=pi===0&&s.active===0&&!c.exhausted&&!c.frozen&&c.atk>0;
  return `<div class="slot ${targetable?'targetable':''}">${cardHTML(card,{atk:c.atk,hp:c.hp,hurt:c.hp<c.maxHp,
   shield:c.shield,poisoned:c.poisoned,frozen:c.frozen,
   cls:`${ready?'ready':''} ${c.exhausted||c.frozen?'exhausted':''} ${G.selected?.type==='board'&&G.selected.slot===slot&&pi===0?'selected':''}`,
   attrs:`data-action="slot" data-side="${pi}" data-id="${slot}"`})}</div>`}).join('')}</div>`}
function spellNeedsTarget(){if(G.selected?.type!=='hand')return false;
 const id=G.duel.players[0].hand[G.selected.idx];if(!id)return false;
 const c=CARD_BY_ID[id];return c.kind==='spell'&&c.target&&c.target!=='none'}
function viewDuel(){const s=G.duel,p=s.players[0];
 const modeLabel={campaign:`🏮 Lantern Road · Stage ${G.stage}/40`,quick:'⚔ Quick Duel',draft:'🃏 Lantern Draft',
  daily:'☀ Daily Seed',puzzle:`🧩 Puzzle ${G.puzzle?.id}: ${G.puzzle?.name}`,endless:`♾ Endless Lanterns · Wave ${G.wave}`}[G.mode];
 return `<div class="duel"><div class="table">
  ${heroRow(1)}${boardRow(1)}
  <div class="midline"><span class="turn">${modeLabel} · Turn ${s.turn} · ${s.active===0?'YOUR TURN':'ENEMY TURN'}</span>
   <button class="btn big" data-action="end" ${s.active!==0||G.busy?'disabled':''}>End Turn ⏭</button>
   <button class="btn ghost" data-action="pause">⏸</button></div>
  ${boardRow(0)}${heroRow(0)}
  <div class="hand">${p.hand.map((id,i)=>{const c=CARD_BY_ID[id];const can=s.active===0&&canPlay(s,0,i).ok;
   return cardHTML(c,{cls:`${can?'playable':'dim'} ${G.selected?.type==='hand'&&G.selected.idx===i?'selected':''}`,
    attrs:`data-action="hand" data-id="${i}"`})}).join('')||'<p style="color:var(--mut)">No cards in hand — End Turn (E) to draw.</p>'}</div>
 </div>
 <aside class="side"><h3>🏮 Duel log</h3>
  <div class="relic-row">${G.relics.map(id=>{const r=RELICS.find(x=>x.id===id);
   return `<span class="relic-chip" title="${esc(r.desc)}">${r.icon} ${r.name}</span>`}).join('')||'<span class="hint">No relics this run</span>'}</div>
  <div class="log">${s.log.map(l=>`<div>${esc(l)}</div>`).join('')}</div>
  <p class="hint">Click a glowing card to play it · click a ready (green) creature, then its target ·
  Guards must be attacked first · Keys 1–9, E end turn, H hero power, Esc pause.</p>
  <button class="btn ghost" data-action="restart">↻ Restart duel</button>
  <button class="btn ghost" data-action="home">← Abandon & menu</button></aside>
 ${G.paused?`<div class="overlay"><div class="panel"><h2>⏸ Paused</h2>
   <p>The lanterns wait for you.</p>
   <p><button class="btn big" data-action="pause">Resume</button></p>
   <p><button class="btn" data-action="help">How to play</button>
   <button class="btn" data-action="mute">${isMuted()?'🔇 Sound off':'🔊 Sound on'}</button>
   <button class="btn" data-action="home">Menu</button></p></div></div>`:''}
 ${G.help?helpOverlay():''}</div>`}
function viewEnd(){const won=G.screen==='victory';const s=G.duel;
 return `${lanterns()}<div class="screen" style="align-items:center;justify-content:center">
 <div class="big-emoji">${won?'🏮✨':'🌑'}</div>
 <h1 class="title" style="font-size:72px">${won?'VICTORY!':'DEFEAT'}</h1>
 <p class="subtitle" style="font-size:20px">${won
  ?`The lantern road glows brighter. ${esc(G.champ.name)} bows and steps aside.`
  :`Your lantern gutters out… but every traveller relights it. ${esc(G.champ.name)} keeps the road — for now.`}</p>
 <div class="chips"><span class="chip">Your lantern ❤ ${s.players[0].life}</span>
 <span class="chip">${esc(G.champ.name)} ❤ ${s.players[1].life}</span>
 <span class="chip">Turns ${s.turn}</span><span class="chip">Wins ${G.stats.wins} · Losses ${G.stats.losses}</span></div>
 ${portraitSVG(G.champ,110)}
 <p style="margin:16px 0;display:flex;gap:12px">
  ${won&&G.mode==='campaign'&&G.stage<40?`<button class="btn big" data-action="next-stage">Next stage ${G.stage+1} →</button>`:''}
  ${won&&G.mode==='endless'?`<button class="btn big" data-action="next-wave">Wave ${G.wave+1} →</button>`:''}
  ${won&&G.mode==='puzzle'&&G.puzzle.id<12?`<button class="btn big" data-action="puzzle" data-id="${G.puzzle.id+1}">Next puzzle →</button>`:''}
  <button class="btn big" data-action="rematch">↻ ${won?'Duel again':'Try again'}</button>
  <button class="btn big ghost" data-action="home">Menu</button></p></div>`}
// ---------- duel setup ----------
function startDuel(champ,opts={}){G.champ=champ;G.selected=null;G.paused=false;G.help=false;G.busy=false;
 const seed=opts.seed??(G.seed+Math.floor(Math.random()*100000));
 const rng=makeRng(seed);const arch=ARCHETYPES[G.arch];
 const myDeck=opts.myDeck||buildDeck(arch,rng,1);
 G.duel=createDuel({seed,mode:G.mode,
  player:{deck:myDeck,power:arch[0],name:'You, the Traveller',life:30},
  enemy:{deck:buildDeck(champ.suits,makeRng(seed+31),opts.deckPower||1),power:champ.power,
   name:champ.name,life:champ.life+(opts.lifeBonus||0)},
  relics:G.relics.map(id=>RELICS.find(r=>r.id===id)).filter(Boolean),applyRelics:true});
 G.speech=champ.lines[seed%champ.lines.length];
 G.message=opts.message||'Your move, traveller.';G.screen='duel';G.stats.duels++;saveStats();render()}
function finishIfOver(){const s=G.duel;if(!s||s.winner===null)return false;
 const won=s.winner===0;
 if(G.mode==='puzzle'&&won)G.stats.puzzles=Math.min(12,G.stats.puzzles+1);
 if(won){G.stats.wins++;sfx.win();burst(640,300,60);
  if(G.mode==='campaign'){G.unlocked=Math.max(G.unlocked,Math.min(40,G.stage+1))}
  if(G.mode==='daily')G.dailyDone=new Date().toISOString().slice(0,10),store.set('daily',G.dailyDone);
 }else{G.stats.losses++;sfx.lose()}
 saveStats();
 setTimeout(()=>{ // campaign/endless wins draft a relic first
  if(won&&(G.mode==='campaign'||G.mode==='endless')){
   const rng=makeRng(Date.now()%100000);
   const pool=RELICS.filter(r=>!G.relics.includes(r.id));
   G.relicChoices=rng.shuffle([...pool]).slice(0,3).map(r=>r.id);
   if(G.relicChoices.length){G.message=won&&G.mode==='campaign'
     ?`Stage ${G.stage} cleared! Choose a relic for the road ahead.`
     :`Wave ${G.wave} cleared! Choose a relic and climb.`;G.screen='relic';render();return}}
  G.screen=won?'victory':'defeat';render()},900);
 render();return true}
function afterPlayerAction(){G.selected=null;render();
 if(finishIfOver())return}
function enemyTurn(){const s=G.duel;G.busy=true;G.message=`${G.champ.name} is thinking…`;render();
 setTimeout(()=>{try{aiTakeTurn(s,G.champ)}catch(e){console.error(e)}
  G.busy=false;G.speech=G.champ.lines[Math.floor(Math.random()*G.champ.lines.length)];
  G.message='Your move, traveller.';sfx.draw();render();finishIfOver()},650)}
// ---------- actions ----------
const actions={
 home(){G.screen='title';G.paused=false;G.help=false;render()},
 mode(id){sfx.click();startAmbient();G.mode=id;
  if(id==='quick')G.screen='champions';
  else if(id==='campaign')G.screen='stages';
  else if(id==='puzzle')G.screen='puzzles';
  else if(id==='draft'){const rng=makeRng(G.seed+Date.now()%10000);
   G.draft={deck:[],pick:0,rng,choices:draftChoices(rng,0)};G.screen='draft'}
  else if(id==='daily'){const today=new Date().toISOString().slice(0,10);
   const seed=hashSeed('lanternfall-'+today);const champ=CHAMPIONS[seed%8];G.relics=[];
   startDuel(champ,{seed,message:`Daily Seed ${today} — same duel for every traveller.${G.dailyDone===today?' (already won today!)':''}`});return}
  else if(id==='endless'){G.wave=1;G.relics=[];
   startDuel(CHAMPIONS[0],{message:'Endless Lanterns — wave 1. Survive.'});return}
  render()},
 arch(id){G.arch=Number(id);saveStats();sfx.click();render()},
 codex(){G.screen='codex';render()},
 help(){G.help=true;render()},'close-help'(){G.help=false;render()},
 mute(){setMuted(!isMuted());render()},
 pause(){G.paused=!G.paused;render()},
 'duel-champ'(id){G.relics=[];startDuel(champById(id))},
 stage(id){G.stage=Number(id);const st=CAMPAIGN[G.stage-1];
  G.relics=[...G.ownedRelics];
  startDuel(champById(st.champion),{lifeBonus:st.lifeBonus,deckPower:st.deckPower,
   message:`Stage ${st.stage}: ${st.name}. ${st.desc}`})},
 puzzle(id){G.mode='puzzle';G.puzzle=PUZZLES[Number(id)-1];G.champ=CHAMPIONS[7];G.relics=[];
  G.duel=loadPuzzle(G.puzzle);G.selected=null;G.speech='Find lethal, traveller. One turn.';
  G.message=G.puzzle.hint;G.screen='duel';render()},
 'draft-pick'(id){const d=G.draft;d.deck.push(d.choices[Number(id)]);d.pick++;sfx.play();
  if(d.pick>=20){const deck=[...d.deck,...d.deck.slice(0,10)]; // 30-card deck from 20 picks
   G.relics=[];startDuel(CHAMPIONS[Math.floor(Math.random()*8)],
    {myDeck:deck,message:'Your drafted deck (20 picks, 30 cards) vs a champion. Good luck!'});return}
  d.choices=draftChoices(d.rng,d.pick);render()},
 'codex-suit'(id){G.codexSuit=id;render()},'codex-kind'(id){G.codexKind=id;render()},
 hand(id){const s=G.duel;if(s.active!==0||G.busy)return;const idx=Number(id);
  const c=CARD_BY_ID[s.players[0].hand[idx]];if(!c)return;
  if(!canPlay(s,0,idx).ok){G.message=canPlay(s,0,idx).why==='not enough energy'
    ?`Not enough energy for ${c.name} (${c.cost}⚡).`:`Cannot play ${c.name}: ${canPlay(s,0,idx).why}.`;render();return}
  if(c.kind==='creature'||c.target==='none'){const r=playCard(s,0,idx);
   if(r.ok){sfx[c.kind==='spell'?'spell':'play']();burst(640,520,18);G.message=`Played ${c.name}.`}}
  else{G.selected={type:'hand',idx};sfx.click();
   G.message=c.target==='ally'?`Choose an ally for ${c.name}.`:`Choose a target for ${c.name} — or click the enemy hero portrait area / a creature.`}
  afterPlayerActionKeepSelection()},
 slot(id,el){const s=G.duel;if(s.active!==0||G.busy)return;
  const side=Number(el.dataset.side),slot=Number(id);
  if(G.selected?.type==='hand'){const idx=G.selected.idx;const c=CARD_BY_ID[s.players[0].hand[idx]];
   const r=playCard(s,0,idx,{side,slot});
   if(r.ok){sfx.spell();burst(640,320,22,'#9fdcff');G.message=`${c.name} resolves!`;afterPlayerAction()}
   else{G.message='That is not a valid target.';render()}return}
  if(side===0){const c=s.players[0].board[slot];
   if(c&&!c.exhausted&&!c.frozen&&c.atk>0){G.selected={type:'board',slot};sfx.click();
    G.message=`${c.name} ready — click an enemy creature, or click the enemy portrait row to strike the hero (F).`;render()}
   else if(c){G.message=c.frozen?`${c.name} is frozen ❄.`:`${c.name} cannot attack yet (summoning sickness / exhausted).`;render()}
   return}
  if(side===1&&G.selected?.type==='board'){
   const r=attack(s,0,G.selected.slot,{side:1,slot});
   if(r.ok){sfx.attack();burst(640,300,20,'#ff9a9a');G.message='Clash!';afterPlayerAction()}
   else{G.message=r.why==='a Guard blocks the way'?'🛡 A Guard blocks the way — attack the Guard first!':`Cannot attack: ${r.why}.`;render()}}},
 power(){const s=G.duel;if(s.active!==0||G.busy)return;
  const r=useHeroPower(s,0);if(r.ok){sfx.power();burst(300,600,20,'#ffe27a');afterPlayerAction()}
  else{G.message=`Hero power: ${r.why}.`;render()}},
 end(){const s=G.duel;if(s.active!==0||G.busy)return;G.selected=null;
  if(G.mode==='puzzle'){s.winner=1;G.message='The puzzle lantern dims…';render();finishIfOver();return}
  endTurn(s);sfx.click();render();if(!finishIfOver())enemyTurn()},
 restart(){if(G.mode==='puzzle')actions.puzzle(G.puzzle.id);
  else if(G.mode==='campaign')actions.stage(G.stage);
  else startDuel(G.champ)},
 rematch(){actions.restart()},
 'next-stage'(){actions.stage(Math.min(40,G.stage+1))},
 'next-wave'(){G.wave++;const champ=CHAMPIONS[(G.wave-1)%8];
  startDuel(champ,{lifeBonus:G.wave*2,deckPower:1+Math.floor(G.wave/3),
   message:`Endless Lanterns — wave ${G.wave} vs ${champ.name}.`})},
 'relic-pick'(id){if(!G.relics.includes(id))G.relics.push(id);
  if(G.mode==='campaign'&&!G.ownedRelics.includes(id))G.ownedRelics.push(id);
  saveStats();sfx.win();G.screen='victory';render()},
};
function afterPlayerActionKeepSelection(){render();finishIfOver()}
// attack enemy hero: clicking foe hero row / pressing F with a creature selected
function attackFace(){const s=G.duel;if(!s||s.active!==0||G.selected?.type!=='board')return;
 const r=attack(s,0,G.selected.slot,{side:1,hero:true});
 if(r.ok){sfx.attack();floater('💥');burst(300,140,26,'#ff9a9a');G.message='Direct hit on the enemy lantern!';afterPlayerAction()}
 else{G.message=r.why==='a Guard blocks the way'?'🛡 A Guard blocks the way — attack the Guard first!':`Cannot attack: ${r.why}.`;render()}}
document.addEventListener('click',e=>{
 const heroEl=e.target.closest('.hero-row');
 const el=e.target.closest('[data-action]');
 if(!el){if(heroEl&&G.screen==='duel'&&G.selected?.type==='board')attackFace();
  else if(heroEl&&G.screen==='duel'&&G.selected?.type==='hand'){const s=G.duel,idx=G.selected.idx;
   const c=CARD_BY_ID[s.players[0].hand[idx]];const r=playCard(s,0,idx,{side:1,hero:true});
   if(r.ok){sfx.spell();G.message=`${c.name} strikes the enemy hero!`;afterPlayerAction()}
   else{G.message='That spell needs a creature target.';render()}}return}
 const fn=actions[el.dataset.action];if(fn)fn(el.dataset.id,el)});
document.addEventListener('input',e=>{if(e.target.id==='codex-q'){G.codexQ=e.target.value.toLowerCase();
 const pos=e.target.selectionStart;render();const inp=$('#codex-q');inp.focus();inp.setSelectionRange(pos,pos)}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(G.help){G.help=false;render()}else if(G.screen==='duel'){G.paused=!G.paused;render()}return}
 if(G.screen==='title'&&['1','2','3','4','5','6'].includes(e.key)){actions.mode(MODES[Number(e.key)-1].id);return}
 if(G.screen!=='duel'||G.busy)return;const s=G.duel;if(!s||s.active!==0)return;
 if(e.key>='1'&&e.key<='9'){const idx=Number(e.key)-1;
  if(idx<s.players[0].hand.length)actions.hand(idx)}
 else if(e.key==='e'||e.key==='E'||e.key===' ')actions.end();
 else if(e.key==='h'||e.key==='H')actions.power();
 else if(e.key==='f'||e.key==='F')attackFace()});
// ---------- deterministic screenshot states (?shot=title|duel|codex|victory|defeat&seed=7) ----------
function shotState(shot){G.seed=Number(params.get('seed')||7);
 if(shot==='title'){G.screen='title'}
 else if(shot==='codex'){G.screen='codex'}
 else if(shot==='duel'||shot==='victory'||shot==='defeat'){
  G.mode='campaign';G.stage=17;G.relics=['wax','bell','glass'];G.champ=CHAMPIONS[5];
  const rng=makeRng(G.seed);
  G.duel=createDuel({seed:G.seed,mode:'campaign',
   player:{deck:buildDeck(ARCHETYPES[0],rng,1),power:'ember',name:'You, the Traveller',life:30},
   enemy:{deck:buildDeck(G.champ.suits,makeRng(G.seed+31),2),power:G.champ.power,name:G.champ.name,life:30},
   relics:G.relics.map(id=>RELICS.find(r=>r.id===id)),applyRelics:true});
  const s=G.duel;s.turn=7;s.players[0].maxEnergy=7;s.players[0].energy=5;s.players[0].life=24;
  s.players[1].maxEnergy=7;s.players[1].energy=2;s.players[1].life=19;s.players[1].heroShield=3;
  const put=(pi,slot,id,atk,hp,exh=false)=>{const inst=makeInstance(s,id,pi);
   if(atk)inst.atk=atk;if(hp){inst.hp=hp;inst.maxHp=Math.max(hp,inst.maxHp)}inst.exhausted=exh;inst.justPlayed=false;
   s.players[pi].board[slot]=inst};
  put(0,0,'ember-7');put(0,1,'grove-6');put(0,2,'tide-9');put(0,3,'ember-4',5,3);
  put(1,0,'star-6');put(1,1,'star-9');put(1,2,'tide-7');put(1,3,'star-4',4,2,true);
  s.players[0].hand=['ember-11','tide-5','grove-9','ember-0','star-13'];
  s.players[1].hand=['star-8','tide-11','star-2','ember-5'];
  s.log=['— Turn 7: You, the Traveller (24 life, 5⚡) —','Astra Starweaver casts Nebula Song for 4⚡.',
   'Celestial Titan (6/5) attacks Ember Warden (3/5).','Ember Warden falls. Echo: Ember Warden returns to hand.',
   'You play Pyre Knight (5/4) for 4⚡.','Pyre Knight burns the enemy hero for 2.',
   'Astra Starweaver: Starlight — +1 energy, draw.','Guard up: Star Warden must be attacked first.'];
  G.speech='Your constellation is… dimming.';
  G.message='Your move — Pyre Knight is ready. A Guard blocks the way!';
  if(shot==='victory'){s.players[1].life=0;s.winner=0;G.screen='victory'}
  else if(shot==='defeat'){s.players[0].life=0;s.winner=1;G.screen='defeat'}
  else G.screen='duel'}
 render()}
const shot=params.get('shot');
if(shot)shotState(shot);else render();
window.__lanternfall={G,actions}; // headless playtest hook
