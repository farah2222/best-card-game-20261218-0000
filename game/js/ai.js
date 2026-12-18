// Champion AI: curve-out plays, value trades, lethal detection, personality via
// aggression + difficulty (mistake rate). Uses only legal engine moves.
import {CARD_BY_ID} from './data.js';
import {playCard,attack,useHeroPower,legalAttackTargets,boardCreatures,guardsOf,endTurn,nextRand,canPlay} from './engine.js';
function bestSpellTarget(s,pi,c){const foe=1-pi;
 if(c.target==='enemy'||c.target==='any'){const enemies=boardCreatures(s,foe);
  if(c.effect.type==='damage'||c.effect.type==='freezeDamage'){
   if(s.players[foe].life<=c.effect.amount)return{side:foe,hero:true};
   const killable=enemies.filter(x=>x.c.hp<=c.effect.amount).sort((a,b)=>b.c.atk-a.c.atk)[0];
   if(killable)return{side:foe,slot:killable.slot};
   const guard=guardsOf(s,foe)[0];if(guard)return{side:foe,slot:guard.slot};
   if(c.target==='any')return{side:foe,hero:true};
   return enemies[0]?{side:foe,slot:enemies[0].slot}:null}
  if(c.effect.type==='bounce'){const big=enemies.sort((a,b)=>(b.c.atk+b.c.hp)-(a.c.atk+a.c.hp))[0];
   return big?{side:foe,slot:big.slot}:null}
  return enemies[0]?{side:foe,slot:enemies[0].slot}:null}
 if(c.target==='ally'){const allies=boardCreatures(s,pi).sort((a,b)=>b.c.atk-a.c.atk)[0];
  return allies?{side:pi,slot:allies.slot}:null}
 return null}
export function aiTakeTurn(s,champion={diff:0.7,aggro:0.5}){const pi=s.active;let guard=0;
 const mistake=()=>nextRand(s)>(champion.diff??0.7);
 while(s.winner===null&&guard++<40){const p=s.players[pi];
  // play the most expensive affordable card (curve out), sometimes a mistake
  const playable=p.hand.map((id,i)=>({id,i,c:CARD_BY_ID[id]})).filter(x=>canPlay(s,pi,x.i).ok)
   .filter(x=>x.c.kind==='creature'||x.c.target!=='ally'||boardCreatures(s,pi).length)
   .sort((a,b)=>b.c.cost-a.c.cost);
  let acted=false;
  for(const cand of playable){if(mistake()&&nextRand(s)<0.4)continue;
   const target=cand.c.kind==='spell'?bestSpellTarget(s,pi,cand.c):null;
   if(cand.c.kind==='spell'&&cand.c.target&&cand.c.target!=='none'&&!target)continue;
   // hold pure face burn unless lethal or late
   if(cand.c.kind==='spell'&&target?.hero&&s.players[1-pi].life>cand.c.effect.amount&&s.turn<6&&boardCreatures(s,1-pi).length)continue;
   const r=playCard(s,pi,cand.i,target);if(r.ok){acted=true;break}}
  if(acted)continue;
  // hero power when energy would otherwise waste
  if(!p.powerUsed&&p.energy>=2&&(playable.length===0||p.energy>=6)){if(useHeroPower(s,pi).ok)continue}
  break}
 // attacks
 guard=0;
 while(s.winner===null&&guard++<20){const attackers=boardCreatures(s,pi).filter(x=>!x.c.exhausted&&!x.c.frozen&&x.c.atk>0);
  if(!attackers.length)break;const a=attackers[0];const targets=legalAttackTargets(s,pi);
  const foeLife=s.players[1-pi].life;
  const totalAtk=attackers.reduce((sum,x)=>sum+x.c.atk,0);
  let target=targets.find(t=>t.hero)||targets[0];
  if(!guardsOf(s,1-pi).length&&totalAtk<foeLife&&nextRand(s)>(champion.aggro??0.5)){
   // value trade: kill something and survive, or remove a big threat
   const trades=targets.filter(t=>!t.hero).map(t=>({t,def:s.players[1-pi].board[t.slot]}))
    .filter(x=>x.def.hp<=a.c.atk||x.def.atk>=5).sort((x,y)=>y.def.atk-x.def.atk);
   if(trades.length&&!mistake())target=trades[0].t}
  const r=attack(s,pi,a.slot,target);if(!r.ok){a.c.exhausted=true}}
 if(s.winner===null)endTurn(s);
 return s}
export function simulateDuel(createFn,champA,champB,maxTurns=60){const s=createFn();let n=0;
 while(s.winner===null&&n++<maxTurns*2)aiTakeTurn(s,s.active===0?champA:champB);
 return s}
