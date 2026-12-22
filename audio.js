// Wind pressure follows relative speed. Local flight sounds are panned
// in the listener's frame. One context is shared across replays.
let ctx,wind,wing,breeze,master,grass,rush,flockSound,chirps=[]
function audioStart(){
 if(!window.AudioContext)return
 if(ctx){ctx.resume();return}
 ctx=new AudioContext();master=ctx.createGain();master.gain.value=0
 const peak=ctx.createDynamicsCompressor();master.connect(peak).connect(ctx.destination)
 let length=ctx.sampleRate*7,buf=ctx.createBuffer(2,length,ctx.sampleRate)
 for(let ch=0;ch<2;ch++){
  let a=buf.getChannelData(ch),w=0
  for(let i=0;i<length;i++){w=.986*w+.014*(Math.random()-.5);a[i]=(Math.random()*2-1)*(.65+w*3)}
 }
 function channel(freq,q,kind){
  let src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),pan=ctx.createStereoPanner()
  g.gain.value=0;src.buffer=buf;src.loop=true;f.type=kind;f.frequency.value=freq;f.Q.value=q
  src.connect(f).connect(g).connect(pan).connect(master);src.start(0,Math.random()*6)
  return {g:g.gain,f:f.frequency,p:pan.pan}
 }
 wind=channel(350,.65,'lowpass');wing=channel(670,.63,'bandpass');breeze=channel(112,.78,'bandpass');grass=channel(3900,.67,'bandpass')
 rush=channel(690,1.6,'bandpass');flockSound=channel(1150,.81,'bandpass')
 for(let i=0;i<3;i++){
  const src=ctx.createOscillator(),amp=ctx.createGain(),pan=ctx.createStereoPanner()
  amp.gain.value=0;pan.pan.value=(i-1)*.57;src.connect(amp).connect(pan).connect(master);src.start()
  chirps.push([src.frequency,amp.gain])
 }
}
function audioUpdate(s,enabled){
 if(!ctx)return
 let now=ctx.currentTime
 const t=s.story??0,set=(g,v)=>g.setTargetAtTime(v,now,.026),v=clamp(s.speed/72),b=(.5+.5*sin(s.ts*13.5-.63))**4
 set(master.gain,enabled?.66:0);set(wind.f,175+1520*v*v+36*cos(s.ts*5));set(wind.g,.25+v*.52)
 set(wing.g,(.59*s.flap+.19*s.brake)*b);set(wing.f,240+720*b);set(breeze.g,.3+v*.49)
 set(wind.p,clamp(s.bank*-.66,-1,1));set(wing.p,.36*cos(s.ts*6.75))
 set(grass.g,.047*(1-smooth(1,6,s.pos.y))*(.48+.48*sin(s.ts*24.5)));set(grass.p,.44*sin(s.ts*1.35))
 set(rush.g,.53*bell(t,26.15,26.47,26.55,26.89));set(rush.p,1.7*smooth(26.18,26.88,t)-.85)
 set(rush.f,1220-995*smooth(26.2,26.74,t))
 set(flockSound.g,bell(t,27.32,28.28,29.3,30.33)*(.092+.071*sin(t*26)+.017*cos(t*61)))
 set(flockSound.p,.76*sin(t*5))
 chirps.forEach(([freq,amp],i)=>{
  let start=[27.64,28.27,29.24][i],u=t-start
  set(freq,1580+i*263+525*sin(15*u)+49*sin(57*u))
  set(amp,.013*(bell(u,0,.038,.083,.14)+.73*bell(u,.19,.23,.29,.35)))
 })
}
