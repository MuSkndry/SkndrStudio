// Every sound is made here in the browser, in one key (D), short and quiet. No audio files.
const SND=(()=>{
let ac=null,bus=null,on=false,last={};
const build=c=>{const out=c.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;const g=c.createGain();g.gain.value=1.7;g.connect(out);out.connect(c.destination);
  const n=c.sampleRate*.9|0,ir=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}
  const cv=c.createConvolver(),w=c.createGain();cv.buffer=ir;w.gain.value=.22;g.connect(cv);cv.connect(w);w.connect(out);
  const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;g.noise=nb;return g};
const env=(c,p,t,peak,a,d)=>{p.setValueAtTime(.0001,t);p.exponentialRampToValueAtTime(peak,t+a);p.exponentialRampToValueAtTime(.0001,t+a+d)};
const tone=(c,b,t,f0,f1,peak,a,d,type='sine')=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(c,g.gain,t,peak,a,d);o.connect(g);g.connect(b);o.start(t);o.stop(t+a+d+.02)};
const air=(c,b,t,f0,f1,peak,a,d,q=1.2)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b.noise;s.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);env(c,g.gain,t,peak,a,d);s.connect(f);f.connect(g);g.connect(b);s.start(t,Math.random()*.5);s.stop(t+a+d+.02)};
const bell=(c,b,t,f,p,d)=>{tone(c,b,t,f,f,p,.004,d);tone(c,b,t,f*2.76,f*2.76,p*.22,.002,d*.35)};
const FX={
 tap:(c,b,t)=>{tone(c,b,t,300,170,.34,.003,.07);air(c,b,t,2600,1800,.16,.001,.018)},
 card:(c,b,t,n=0)=>{tone(c,b,t,190,120,.3,.004,.09);air(c,b,t,1500,3200,.13,.03,.09);bell(c,b,t+.012,[587,659,740,880,988,1175][n%6],.05,.4)},
 swipe:(c,b,t)=>{air(c,b,t,700,2600,.26,.05,.13);tone(c,b,t+.1,420,300,.12,.003,.05)},
 open:(c,b,t)=>{air(c,b,t,260,3000,.34,.22,.24);tone(c,b,t,110,220,.2,.18,.3);[587,880,1175].forEach((f,i)=>bell(c,b,t+.2+i*.05,f,.075,.7))},
 close:(c,b,t)=>{air(c,b,t,2600,260,.28,.04,.26);tone(c,b,t+.2,200,110,.3,.004,.1)},
 draw:(c,b,t)=>{air(c,b,t,900,3400,.12,.12,.56,3);tone(c,b,t,147,294,.13,.1,.6,'triangle');tone(c,b,t+.68,150,62,.5,.004,.2);air(c,b,t+.68,2400,900,.16,.001,.03);[587,880,1480].forEach((f,i)=>bell(c,b,t+.72+i*.07,f,.07,1))},
 step:(c,b,t,n=0)=>{tone(c,b,t,260,160,.28,.003,.06);bell(c,b,t+.01,[440,587,740,880][n],.09,.45)},
 mode:(c,b,t,n=0)=>{air(c,b,t,n?2200:500,n?500:2200,.2,.1,.22);bell(c,b,t+.05,n?440:880,.08,.5)},
 count:(c,b,t,n=0)=>{tone(c,b,t,520+n*34,520+n*34,.3,.002,.035)},
 hit:(c,b,t)=>{tone(c,b,t,130,48,.5,.004,.28);air(c,b,t,3000,500,.24,.002,.2)},
 toss:(c,b,t)=>{air(c,b,t,500,4200,.32,.05,.24);tone(c,b,t,160,520,.22,.01,.16);[587,740,880,1175,1480].forEach((f,i)=>bell(c,b,t+.08+i*.045,f,.06,.5))},
 drop:(c,b,t,n=0)=>{tone(c,b,t,210+n*22,120,.22,.002,.07);air(c,b,t,1800,900,.08,.001,.02)},
 ok:(c,b,t)=>{bell(c,b,t,880,.1,.35);bell(c,b,t+.09,1175,.1,.6)}};
return {FX,build,
 set(v){on=v;if(on)this.wake()},get on(){return on},
 wake(){if(!on)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!ac){ac=new A();bus=build(ac)}if(ac.state!=='running')ac.resume().catch(()=>{})},
 play(k,n,gap=40){if(!on||!ac||ac.state!=='running'||document.hidden)return;const t=performance.now();if(t-(last[k]||-1e9)<gap)return;last[k]=t;FX[k](ac,bus,ac.currentTime+.005,n)}}})();
