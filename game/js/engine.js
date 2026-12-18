// Pure duel engine — no DOM. State is plain data (cloneable), RNG is a counter
// inside the state so tests, puzzles and replays are fully deterministic.
import {CARD_BY_ID} from './data.js';
import {makeRng,clamp} from './rng.js';
let UID=1;
export function nextRand(s){s.rngState=(Math.imul(s.rngState,1664525)+1013904223)>>>0;return s.rngState/4294967296}
export function randInt(s,n){return Math.floor(nextRand(s)*n)}
function mkPlayer(o){return{life:o.life??30,maxLife:o.life??30,heroShield:0,energy:0,maxEnergy:0,
 deck:[...(o.deck||[])],hand:[],board:[null,null,null,null,null],fatigue:0,power:o.power||'ember',
 powerUsed:false,name:o.name||'Traveller',bonusDraw:0,relicShield:false,relicSwift:false,relicAtk:0,relicHp:0,powerDiscount:0,relicDrawPerTurn:0,cardsPlayed:0}}
export function createDuel(opts={}){const rng=makeRng(opts.seed??7);
 const s={turn:1,active:0,winner:null,log:[],rngState:(typeof opts.seed==='number'?opts.seed:12345)>>>0||1,
  players:[mkPlayer(opts.player||{}),mkPlayer(opts.enemy||{})],mode:opts.mode||'quick',events:[]};
 for(const p of s.players){rng.shuffle(p.deck)}
 if(opts.relics&&opts.applyRelics)for(const r of opts.relics)r.apply(s.players[0],s.players[1]);
 s.players[0].maxEnergy=1;s.players[0].energy=1;
 draw(s,0,4+(s.players[0].bonusDraw||0));draw(s,1,5);
 log(s,`The lanterns are lit. ${s.players[1].name} waits across the table.`);
 return s}
export function log(s,msg){s.log.push(msg);if(s.log.length>80)s.log.shift()}
export function draw(s,pi,n=1){const p=s.players[pi];for(let i=0;i<n;i++){
 if(p.deck.length===0){p.fatigue++;damageHero(s,pi,p.fatigue,'fatigue');log(s,`${p.name} draws from an empty deck — ${p.fatigue} fatigue!`)}
 else if(p.hand.length<10)p.hand.push(p.deck.pop());else log(s,`${p.name}'s hand is full — a card burns away.`)}}
export function damageHero(s,pi,amount,src=''){const p=s.players[pi];let left=amount;
 if(p.heroShield>0){const absorbed=Math.min(p.heroShield,left);p.heroShield-=absorbed;left-=absorbed}
 p.life-=left;s.events.push({type:'heroDamage',side:pi,amount:left});
 if(p.life<=0&&s.winner===null){s.winner=1-pi;log(s,`${p.name}'s lantern goes out!`)}return left}
export function healHero(s,pi,amount){const p=s.players[pi];p.life=Math.min(p.maxLife,p.life+amount);s.events.push({type:'heal',side:pi,amount})}
export function makeInstance(s,cardId,owner){const c=CARD_BY_ID[cardId];const p=s.players[owner];
 return{uid:UID++,cardId,name:c.name,suit:c.suit,kind:c.kind,cost:c.cost,
  atk:c.atk+(p?.relicAtk||0),hp:c.hp+(p?.relicHp||0),maxHp:c.hp+(p?.relicHp||0),
  keywords:[...c.keywords],shield:c.keywords.includes('Shield')||!!p?.relicShield,
  exhausted:!c.keywords.includes('Swift')&&!p?.relicSwift,frozen:false,poisoned:false,justPlayed:true}}
export function boardCreatures(s,pi){return s.players[pi].board.map((c,slot)=>({c,slot})).filter(x=>x.c)}
export function guardsOf(s,pi){return boardCreatures(s,pi).filter(x=>x.c.keywords.includes('Guard'))}
function killCheck(s,pi,slot){const c=s.players[pi].board[slot];if(!c||c.hp>0)return;
 s.players[pi].board[slot]=null;s.events.push({type:'death',side:pi,slot,name:c.name});
 log(s,`${c.name} falls.`);if(c.keywords.includes('Echo')&&s.players[pi].hand.length<10){s.players[pi].hand.push(c.cardId);log(s,`Echo: ${c.name} returns to hand.`)}}
export function damageCreature(s,pi,slot,amount,source=null){const c=s.players[pi].board[slot];if(!c)return 0;
 if(c.shield&&amount>0){c.shield=false;s.events.push({type:'shieldPop',side:pi,slot});log(s,`${c.name}'s Shield absorbs the blow.`);return 0}
 c.hp-=amount;s.events.push({type:'creatureDamage',side:pi,slot,amount});
 if(source?.keywords?.includes('Venom')&&amount>0){c.hp=Math.min(c.hp,0);log(s,`Venom! ${c.name} is destroyed.`)}
 if(c.poisoned&&amount>0)c.hp=Math.min(c.hp,0);
 killCheck(s,pi,slot);return amount}
function onPlayKeywords(s,pi,inst){const foe=1-pi;
 for(const k of inst.keywords){
  if(k==='Draw'){draw(s,pi,1);log(s,`${inst.name}: draw a card.`)}
  if(k==='Heal'){healHero(s,pi,3);log(s,`${inst.name}: restore 3 life.`)}
  if(k==='Burn'){damageHero(s,foe,2);log(s,`${inst.name} burns the enemy hero for 2.`)}
  if(k==='Surge'){s.players[pi].energy+=1;log(s,`${inst.name}: +1 energy.`)}
  if(k==='Rally'){for(const {c} of boardCreatures(s,pi))if(c!==inst){c.atk+=1;c.hp+=1;c.maxHp+=1}log(s,`${inst.name} rallies allies +1/+1.`)}
  if(k==='Freeze'){const targets=boardCreatures(s,foe);if(targets.length){const t=targets.reduce((a,b)=>b.c.atk>a.c.atk?b:a);t.c.frozen=true;log(s,`${inst.name} freezes ${t.c.name}.`)}}
 }}
export function canPlay(s,pi,handIdx){const p=s.players[pi];const id=p.hand[handIdx];if(!id)return{ok:false,why:'no card'};
 const c=CARD_BY_ID[id];if(s.winner!==null)return{ok:false,why:'duel over'};
 if(c.cost>p.energy)return{ok:false,why:'not enough energy'};
 if(c.kind==='creature'&&!p.board.some(x=>!x))return{ok:false,why:'board full'};
 if(c.kind==='spell'&&c.target==='enemy'&&!boardCreatures(s,1-pi).length)return{ok:false,why:'no enemy target'};
 if(c.kind==='spell'&&c.target==='ally'&&!boardCreatures(s,pi).length)return{ok:false,why:'no ally target'};
 return{ok:true}}
export function playCard(s,pi,handIdx,target=null,slotPref=null){const chk=canPlay(s,pi,handIdx);if(!chk.ok)return chk;
 const p=s.players[pi],foe=1-pi;const id=p.hand[handIdx];const c=CARD_BY_ID[id];
 p.energy-=c.cost;p.hand.splice(handIdx,1);p.cardsPlayed++;
 if(c.kind==='creature'){const slot=(slotPref!==null&&!p.board[slotPref])?slotPref:p.board.findIndex(x=>!x);
  const inst=makeInstance(s,id,pi);p.board[slot]=inst;
  log(s,`${p.name} plays ${c.name} (${inst.atk}/${inst.hp}) for ${c.cost}⚡.`);
  s.events.push({type:'play',side:pi,slot,name:c.name});onPlayKeywords(s,pi,inst);
 }else{log(s,`${p.name} casts ${c.name} for ${c.cost}⚡.`);s.events.push({type:'spell',side:pi,name:c.name});
  applySpell(s,pi,c,target)}
 checkWinner(s);return{ok:true}}
function applySpell(s,pi,c,target){const foe=1-pi,e=c.effect;
 const tgtCreature=()=>target&&target.slot!==undefined&&!target.hero?s.players[target.side].board[target.slot]:null;
 switch(e.type){
  case 'damage':case 'freezeDamage':{
   if(target?.hero)damageHero(s,target.side,e.amount);
   else if(tgtCreature()){const t=tgtCreature();damageCreature(s,target.side,target.slot,e.amount);
    if(e.type==='freezeDamage'&&s.players[target.side].board[target.slot])t.frozen=true}
   else damageHero(s,foe,e.amount);
   if(e.draw)draw(s,pi,e.draw);if(e.shieldHero)s.players[pi].heroShield+=e.shieldHero;break}
  case 'aoe':case 'aoeFreeze':case 'nova':{
   for(let slot=0;slot<5;slot++){const t=s.players[foe].board[slot];if(t){damageCreature(s,foe,slot,e.amount);
    if(e.type==='aoeFreeze'&&s.players[foe].board[slot])t.frozen=true}}
   if(e.type==='nova')draw(s,pi,1);break}
  case 'draw':draw(s,pi,e.amount);if(e.surge)s.players[pi].energy+=e.surge;break;
  case 'healBuff':{const t=tgtCreature();if(t){t.atk+=e.amount;t.hp+=e.amount;t.maxHp+=e.amount}break}
  case 'shieldBuff':{const t=tgtCreature();if(t){t.atk+=e.amount;t.hp+=e.amount;t.maxHp+=e.amount;t.shield=true}break}
  case 'rallyAll':for(const {c:t} of boardCreatures(s,pi)){t.atk+=e.amount;t.hp+=e.amount;t.maxHp+=e.amount}break;
  case 'shieldAll':for(const {c:t} of boardCreatures(s,pi)){t.hp+=e.amount;t.maxHp+=e.amount;t.shield=true}break;
  case 'healHeroDraw':healHero(s,pi,e.amount);draw(s,pi,2);break;
  case 'bounce':{const t=tgtCreature();if(t){s.players[target.side].board[target.slot]=null;
    if(s.players[target.side].hand.length<10)s.players[target.side].hand.push(t.cardId);
    log(s,`${t.name} is blown back to hand.`)}break}
 }}
export function legalAttackTargets(s,pi){const foe=1-pi;const g=guardsOf(s,foe);
 if(g.length)return g.map(x=>({side:foe,slot:x.slot}));
 return[{side:foe,hero:true},...boardCreatures(s,foe).map(x=>({side:foe,slot:x.slot}))]}
export function attack(s,pi,slot,target){const p=s.players[pi],foe=1-pi;const atk=p.board[slot];
 if(!atk)return{ok:false,why:'no attacker'};if(atk.exhausted)return{ok:false,why:'exhausted'};
 if(atk.frozen)return{ok:false,why:'frozen'};if(atk.atk<=0)return{ok:false,why:'no attack'};
 const legal=legalAttackTargets(s,pi);
 const isLegal=legal.some(t=>t.hero===target.hero&&t.slot===target.slot);
 if(!isLegal)return{ok:false,why:guardsOf(s,foe).length?'a Guard blocks the way':'illegal target'};
 atk.exhausted=true;s.events.push({type:'attack',side:pi,slot,target});
 if(target.hero){damageHero(s,foe,atk.atk);log(s,`${atk.name} strikes ${s.players[foe].name} for ${atk.atk}.`);
  if(atk.keywords.includes('Drain'))healHero(s,pi,atk.atk);
 }else{const def=s.players[foe].board[target.slot];if(!def)return{ok:false,why:'target gone'};
  log(s,`${atk.name} (${atk.atk}/${atk.hp}) attacks ${def.name} (${def.atk}/${def.hp}).`);
  const dealt=damageCreature(s,foe,target.slot,atk.atk,atk);
  if(atk.keywords.includes('Drain')&&dealt>0)healHero(s,pi,dealt);
  if(s.players[pi].board[slot])damageCreature(s,pi,slot,def.atk,def)}
 checkWinner(s);return{ok:true}}
export function heroPowerCost(s,pi){return Math.max(0,2-(s.players[pi].powerDiscount||0))}
export function useHeroPower(s,pi){const p=s.players[pi],foe=1-pi;const cost=heroPowerCost(s,pi);
 if(p.powerUsed)return{ok:false,why:'already used'};if(p.energy<cost)return{ok:false,why:'not enough energy'};
 p.energy-=cost;p.powerUsed=true;s.events.push({type:'power',side:pi});
 switch(p.power){
  case 'ember':damageHero(s,foe,2);log(s,`${p.name}: Kiln Spark — 2 to the enemy hero.`);break;
  case 'tide':draw(s,pi,1);log(s,`${p.name}: Moonpool — draw a card.`);break;
  case 'grove':healHero(s,pi,3);{const allies=boardCreatures(s,pi);if(allies.length){const t=allies[randInt(s,allies.length)].c;t.atk+=1;t.hp+=1;t.maxHp+=1}}log(s,`${p.name}: Rootmend.`);break;
  case 'gale':for(let slot=0;slot<5;slot++)if(s.players[foe].board[slot])damageCreature(s,foe,slot,1);log(s,`${p.name}: Tailwind — 1 to all enemies.`);break;
  case 'stone':p.heroShield+=3;log(s,`${p.name}: Aegis Wall — +3 shield.`);break;
  case 'star':p.energy+=1;draw(s,pi,1);log(s,`${p.name}: Starlight — +1 energy, draw.`);break;
  case 'venom':{const t=boardCreatures(s,foe);if(t.length){const x=t[randInt(s,t.length)];x.c.poisoned=true;damageCreature(s,foe,x.slot,1)}else damageHero(s,foe,1);log(s,`${p.name}: Saint’s Kiss.`);break}
  case 'noct':damageHero(s,foe,2);healHero(s,pi,2);log(s,`${p.name}: Snuff — 2 damage, heal 2.`);break;
  default:damageHero(s,foe,1);
 }
 checkWinner(s);return{ok:true}}
export function endTurn(s){if(s.winner!==null)return;
 // thaw: frozen creatures of the player who just played stay frozen through their turn, then thaw
 for(const {c} of boardCreatures(s,s.active))c.frozen=false;
 s.active=1-s.active;if(s.active===0)s.turn++;
 const p=s.players[s.active];
 p.maxEnergy=Math.min(10,p.maxEnergy+1);p.energy=p.maxEnergy;p.powerUsed=false;p.cardsPlayed=0;
 for(const {c} of boardCreatures(s,s.active)){c.exhausted=c.frozen;c.justPlayed=false}
 draw(s,s.active,1+(p.relicDrawPerTurn||0));
 log(s,`— Turn ${s.turn}: ${p.name} (${p.life} life, ${p.energy}⚡) —`);checkWinner(s)}
export function checkWinner(s){if(s.winner!==null)return s.winner;
 if(s.players[0].life<=0)s.winner=1;else if(s.players[1].life<=0)s.winner=0;return s.winner}
export function loadPuzzle(puzzle){const s={turn:1,active:0,winner:null,log:[],rngState:99,mode:'puzzle',events:[],
 players:[mkPlayer({life:20,power:'ember',name:'You'}),mkPlayer({life:puzzle.enemyLife,power:'stone',name:'Puzzle Keeper'})]};
 const P=s.players[0],E=s.players[1];P.maxEnergy=puzzle.energy;P.energy=puzzle.energy;
 P.hand=[...(puzzle.hand||[])];P.deck=[...(puzzle.deck||[])].reverse();
 (puzzle.board||[]).forEach(([id,atk,hp],i)=>{const inst=makeInstance(s,id,0);inst.atk=atk;inst.hp=hp;inst.maxHp=hp;inst.exhausted=false;inst.justPlayed=false;inst.shield=false;P.board[i]=inst});
 (puzzle.enemyBoard||[]).forEach(([id,atk,hp],i)=>{const inst=makeInstance(s,id,1);inst.atk=atk;inst.hp=hp;inst.maxHp=hp;inst.exhausted=false;inst.justPlayed=false;inst.shield=false;E.board[i]=inst});
 log(s,`Puzzle: ${puzzle.name}. ${puzzle.hint}`);return s}
export function cloneState(s){return structuredClone(s)}
export {clamp};
