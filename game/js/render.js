// Procedural art: every card face and champion portrait is drawn from shapes —
// no image files, no network. Deterministic from the card/champion name.
import {SUITS,RARITY_COLOR} from './data.js';
import {makeRng,hashSeed} from './rng.js';
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const suitOf=id=>SUITS.find(s=>s.id===id)||SUITS[0];
export function cardArt(card){const suit=suitOf(card.suit);const rng=makeRng(hashSeed(card.name));
 const stars=Array.from({length:16},()=>`<circle cx="${(rng()*100).toFixed(1)}" cy="${(rng()*55).toFixed(1)}" r="${(0.6+rng()*1.1).toFixed(1)}" fill="#fff" opacity="${(0.35+rng()*0.6).toFixed(2)}"/>`).join('');
 const peaks=Array.from({length:4},(_,i)=>{const x=i*28-8,h=34+rng()*30;
  return `<polygon points="${x},100 ${x+17},${100-h} ${x+36},100" fill="${suit.c2}" opacity="${0.5+i*0.13}"/>`}).join('');
 const moonX=18+rng()*64,moonY=14+rng()*20;
 // lantern-bearer silhouette: hooded figure holding a glowing lantern
 const fx=34+rng()*30,lanternX=fx+20,lanternY=44+rng()*10;
 const figure=card.kind==='spell'
  ?`<circle cx="50" cy="46" r="17" fill="none" stroke="${suit.accent}" stroke-width="2.4" opacity=".9"/>
    <circle cx="50" cy="46" r="10" fill="${suit.c1}" opacity=".75"/>
    ${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<line x1="${50+Math.cos(a)*20}" y1="${46+Math.sin(a)*20}" x2="${50+Math.cos(a)*27}" y2="${46+Math.sin(a)*27}" stroke="${suit.accent}" stroke-width="2.4"/>`}).join('')}`
  :`<ellipse cx="${fx}" cy="72" rx="15" ry="20" fill="#14102a"/>
    <circle cx="${fx}" cy="47" r="10.5" fill="#14102a"/>
    <polygon points="${fx-11},44 ${fx},30 ${fx+11},44" fill="#14102a"/>
    <circle cx="${fx-3.5}" cy="47" r="1.7" fill="${suit.accent}"/><circle cx="${fx+3.5}" cy="47" r="1.7" fill="${suit.accent}"/>
    <line x1="${fx+9}" y1="62" x2="${lanternX}" y2="${lanternY+4}" stroke="#14102a" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="${lanternX}" cy="${lanternY}" r="13" fill="${suit.c1}" opacity=".35"/>
    <rect x="${lanternX-5}" y="${lanternY-7}" width="10" height="14" rx="4.5" fill="#ffd166" stroke="#8a5a1d"/>`;
 return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="g${hashSeed(card.id)%9973}" x1="0" y1="0" x2="0" y2="1">
 <stop offset="0" stop-color="${suit.c1}"/><stop offset="1" stop-color="${suit.c2}"/></linearGradient></defs>
 <rect width="100" height="100" fill="url(#g${hashSeed(card.id)%9973})"/>${stars}
 <circle cx="${moonX}" cy="${moonY}" r="8" fill="#fff7d6" opacity=".9"/>
 <circle cx="${moonX+3.4}" cy="${moonY-2}" r="6.6" fill="${suit.c1}" opacity=".55"/>${peaks}${figure}
 <text x="88" y="90" font-size="17" fill="${suit.accent}" opacity=".85" text-anchor="middle">${suit.glyph}</text></svg>`}
export function cardHTML(card,opts={}){const suit=suitOf(card.suit);
 const atk=opts.atk??card.atk,hp=opts.hp??card.hp;
 const badges=[opts.shield?'🛡':'',opts.poisoned?'☠':''].join('');
 return `<button class="card ${opts.cls||''}" ${opts.attrs||''} title="${esc(card.name)} — ${esc(card.text)}">
  <span class="art">${cardArt(card)}</span><span class="veil"></span>
  <span class="cost">${card.cost}</span><span class="cname">${esc(card.name)}</span>
  <span class="suit">${suit.glyph} ${suit.name} · ${card.kind}</span>
  ${badges?`<span class="badge">${badges}</span>`:''}
  ${opts.frozen?'<span class="frozen-veil">❄</span>':''}
  <span class="ctext">${esc(card.text)}</span>
  ${card.kind==='creature'?`<span class="atk">${atk}</span><span class="hp ${opts.hurt?'hurt':''}">${hp}</span>`:''}
  <span class="gem" style="background:${RARITY_COLOR[card.rarity]}"></span></button>`}
export function portraitSVG(champ,size=84){const rng=makeRng(hashSeed(champ.name));
 const sigils={flame:'M50 18 Q66 40 58 56 Q50 66 42 56 Q34 40 50 18',wave:'M22 62 Q36 44 50 62 Q64 80 78 62 L78 76 L22 76 Z',
  leaf:'M50 16 Q76 34 66 62 Q56 80 34 74 Q24 42 50 16',wind:'M20 40 Q52 22 76 38 Q84 52 68 54 Q58 44 66 38 M18 62 Q48 48 74 60',
  mountain:'M16 78 L42 30 L56 54 L66 38 L86 78 Z',star:'M50 14 L58 40 L86 40 L63 56 L72 84 L50 66 L28 84 L37 56 L14 40 L42 40 Z',
  fang:'M34 20 Q40 58 50 82 Q60 58 66 20 Q50 30 34 20',moon:'M64 16 A38 38 0 1 0 64 84 A30 30 0 1 1 64 16'};
 return `<svg class="portrait" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${esc(champ.name)}">
 <defs><radialGradient id="p${hashSeed(champ.id)%9973}" cx=".5" cy=".38" r=".85">
 <stop offset="0" stop-color="hsl(${champ.hue},72%,46%)"/><stop offset="1" stop-color="hsl(${champ.hue},65%,15%)"/></radialGradient></defs>
 <rect width="100" height="100" fill="url(#p${hashSeed(champ.id)%9973})"/>
 ${Array.from({length:10},()=>`<circle cx="${(rng()*100).toFixed(0)}" cy="${(rng()*60).toFixed(0)}" r="1.2" fill="#fff" opacity=".7"/>`).join('')}
 <path d="${sigils[champ.sigil]||sigils.star}" fill="hsl(${champ.hue},90%,78%)" opacity=".92"/>
 <circle cx="38" cy="86" r="4" fill="#ffd166"/><circle cx="62" cy="86" r="4" fill="#ffd166"/></svg>`}
export function heroPortrait(name,hue,size=76){return portraitSVG({id:name,name,hue,sigil:'star'},size)}
