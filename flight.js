const duration=32, V=THREE.Vector3
const bell=(t,a,b,c,d)=>smooth(a,b,t)*smooth(d,c,t)
function ramp(t,a,b){let u=clamp((t-a)/(b-a));return Math.max(t-b,0)+(b-a)*u*u*u*(1-.5*u)}
function sim(t){return t-.865*(ramp(t,21.1,22.95)-ramp(t,25.55,26.75))}
function path(t,dodge=false){
 let ts=sim(t),z=-12-9.2*(ts-11),x=track(z)+.57*sin(z*.32)+.25*cos(z*.48)+(dodge?2.48*smooth(25.69,26.91,t):0)
 return new V(x,ground(x,z),z)
}
function hermite(points,t){
 let i=1;while(i<points.length-1&&t>points[i][0])i++
 let [a,p,m]=points[i-1],[b,q,n]=points[i],s=clamp((t-a)/(b-a))
 return mix(p,q,s*s*(3-2*s))+(b-a)*s*(1-s)*(m*(1-s)-n*s)
}
function cameraPose(t){
 const p=path(t),ahead=path(t+.033).sub(path(t-.033)).normalize(),ts=sim(t)
 const dive=bell(t,2.8,6.4,8.45,11.7),brake=bell(t,19.85,22.75,26,27.8),reach=bell(t,21.3,23.6,25.63,26.56)
 const flap=bell(t,.85,1.5,2.1,3.3)*.48+bell(t,10.55,11.35,12.14,12.85)*.39+bell(t,15.7,16.1,16.45,17)*.27+smooth(25.9,27.4,t)*.96
 const z=hermite([[0,380,-18],[3,324,-22],[6.3,209,-55],[8.22,84,-61],[9.62,28,-26],[11,0,-14],[13,-22,-10]],t)
 const x=hermite([[0,63,-19],[3,9,-14],[5,-10,-2],[8,-5,3],[11,1,1],[13,0,0]],t)
 const y=hermite([[0,170,1],[3,168,-4],[5.7,119,-35],[7.3,50,-45],[8.95,8,-7.4],[9.9,4,-3.5],[11.6,2,0]],t)
 const k=smooth(9.1,12.1,t),exit=smooth(26,27.98,t)
 const lag=hermite([[8,24,-3],[11,12,-2.6],[14,5.7,-1.55],[16.4,3.42,.6],[17.7,4.52,0],[20,2.44,-.9],[22.6,1.38,-.15],[25.8,.94,-.11],[27,.87,0]],t)
 const shift=1.09*bell(t,19.7,22.9,23.16,25.86)+bell(t,12,13.5,18.1,21)*1.17*sin(ts*1.77)
 const follow=path(t-lag/9.2) 
 const xx=mix(x,mix(follow.x,p.x-ahead.x*lag,.82*smooth(17,22,t))+shift,k)
 const zz=mix(z,mix(p.z+lag,p.z-ahead.z*lag,.82*smooth(17,22,t)),k)
 const height=hermite([[8,4,-.67],[11,2.18,-.42],[14,1.42,-.18],[16.8,.88,.08],[18.8,1.29,-.16],[22,.85,-.07],[25.88,.66,0],[28,.84,0]],t)
 const climb=Math.max(0,t-25.90)
 const out=path(26),rise=climb*climb*2.04+.33*smooth(26.16,26.55,t)
 let pos=new V(mix(xx,track(out.z-10*climb-1.23*climb**2)-1.7*pow(Math.max(0,climb-2.55),2),smooth(26.24,27.46,t)), mix(y,ground(xx,zz)+height,k)+rise, mix(zz,out.z-10*climb-1.23*climb**2,exit))
 pos.z+=1.74*bell(t,25.64,26.47,26.64,27.89)
 pos.x+=.64*bell(t,25.64,26.64,26.8,27.72)
 pos.y+=.032*sin(ts*4)+.08*flap*sin(ts*13.5)+.014*sin(ts*17)
 let dir=new V(hermite([[0,-.67,.03],[3,-.24,.17],[6,.049,.004],[9,.02,-.016],[11,0,0]],t),hermite([[0,-.085,.02],[2.2,-.165,-.047],[4.65,-.68,-.44],[6.35,-1.04,.09],[7.8,-.57,.32],[9,-.25,.12],[10.8,-.16,.01]],t),-1).normalize()
 const focus=p.clone();focus.y+=.275+.017*reach+.023*sin(ts*4)
 let chase=focus.sub(pos).normalize()
 const level=clamp((.27+.019*reach-height)/Math.max(1,Math.hypot(pos.x-p.x,pos.z-p.z)),-.46,.2)
 chase.y=mix(chase.y,level,.61*(1-smooth(25.7,26.3,t)))
 chase.normalize()
 dir.lerp(chase,smooth(8.6,11.75,t)).normalize()
 dir.lerp(new V(-.26,-.33,-1).normalize(),smooth(25.21,25.76,t)).normalize()
 // Follow the dodge, then lift the gaze over the limb.
 const yaw=hermite([[25.68,-.26,0],[26.41,.42,.43],[26.9,.35,-.28],[27.91,.015,-.23],[29.8,-.72,-.025],[32,-.36,.12]],t)
 const pitch=hermite([[25.68,-.33,0],[26.39,-.52,-.11],[26.56,-.39,1.57],[26.99,.395,.69],[27.64,.53,-.06],[29,.24,-.18],[30.9,.065,-.025],[32,.07,.02]],t)
 dir.lerp(new V(yaw,pitch,-1).normalize(),smooth(25.54,25.71,t)).normalize()
 const bank=hermite([[0,-.12,-.05],[2,.02,.19],[3.82,.68,0],[5.92,-.18,-.17],[7.8,-.41,.13],[9.72,.115,.015],[11.62,0,0]],t)+k*(1-exit)*(.215*sin(ts*1.77)+.075*sin(ts*2.69))*(1-.76*reach)-.37*bell(t,25.78,26.98,28.4,30.7)+.24*smooth(29,31.5,t)
 const fov=57+13*dive-8*smooth(11,21,t)+10*exit+4*flap
 return {pos,dir,bank,flap,dive,brake,reach,fov,speed:19+51*dive-8*k-9*brake+14*exit,ts,p:path(t,true)}
}
const keys=new Set(),stick={x:0,y:0}
// Use a short, symmetric sampling window so seeking is deterministic.
function editTime(t){
 if(t<=25.33)return t
 if(t>28.85)return 28.16+(t-28.85)*(3.84/3.15)
 return hermite([[25.33,25.33,1],[26.15,26.01,.57],[27.22,26.54,.53],[28.85,28.16,3.84/3.15]],t)
}
function route(time){
 const t=editTime(time)
 const s=cameraPose(t),lo=cameraPose(t-.026),up=cameraPose(t+.026)
 const velocity=up.pos.clone().sub(lo.pos).multiplyScalar(1/.052)
 const airspeed=velocity.length()/Math.max(.135,(up.ts-lo.ts)/.052)
 s.speed=airspeed;s.story=t
 s.fov=55+16*smooth(25,80,airspeed)+4*s.dive-7*smooth(12,21,t)+11*smooth(26,28,t)
 s.duck=bell(t,26.11,26.33,26.65,26.98)
 s.turn=clamp((up.dir.x-lo.dir.x)/.052,-1,1)
 return s
}
let free
function pilot(t,dt){
 if(!free)free={pos:new V(63,170,380),yaw:-.55,pitch:-.16,roll:0,speed:24}
 const f=free,move=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')),tilt=Number(keys.has('ArrowUp')||keys.has('KeyW'))-Number(keys.has('ArrowDown')||keys.has('KeyS'))
 const drive=keys.has('ShiftLeft')||keys.has('ShiftRight')||keys.has('KeyE'), brake=keys.has('KeyQ')
 let pitch=clamp(tilt-stick.y)*.62+clamp(tilt-stick.y,-1,0)*1.12-.035, steer=clamp(move+stick.x,-1,1)
 let turn=clamp((Math.hypot(f.pos.x,f.pos.z)-450)/85)
 let ang=Math.atan2(-f.pos.x,f.pos.z)-f.yaw
 steer=mix(steer,clamp(Math.atan2(sin(ang),cos(ang))*2,-1,1),turn)
 const front=ground(f.pos.x+sin(f.yaw)*f.speed*.48,f.pos.z-cos(f.yaw)*f.speed*.48)
 pitch=Math.max(pitch,Math.min(.72,(front+1.4-f.pos.y)/(.48*f.speed)))
 if(f.pos.y>320)pitch=Math.min(pitch,0)
 f.roll=mix(f.roll,steer*.82,1-Math.exp(-4.8*dt))
 // Bank redirects part of the lift. Limited lift at low airspeed
 // softens climbs, and tucking reduces projected area and drag.
 const wingspan=1-.73*smooth(-.08,-.94,pitch)
 const control=clamp((pitch-f.pitch)*3.9,-1.9,1.91)
 const load=clamp((9.81*cos(f.pitch)+control*f.speed)/Math.max(.5,cos(f.roll)),0,Math.min(50,.125*f.speed*f.speed*wingspan+(drive?8:0)))
 f.yaw+=dt*(load*sin(f.roll)/f.speed+.38*f.roll)
 f.pitch=clamp(f.pitch+dt*(load*cos(f.roll)-9.81*cos(f.pitch))/f.speed,-1.28,.77)
 const thrust=drive?13:3.2+Math.max(0,21-f.speed)*.47
 f.speed=clamp(f.speed+(thrust-9.81*sin(f.pitch)-(.0015+.0043*wingspan)*f.speed**2-.002*load**2-(brake?15:0))*dt,9,72)
 const dir=new V(sin(f.yaw)*cos(f.pitch),sin(f.pitch),-cos(f.yaw)*cos(f.pitch))
 f.pos.addScaledVector(dir,dt*f.speed);f.pos.y=Math.max(-.19,ground(f.pos.x,f.pos.z)+1.25,f.pos.y)
 return {pos:f.pos,dir,bank:f.roll,dive:smooth(-.12,-.97,f.pitch),speed:f.speed,turn:steer,flap:drive?.93:smooth(.04,.56,f.pitch),brake:+brake,reach:0,fov:58+f.speed*.16,p:path(10+t%18),ts:t}
}
