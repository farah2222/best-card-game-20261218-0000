// Synthesized WebAudio SFX + ambient pad — no audio files, no network.
let ctx=null,muted=false,ambientNodes=null;
export function setMuted(m){muted=m;if(m)stopAmbient()}
export function isMuted(){return muted}
function ac(){if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)()}catch{return null}}
 if(ctx.state==='suspended')ctx.resume();return ctx}
function tone(freq,dur=0.15,type='sine',gain=0.12,slide=0){if(muted)return;const a=ac();if(!a)return;
 const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=freq;
 if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),a.currentTime+dur);
 g.gain.setValueAtTime(gain,a.currentTime);g.gain.exponentialRampToValueAtTime(0.0001,a.currentTime+dur);
 o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+dur)}
export const sfx={
 play(){tone(392,.12,'triangle',.1);setTimeout(()=>tone(587,.14,'triangle',.09),60)},
 spell(){tone(880,.25,'sine',.1,-500);tone(1320,.2,'sine',.05,-700)},
 attack(){tone(160,.18,'sawtooth',.12,-80)},
 hurt(){tone(110,.25,'square',.1,-40)},
 heal(){tone(523,.2,'sine',.08);setTimeout(()=>tone(784,.25,'sine',.08),90)},
 death(){tone(300,.35,'triangle',.1,-220)},
 win(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.35,'triangle',.11),i*130))},
 lose(){[392,330,262,196].forEach((f,i)=>setTimeout(()=>tone(f,.4,'triangle',.1),i*160))},
 click(){tone(660,.05,'sine',.05)},draw(){tone(740,.07,'sine',.05,200)},
 power(){tone(440,.2,'triangle',.1,440)},
};
export function startAmbient(){if(muted||ambientNodes)return;const a=ac();if(!a)return;
 const g=a.createGain();g.gain.value=0.018;g.connect(a.destination);
 const oscs=[110,164.8,220].map(f=>{const o=a.createOscillator();o.type='sine';o.frequency.value=f;o.connect(g);o.start();return o});
 ambientNodes={g,oscs}}
export function stopAmbient(){if(!ambientNodes)return;ambientNodes.oscs.forEach(o=>{try{o.stop()}catch{}});
 ambientNodes.g.disconnect();ambientNodes=null}
