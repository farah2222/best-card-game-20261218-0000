// LANTERNFALL DUEL test suite — node tests/run.mjs
import {CARDS,SUITS,KEYWORDS,CARD_BY_ID,cardsOfSuit} from '../game/js/data.js';
import {CHAMPIONS,RELICS,CAMPAIGN,PUZZLES,MODES,COUNTS,buildDeck,playerDeck,draftChoices} from '../game/js/modes.js';
import {createDuel,playCard,attack,endTurn,useHeroPower,loadPuzzle,cloneState,boardCreatures,legalAttackTargets,canPlay,damageCreature} from '../game/js/engine.js';
import {aiTakeTurn,simulateDuel} from '../game/js/ai.js';
import {makeRng} from '../game/js/rng.js';
let pass=0,fail=0;const ok=(cond,name)=>{if(cond)pass++;else{fail++;console.log('FAIL:',name)}};
const eq=(a,b,name)=>ok(a===b,`${name} (${a} !== ${b})`);
// --- content counts (title/README claims) ---
eq(CARDS.length,84,'84 cards');eq(SUITS.length,6,'6 suits');eq(CHAMPIONS.length,8,'8 champions');
eq(MODES.length,6,'6 modes');eq(RELICS.length,12,'12 relics');eq(CAMPAIGN.length,40,'40 stages');
eq(PUZZLES.length,12,'12 puzzles');eq(Object.keys(KEYWORDS).length,12,'12 keywords');
eq(COUNTS.cards,CARDS.length,'COUNTS.cards matches');eq(COUNTS.champions,CHAMPIONS.length,'COUNTS.champions');
for(const s of SUITS){eq(cardsOfSuit(s.id).length,14,`14 ${s.id} cards`);
 ok(cardsOfSuit(s.id).some(c=>c.rarity==='Legendary'),`${s.id} has legendary`);
 ok(cardsOfSuit(s.id).filter(c=>c.kind==='spell').length===3,`${s.id} has 3 spells`)}
eq(new Set(CARDS.map(c=>c.name)).size,84,'all card names unique');
eq(new Set(CARDS.map(c=>c.id)).size,84,'all card ids unique');
for(const k of Object.keys(KEYWORDS))ok(CARDS.some(c=>c.keywords.includes(k)),`keyword ${k} appears on a card`);
for(const c of CARDS){ok(c.cost>=1&&c.cost<=9,`${c.name} cost in range`);
 if(c.kind==='creature')ok(c.atk>0&&c.hp>0,`${c.name} has atk/hp`);
 if(c.kind==='spell')ok(!!c.effect,`${c.name} has effect`);
 ok(c.text.length>3,`${c.name} has rules text`)}
for(const ch of CHAMPIONS){ok(ch.lines.length>=3,`${ch.name} speech lines`);ok(ch.suits.length===2,`${ch.name} two suits`)}
eq(new Set(CAMPAIGN.map(c=>c.stage)).size,40,'campaign stages unique');
for(const r of RELICS)ok(typeof r.apply==='function',`relic ${r.name} apply`);
// --- decks & draft ---
for(const ch of CHAMPIONS){const d=buildDeck(ch.suits,makeRng(3));eq(d.length,30,`${ch.name} deck 30`);
 ok(d.every(id=>CARD_BY_ID[id]),`${ch.name} deck ids valid`)}
eq(playerDeck(makeRng(1)).length,30,'player deck 30');
for(let seed=0;seed<20;seed++){const ch=draftChoices(makeRng(seed),seed);eq(ch.length,3,'draft offers 3');
 ok(ch.every(id=>CARD_BY_ID[id]),'draft ids valid')}
// --- determinism ---
const mk=seed=>createDuel({seed,player:{deck:playerDeck(makeRng(seed)),power:'ember',name:'You'},
 enemy:{deck:buildDeck(CHAMPIONS[0].suits,makeRng(seed+9)),power:'ember',name:'Kael',life:30}});
const a=mk(42),b=mk(42);
eq(JSON.stringify(a.players[0].hand),JSON.stringify(b.players[0].hand),'same seed same hand');
eq(a.players[0].hand.length,4,'player starts 4');eq(a.players[1].hand.length,5,'enemy starts 5');
eq(a.players[0].energy,1,'start energy 1');
// --- keyword mechanics ---
function freshDuel(){const s=createDuel({seed:5,player:{deck:Array(20).fill('ember-2'),power:'ember',name:'You'},
 enemy:{deck:Array(20).fill('tide-2'),power:'tide',name:'Foe',life:30}});
 s.players[0].energy=10;s.players[0].maxEnergy=10;return s}
{const s=freshDuel();s.players[0].hand=['ember-0'];playCard(s,0,0);
 const c=s.players[0].board.find(Boolean);ok(c&&!c.exhausted,'Swift can attack at once')}
{const s=freshDuel();s.players[0].hand=['ember-2'];playCard(s,0,0);
 const c=s.players[0].board.find(Boolean);ok(c.exhausted,'non-Swift has summoning sickness')}
{const s=freshDuel();s.players[0].hand=['ember-1'];playCard(s,0,0);
 const targets=legalAttackTargets(s,1);ok(targets.length===1&&targets[0].slot!==undefined,'Guard must be attacked first')}
{const s=freshDuel();s.players[0].hand=['stone-6'];playCard(s,0,0);const slot=s.players[0].board.findIndex(Boolean);
 const c=s.players[0].board[slot];ok(c.shield,'Shield present');damageCreature(s,0,slot,3);
 eq(c.hp,c.maxHp,'Shield negates first damage');ok(!c.shield,'Shield consumed')}
{const s=freshDuel();s.players[0].hand=['star-9'];playCard(s,0,0); // Venom+Drain
 const slot=s.players[0].board.findIndex(Boolean);s.players[0].board[slot].exhausted=false;
 s.players[1].hand=['stone-10'];s.players[1].energy=10;playCard(s,1,0);
 const eslot=s.players[1].board.findIndex(Boolean);attack(s,0,slot,{side:1,slot:eslot});
 ok(!s.players[1].board[eslot],'Venom destroys damaged creature')}
{const s=freshDuel();const before=s.players[0].hand.length;s.players[0].hand=['tide-5'];
 s.players[1].hand=['ember-2'];s.players[1].energy=10;playCard(s,1,0);
 const eslot=s.players[1].board.findIndex(Boolean);const r=playCard(s,0,0,{side:1,slot:eslot});
 ok(r.ok,'freeze spell plays');const foe=s.players[1].board[eslot];
 ok(!foe||foe.frozen,'Freeze applied (or creature died)')}
{const s=freshDuel();s.players[0].life=20;s.players[0].hand=['grove-3'];playCard(s,0,0);
 ok(s.players[0].life>=20,'Heal keyword does not hurt');}
{const s=freshDuel();s.players[0].hand=['ember-5'];const foeLife=s.players[1].life;
 playCard(s,0,0,{side:1,hero:true});eq(s.players[1].life,foeLife-3,'damage spell to face = 3')}
{const s=freshDuel();s.players[0].hand=['gale-8'];s.players[1].hand=['stone-10'];s.players[1].energy=10;
 playCard(s,1,0);const eslot=s.players[1].board.findIndex(Boolean);
 playCard(s,0,0,{side:1,slot:eslot});ok(!s.players[1].board[eslot],'Bounce removes creature');
 ok(s.players[1].hand.includes('stone-10'),'Bounce returns to hand')}
{const s=freshDuel();s.players[0].hand=['grove-8'];s.players[0].hand.push('ember-2');
 playCard(s,0,1);const slot=s.players[0].board.findIndex(Boolean);const atkBefore=s.players[0].board[slot].atk;
 playCard(s,0,0);eq(s.players[0].board[slot].atk,atkBefore+2,'Rally-all spell +2 attack')}
// hero powers all 8
for(const ch of CHAMPIONS){const s=freshDuel();s.players[0].power=ch.power;s.players[0].energy=10;
 const r=useHeroPower(s,0);ok(r.ok,`hero power ${ch.powerName} works`);
 ok(!useHeroPower(s,0).ok,'hero power once per turn')}
// energy curve + fatigue
{const s=freshDuel();s.players[0].maxEnergy=1;s.players[0].energy=1;endTurn(s);eq(s.active,1,'turn passes');endTurn(s);
 eq(s.players[0].maxEnergy,2,'energy grows');eq(s.turn,2,'turn counter')}
{const s=freshDuel();s.players[0].deck=[];const life=s.players[0].life;endTurn(s);endTurn(s);
 ok(s.players[0].life<life,'fatigue damages')}
// relics apply
for(const r of RELICS){const s=createDuel({seed:2,player:{deck:playerDeck(makeRng(2)),power:'ember',name:'You'},
 enemy:{deck:playerDeck(makeRng(3)),power:'tide',name:'Foe'},relics:[r],applyRelics:true});
 ok(s.players[0].life>0,`relic ${r.name} duel starts`)}
// --- puzzles: brute-force search for lethal this turn ---
function puzzleSolvable(puzzle){const start=loadPuzzle(puzzle);let nodes=0;
 function search(s,depth){if(s.winner===0)return true;if(depth===0||s.winner!==null)return false;
  if(++nodes>60000)return false;const p=s.players[0];const actions=[];
  p.hand.forEach((id,i)=>{if(!canPlay(s,0,i).ok)return;const c=CARD_BY_ID[id];
   if(c.kind==='creature')actions.push(st=>playCard(st,0,i));
   else if(c.target==='none')actions.push(st=>playCard(st,0,i));
   else{actions.push(st=>playCard(st,0,i,{side:1,hero:true}));
    for(let slot=0;slot<5;slot++){actions.push(st=>playCard(st,0,i,{side:1,slot}));
     actions.push(st=>playCard(st,0,i,{side:0,slot}))}}});
  boardCreatures(s,0).filter(x=>!x.c.exhausted&&!x.c.frozen).forEach(x=>{
   for(const t of legalAttackTargets(s,0))actions.push(st=>attack(st,0,x.slot,t))});
  if(!p.powerUsed&&p.energy>=2)actions.push(st=>useHeroPower(st,0));
  for(const act of actions){const copy=cloneState(s);const r=act(copy);
   if(r&&r.ok===false)continue;if(search(copy,depth-1))return true}
  return false}
 return search(start,9)}
for(const pz of PUZZLES)ok(puzzleSolvable(pz),`puzzle ${pz.id} ${pz.name} solvable`);
// --- full simulated duels: every champion, several seeds ---
let finished=0,total=0;
for(const ch of CHAMPIONS)for(const seed of[1,7,13]){total++;
 const s=simulateDuel(()=>createDuel({seed,player:{deck:playerDeck(makeRng(seed)),power:'ember',name:'You'},
  enemy:{deck:buildDeck(ch.suits,makeRng(seed+4)),power:ch.power,name:ch.name,life:ch.life}}),
  {diff:0.75,aggro:0.6},ch,80);
 if(s.winner!==null)finished++;ok(s.turn<=81,`duel vs ${ch.name} seed ${seed} terminates`)}
eq(finished,total,'all simulated duels finish with a winner');
// AI never makes illegal board state
{const s=mk(11);for(let i=0;i<30&&s.winner===null;i++){aiTakeTurn(s,CHAMPIONS[i%8]);
  for(const p of s.players){ok(p.board.length===5,'board always 5 slots');
   ok(p.hand.length<=10,'hand cap');ok(p.energy>=0,'energy never negative')}}}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail?1:0);
