// Champions, relics, campaign road, puzzles, draft — 8 champions, 12 relics,
// 40 campaign stages, 12 puzzles, 6 modes.
import {CARDS,cardsOfSuit} from './data.js';
export const MODES=[
 {id:'campaign',name:'Lantern Road',icon:'🏮',desc:'40-stage campaign. Win stages, draft relics, light every lantern.'},
 {id:'quick',name:'Quick Duel',icon:'⚔',desc:'Pick any of 8 champions and duel at once.'},
 {id:'draft',name:'Lantern Draft',icon:'🃏',desc:'Pick 1 of 3, twenty times. Build a deck from nothing.'},
 {id:'daily',name:'Daily Seed',icon:'☀',desc:'One seeded duel per day — same for every traveller.'},
 {id:'puzzle',name:'Puzzle Duels',icon:'🧩',desc:'12 preset boards. Find lethal this turn.'},
 {id:'endless',name:'Endless Lanterns',icon:'♾',desc:'Survival waves. Heal a little, draft a relic, climb.'},
];
export const CHAMPIONS=[
 {id:'kael',name:'Kael the Kilnkeeper',suits:['ember','stone'],life:30,power:'ember',powerName:'Kiln Spark',powerText:'2⚡ Deal 2 to the enemy hero.',diff:0.55,aggro:0.8,hue:18,sigil:'flame',lines:['The kiln is hungry tonight.','Ashes make the best soil.','Feel that? That is your lantern guttering.']},
 {id:'mira',name:'Mira of the Moonpool',suits:['tide','star'],life:30,power:'tide',powerName:'Moonpool',powerText:'2⚡ Draw a card.',diff:0.7,aggro:0.4,hue:200,sigil:'wave',lines:['The tide always returns.','I have seen this duel in the pool already.','Patience. The water is patient.']},
 {id:'bram',name:'Bram Rootfather',suits:['grove','stone'],life:34,power:'grove',powerName:'Rootmend',powerText:'2⚡ Restore 3 life, +1/+1 to a random ally.',diff:0.6,aggro:0.35,hue:110,sigil:'leaf',lines:['Roots hold, little lantern.','The forest was old before your road.','Grow. Or be compost.']},
 {id:'sora',name:'Sora Skyrunner',suits:['gale','ember'],life:28,power:'gale',powerName:'Tailwind',powerText:'2⚡ Deal 1 to all enemy creatures.',diff:0.75,aggro:0.9,hue:265,sigil:'wind',lines:['Too slow!','The storm does not knock.','Catch me if the wind lets you.']},
 {id:'petra',name:'Petra the Unmoved',suits:['stone','grove'],life:36,power:'stone',powerName:'Aegis Wall',powerText:'2⚡ Gain 3 hero shield.',diff:0.65,aggro:0.3,hue:38,sigil:'mountain',lines:['I have outlasted sieges.','Strike the mountain. See what breaks.','Still here. Still standing.']},
 {id:'astra',name:'Astra Starweaver',suits:['star','tide'],life:30,power:'star',powerName:'Starlight',powerText:'2⚡ Gain 1 energy and draw a card.',diff:0.85,aggro:0.55,hue:48,sigil:'star',lines:['Your constellation is… dimming.','I wove this ending hours ago.','Every star falls eventually.']},
 {id:'vesk',name:'Vesk the Venom Saint',suits:['grove','gale'],life:29,power:'venom',powerName:'Saint’s Kiss',powerText:'2⚡ Deal 1 to a random enemy creature; it is poisoned.',diff:0.8,aggro:0.65,hue:150,sigil:'fang',lines:['A small sting. A long prayer.','Mercy is just slower venom.','Kneel, and it will hurt less.']},
 {id:'noct',name:'Noct, Lantern Thief',suits:['star','ember'],life:32,power:'noct',powerName:'Snuff',powerText:'2⚡ Deal 2 to the enemy hero and heal 2.',diff:0.95,aggro:0.7,hue:285,sigil:'moon',lines:['Nice lantern. Mine now.','Darkness is just unlit opportunity.','You were never going to reach the end.']},
];
export const RELICS=[
 {id:'wax',name:'Everwax Candle',icon:'🕯',desc:'+6 starting life.',apply:p=>{p.life+=6;p.maxLife+=6}},
 {id:'oil',name:'Bright Oil',icon:'🪔',desc:'Start with +1 max energy.',apply:p=>{p.maxEnergy+=1;p.energy+=1}},
 {id:'wick',name:'Long Wick',icon:'🧵',desc:'Draw 2 extra cards at start.',apply:p=>{p.bonusDraw=(p.bonusDraw||0)+2}},
 {id:'glass',name:'Storm Glass',icon:'🔮',desc:'Your creatures enter with Shield.',apply:p=>{p.relicShield=true}},
 {id:'bell',name:'Dawn Bell',icon:'🔔',desc:'Your creatures have +1 attack.',apply:p=>{p.relicAtk=(p.relicAtk||0)+1}},
 {id:'root',name:'Heartroot',icon:'🌱',desc:'Your creatures have +1 health.',apply:p=>{p.relicHp=(p.relicHp||0)+1}},
 {id:'mirror',name:'Moon Mirror',icon:'🪞',desc:'Hero power costs 1 less.',apply:p=>{p.powerDiscount=1}},
 {id:'satchel',name:'Ember Satchel',icon:'🎒',desc:'Enemy hero takes 3 at duel start.',apply:(p,e)=>{e.life-=3}},
 {id:'compass',name:'Star Compass',icon:'🧭',desc:'Draw a card each turn you play 2+ cards. (simplified: +1 card/turn)',apply:p=>{p.relicDrawPerTurn=1}},
 {id:'mantle',name:'Stone Mantle',icon:'🧥',desc:'+10 hero shield at start.',apply:p=>{p.heroShield=(p.heroShield||0)+10}},
 {id:'flute',name:'Gale Flute',icon:'🎶',desc:'Your creatures have Swift.',apply:p=>{p.relicSwift=true}},
 {id:'seed',name:'World Seed',icon:'🌰',desc:'+4 life, +1 energy, draw 1.',apply:p=>{p.life+=4;p.maxLife+=4;p.maxEnergy+=1;p.energy+=1;p.bonusDraw=(p.bonusDraw||0)+1}},
];
const REGIONS=['Ember Ford','Mistwater','Briar Hollow','Gale Steps','Granite Gate','Starfall Field','Ashen Market','Moonpool','Thicket Deep','Storm Spire'];
export const CAMPAIGN=Array.from({length:40},(_,i)=>({stage:i+1,name:`${REGIONS[i%10]} ${['I','II','III','IV'][Math.floor(i/10)]}`,
 champion:CHAMPIONS[i%8].id,lifeBonus:Math.floor(i/4)*2,deckPower:1+Math.floor(i/8),
 desc:i===39?'The last lantern. Noct waits in the dark.':`Stage ${i+1} of the Lantern Road.`}));
export function buildDeck(suits,rng,power=1){ // 30 cards from champion suits (+ neutrals via star)
 const pool=suits.flatMap(s=>cardsOfSuit(s));const deck=[];
 // curve-weighted: 2 copies of cheap, 1 of expensive, scaled by power
 for(const c of pool){const copies=c.cost<=3?2:1;for(let i=0;i<copies;i++)deck.push(c.id)}
 rng.shuffle(deck);
 // prefer stronger cards at higher power: sort slice by cost weight then shuffle
 const picked=deck.slice(0,30);
 if(power>1){const strong=pool.filter(c=>c.cost>=5).map(c=>c.id);for(let i=0;i<Math.min(power*2,6);i++)picked[i]=strong[rng.int(strong.length)]}
 return rng.shuffle(picked);
}
export function playerDeck(rng){return buildDeck(['ember','tide','grove'],rng,1)}
export function draftChoices(rng,pick){const suits=['ember','tide','grove','gale','stone','star'];
 return Array.from({length:3},()=>{const s=suits[rng.int(6)];const pool=cardsOfSuit(s);
  // weight toward mid curve, occasional legendary
  const roll=rng();const c=roll<0.06?pool[13]:roll<0.2?pool[rng.range(8,12)]:pool[rng.range(0,9)];return c.id})}
// 12 lethal puzzles: setup applied by engine.loadPuzzle. solution = description for tests/UI hint.
export const PUZZLES=[
 {id:1,name:'First Spark',hint:'Your board already has lethal.',enemyLife:6,energy:3,hand:[],board:[['ember-4',4,3],['ember-2',3,2]],enemyBoard:[],solution:'Attack face twice (4+3).'},
 {id:2,name:'Swift Justice',hint:'Something in hand can attack at once.',enemyLife:5,energy:4,hand:['gale-0','ember-2'],board:[['tide-2',3,2]],enemyBoard:[],solution:'Play Swift 2/1, attack 3+2.'},
 {id:3,name:'Burn the Gate',hint:'Spells go over the wall.',enemyLife:6,energy:6,hand:['ember-5','ember-5'],board:[],enemyBoard:[['stone-6',3,5]],solution:'Two 3-damage spells to the face.'},
 {id:4,name:'Venom Kiss',hint:'Venom kills anything it touches.',enemyLife:5,energy:3,hand:['ember-0'],board:[['star-9',3,3],['ember-2',3,2]],enemyBoard:[['stone-10',4,8]],solution:'Venom creature kills the Guard, play Swift 2/1, swing 3+2.'},
 {id:5,name:'Rally the Road',hint:'Rally makes small things lethal.',enemyLife:12,energy:5,hand:['grove-8'],board:[['ember-2',3,2],['tide-2',3,2],['gale-2',3,2]],enemyBoard:[],solution:'Rally +2/+2 to all, attack 5+5+5.'},
 {id:6,name:'Starfall',hint:'Clear the Guards, then swing.',enemyLife:8,energy:9,hand:['star-11'],board:[['star-7',5,4],['ember-7',5,4]],enemyBoard:[['stone-6',3,5],['grove-6',3,5]],solution:'Supernova clears both Guards, attack 5+5.'},
 {id:7,name:'Frozen Gate',hint:'A frozen Guard still guards… unless it dies.',enemyLife:6,energy:6,hand:['tide-11'],board:[['ember-4',4,3],['gale-4',4,3]],enemyBoard:[['stone-6',3,3]],solution:'Deluge kills the wounded Guard, swing 4+4.'},
 {id:8,name:'Echo Chamber',hint:'Death is not the end.',enemyLife:9,energy:8,hand:['star-5'],deck:['ember-5','gale-5'],board:[['ember-9',6,5]],enemyBoard:[],solution:'Draw 2 with Star spell, find burn, swing 6.'},
 {id:9,name:'Drain the Saint',hint:'You must survive the swing back — no, end it now.',enemyLife:8,energy:10,hand:['ember-11'],board:[['ember-12',8,7]],enemyBoard:[['stone-1',1,3]],solution:'Solar Flare removes the Guard, swing 8.'},
 {id:10,name:'Tailwind',hint:'Bounce the wall away.',enemyLife:7,energy:6,hand:['gale-8'],board:[['gale-7',5,4],['ember-2',3,2]],enemyBoard:[['stone-10',4,8]],solution:'Bounce the Guard, attack 5+3.'},
 {id:11,name:'Kiln Heart',hint:'The legendary ends arguments.',enemyLife:11,energy:10,hand:['ember-13'],board:[],enemyBoard:[],solution:'Heart of the Kiln has Swift+Guard — 11 attack face.'},
 {id:12,name:'Last Lantern',hint:'Everything you have learned, in one turn.',enemyLife:12,energy:10,hand:['ember-5','gale-0'],board:[['star-9',6,5],['ember-4',4,3]],enemyBoard:[['stone-6',3,5]],solution:'Spell + hero power kill the Guard, play Swift, swing 6+4+2.'},
];
export const TITLE='LANTERNFALL DUEL';
export const COUNTS={cards:84,suits:6,champions:8,modes:6,relics:12,stages:40,puzzles:12,keywords:12};
