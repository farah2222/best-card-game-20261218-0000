// LANTERNFALL DUEL — all card data. 84 unique cards, 6 original suits, 12 keywords.
// Every name, suit and ability below is original to this game.
export const SUITS=[
 {id:'ember',name:'Ember',glyph:'♨',c1:'#ff9a3c',c2:'#7a1e12',accent:'#ffd166',motto:'Burn bright, fall brighter'},
 {id:'tide',name:'Tide',glyph:'≋',c1:'#39c2d7',c2:'#0b3556',accent:'#b8f1ff',motto:'The river remembers every stone'},
 {id:'grove',name:'Grove',glyph:'❧',c1:'#7ac74f',c2:'#173d1e',accent:'#e6ffb0',motto:'Roots hold what lanterns cannot'},
 {id:'gale',name:'Gale',glyph:'༄',c1:'#c9b8ff',c2:'#33235e',accent:'#ffffff',motto:'Catch the wind or be carried by it'},
 {id:'stone',name:'Stone',glyph:'⬢',c1:'#d9b380',c2:'#4a3421',accent:'#ffe8c2',motto:'The mountain does not hurry'},
 {id:'star',name:'Star',glyph:'✦',c1:'#ffe27a',c2:'#1d2450',accent:'#fff6c9',motto:'Every lantern was once a star'},
];
export const KEYWORDS={
 Guard:'Enemies must attack this first',Swift:'Can attack the turn it is played',
 Venom:'Destroys any creature it damages',Shield:'Negates the first damage it takes',
 Draw:'On play: draw cards',Heal:'On play: restore hero life',Burn:'On play: deal damage to the enemy hero',
 Freeze:'On play: freeze the strongest enemy',Rally:'On play: +1/+1 to other allies',
 Drain:'Heals your hero for damage dealt',Echo:'On death: return a copy to your hand',
 Surge:'On play: gain energy this turn',
};
// 14 names per suit × 6 suits = 84. Index = template slot (cost curve 1..9).
const NAMES={
 ember:['Cinder Imp','Ash Hound','Coal Sprite','Flame Dancer','Magma Brute','Kindling Hex','Ember Warden','Pyre Knight','Wildfire Song','Cinder Colossus','Obsidian Ram','Solar Flare','Ashen Phoenix','Heart of the Kiln'],
 tide:['Pond Skimmer','Mist Eel','Reef Sprite','Wave Dancer','Deep Current','Riptide Hex','Tide Warden','Coral Knight','Moonpool Song','Leviathan Pup','Pearl Guardian','Deluge','Abyssal Singer','Heart of the Deep'],
 grove:['Acorn Sprite','Briar Cub','Moss Sprite','Thorn Dancer','Old Rootback','Pollen Hex','Grove Warden','Bark Knight','Canopy Song','Thicket Titan','Stonefruit Ram','Verdant Bloom','Elder Treant','Heart of the Forest'],
 gale:['Dust Devil','Cloud Skimmer','Breeze Sprite','Storm Dancer','Cyclone Rider','Tailwind Hex','Gale Warden','Sky Knight','Thunder Song','Tempest Roc','Zephyr Guardian','Skyfall','Aurora Dancer','Heart of the Storm'],
 stone:['Pebble Golem','Quarry Hound','Flint Sprite','Rune Dancer','Granite Brute','Faultline Hex','Stone Warden','Iron Knight','Mountain Song','Basalt Colossus','Aegis Ram','Landslide','Ancient Monolith','Heart of the Mountain'],
 star:['Spark Sprite','Comet Pup','Nova Sprite','Orbit Dancer','Void Wanderer','Eclipse Hex','Star Warden','Astral Knight','Nebula Song','Celestial Titan','Moon Guardian','Supernova','Constellation','Heart of the Cosmos'],
};
// keyword pairs rotate so all 12 keywords appear across every suit
const KW_ROTATION=[['Swift','Burn'],['Guard','Shield'],['Venom','Drain'],['Draw','Freeze'],['Rally','Echo'],['Heal','Surge']];
const SPELL_EFFECTS={ // per suit: [slot5, slot8, slot11]
 ember:[{type:'damage',amount:3,target:'any'},{type:'aoe',amount:2,target:'none'},{type:'damage',amount:7,target:'any'}],
 tide:[{type:'freezeDamage',amount:2,target:'enemy'},{type:'draw',amount:3,target:'none'},{type:'aoeFreeze',amount:3,target:'none'}],
 grove:[{type:'healBuff',amount:3,target:'ally'},{type:'rallyAll',amount:2,target:'none'},{type:'healHeroDraw',amount:8,target:'none'}],
 gale:[{type:'damage',amount:2,target:'any',draw:1},{type:'bounce',amount:0,target:'enemy'},{type:'aoe',amount:4,target:'none'}],
 stone:[{type:'shieldBuff',amount:3,target:'ally'},{type:'shieldAll',amount:2,target:'none'},{type:'damage',amount:5,target:'any',shieldHero:5}],
 star:[{type:'draw',amount:2,target:'none',surge:1},{type:'damage',amount:4,target:'any',draw:1},{type:'nova',amount:5,target:'none'}],
};
const TEMPLATES=[ // cost, atk, hp, kind, rarity, keyword slots
 {cost:1,atk:2,hp:1,kind:'creature',rarity:'Common',kw:['Swift']},
 {cost:1,atk:1,hp:3,kind:'creature',rarity:'Common',kw:['Guard']},
 {cost:2,atk:3,hp:2,kind:'creature',rarity:'Common',kw:[]},
 {cost:2,atk:2,hp:3,kind:'creature',rarity:'Common',kw:[1]},
 {cost:3,atk:4,hp:3,kind:'creature',rarity:'Rare',kw:[0]},
 {cost:3,atk:0,hp:0,kind:'spell',rarity:'Rare',kw:[]},
 {cost:3,atk:3,hp:5,kind:'creature',rarity:'Rare',kw:['Guard','Shield']},
 {cost:4,atk:5,hp:4,kind:'creature',rarity:'Rare',kw:[1]},
 {cost:4,atk:0,hp:0,kind:'spell',rarity:'Epic',kw:[]},
 {cost:5,atk:6,hp:5,kind:'creature',rarity:'Epic',kw:[0,1]},
 {cost:5,atk:4,hp:8,kind:'creature',rarity:'Epic',kw:['Guard']},
 {cost:6,atk:0,hp:0,kind:'spell',rarity:'Epic',kw:[]},
 {cost:7,atk:8,hp:7,kind:'creature',rarity:'Epic',kw:[1,'Shield']},
 {cost:9,atk:11,hp:10,kind:'creature',rarity:'Legendary',kw:['Swift',0,'Guard']},
];
function spellText(e){const m={damage:`Deal ${e.amount} damage${e.draw?`. Draw ${e.draw}`:''}${e.shieldHero?`. Gain ${e.shieldHero} hero shield`:''}.`,
 aoe:`Deal ${e.amount} damage to all enemy creatures.`,freezeDamage:`Deal ${e.amount} damage and Freeze a creature.`,
 draw:`Draw ${e.amount} cards${e.surge?`. Gain ${e.surge} energy`:''}.`,aoeFreeze:`Deal ${e.amount} to all enemies and Freeze them.`,
 healBuff:`Restore ${e.amount} health to an ally and give it +${e.amount}/+${e.amount}.`,rallyAll:`Give all your creatures +${e.amount}/+${e.amount}.`,
 healHeroDraw:`Restore ${e.amount} life. Draw 2 cards.`,bounce:`Return an enemy creature to its owner's hand.`,
 shieldBuff:`Give an ally +${e.amount}/+${e.amount} and Shield.`,shieldAll:`Give all your creatures +0/+${e.amount} and Shield.`,
 nova:`Deal ${e.amount} to all enemy creatures. Draw 1.`};return m[e.type]||e.type}
export const CARDS=[];
SUITS.forEach((suit,si)=>{
 NAMES[suit.id].forEach((name,ti)=>{
  const t=TEMPLATES[ti],pair=KW_ROTATION[(si+ti)%6];
  const keywords=t.kw.map(k=>typeof k==='number'?pair[k]:k).filter((v,i,a)=>a.indexOf(v)===i);
  const effect=t.kind==='spell'?SPELL_EFFECTS[suit.id][ti===5?0:ti===8?1:2]:null;
  const kwText=keywords.map(k=>`${k}${k==='Draw'?' 1':k==='Heal'?' 3':k==='Burn'?' 2':k==='Surge'?' 1':''}`).join(' · ');
  CARDS.push({id:`${suit.id}-${ti}`,name,suit:suit.id,kind:t.kind,cost:t.cost,atk:t.atk,hp:t.hp,rarity:t.rarity,
   keywords,effect,target:effect?effect.target:null,
   text:t.kind==='spell'?spellText(effect):(kwText||'A lantern-bearer of the '+suit.name+' road.'),
   flavor:`“${suit.motto}.”`});
 });
});
export const CARD_BY_ID=Object.fromEntries(CARDS.map(c=>[c.id,c]));
export const RARITY_COLOR={Common:'#cfd8dc',Rare:'#4fc3f7',Epic:'#ba68c8',Legendary:'#ffb300'};
export function cardsOfSuit(suit){return CARDS.filter(c=>c.suit===suit)}
