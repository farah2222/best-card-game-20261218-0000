// Seeded RNG (mulberry32) — deterministic duels, daily seeds and screenshots.
export function hashSeed(str){let h=2166136261;for(let i=0;i<String(str).length;i++){h^=String(str).charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
export function makeRng(seed){let a=(typeof seed==='string'?hashSeed(seed):seed>>>0)||1;const rng=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};rng.int=n=>Math.floor(rng()*n);rng.range=(lo,hi)=>lo+rng.int(hi-lo+1);rng.pick=arr=>arr[rng.int(arr.length)];rng.shuffle=arr=>{for(let i=arr.length-1;i>0;i--){const j=rng.int(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};rng.chance=p=>rng()<p;return rng}
export const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
