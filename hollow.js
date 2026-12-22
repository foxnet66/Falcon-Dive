// Windfall and a flock disturbed by the pull-up. All positions are metres.
const logZ=-121.55
function clearing(T,scene,hi){
 let seed=1762461
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const V=T.Vector3,group=new T.Group();scene.add(group)
 const bark=texture(768,(c,n)=>{
  c.fillStyle='#73543b';c.fillRect(0,0,n,n)
  for(let i=0;i<6400;i++){
   const y=rand()*n,x=rand()*n,l=rand()**2*245+4
   c.strokeStyle=['#241714b8','#af957176','#45281dae','#0d161558','#d5a26970','#8a6946bd'][i%6];c.lineWidth=.4+rand()**3*6
   c.beginPath();c.moveTo(x,y)
   for(let k=1;k<=8;k++)c.lineTo(x+l*k/8,y+sin(.54*k+i)*l*.02+rand()*3)
   c.stroke()
  }
  for(let j=0;j<42;j++){
   let x=n*rand(),y=rand()*n
   for(let k=0;k<96;k++){c.fillStyle=['#c5c29670','#91a05c99','#4652299e'][k%3];c.beginPath();c.arc(x+rand()*56,y+rand()*20,rand()*3,0,TAU);c.fill()}
  }
 })
 const wood=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.016,roughness:.94,vertexColors:true,side:T.DoubleSide})
 function trunk(pts,base,tip,n=10,steps=9){
  let arc=new T.CatmullRomCurve3(pts.map(p=>new V(...p)))
  let g=new T.TubeGeometry(arc,steps,1,n,false),a=g.attributes.position,uv=g.attributes.uv,colors=[]
  for(let i=0;i<=steps;i++){
   const u=i/steps,p=arc.getPointAt(u),r=mix(base,tip,u**1.35)
   for(let j=0;j<=n;j++){
    const k=i*(n+1)+j,normal=new V().fromBufferAttribute(g.attributes.normal,k),ang=TAU*j/n
    const h=r*(1+.063*sin(ang*11+u*2)+.033*cos(5*ang-u*4)+.037*rand())
    const q=p.clone().addScaledVector(normal,h)
    a.setXYZ(k,q.x,q.y,q.z)
    uv.setXY(k,u*arc.getLength()/2,ang*r*.45)
    let moss=smooth(.26,.86,normal.y)*smooth(.33,.66,noise(q.x*2.6,q.z*2.6))
    let C=new T.Color(0xffdcc4).lerp(new T.Color(0x98b257),moss).multiplyScalar((.76+rand()*.37)*(.74+.36*normal.y))
    colors.push(C.r,C.g,C.b)
   }
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
  let m=new T.Mesh(g,wood);m.castShadow=m.receiveShadow=true;group.add(m)
 }
 const z=logZ
 trunk([[-13,.06,z-.7],[-10,.46,z-.26],[-7,.69,z-.15],[-5,.63,z],[-3.4,.44,z+.1],[-1.1,-.22,z+.64]],.415,.258,28,56)
 for(let s of [-1,1]){
  let x=s<0?-10.4:-3.2
  for(let j=0;j<5;j++){
   let d=rand()*2-1,l=rand()*1.4+.4
   trunk([[x,.42,z],[x+d*.65,.34+rand()*.47,z+l*.39],[x+d*1.4,rand()*1.7-.24,z+l]],.095,.015)
  }
 }
 trunk([[-8.7,.85,z-.1],[-8.84,1.45,z-.21],[-9.85,2.01,z-.62],[-10.07,2.46,z-.91]],.14,.022)
 trunk([[-8.9,1.49,z-.23],[-8.88,1.8,z-.29],[-8.4,2.35,z-.4]],.081,.012)
 trunk([[-4.1,.68,z],[-3.9,1.13,z],[-3.6,1.31,z-.3]],.13,.06)
 const shadeMap=texture(128,(c,n)=>{
  const fade=c.createRadialGradient(64,64,0,64,64,64);fade.addColorStop(0,'#150e09');fade.addColorStop(1,'#150e0900');c.fillStyle=fade;c.fillRect(0,0,n,n)
 })
 const shadow=new T.Mesh(new T.PlaneGeometry(12,2.2,30,6),new T.MeshBasicMaterial({transparent:true,opacity:.81,map:shadeMap,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 shadow.geometry.rotateX(-Math.PI/2)
 const sc=shadow.geometry.attributes.position
 for(let i=0;i<sc.count;i++)sc.setY(i,ground(sc.getX(i)-6.5,z+.4+sc.getZ(i))+.031)
 shadow.position.set(-6.5,0,z+.4);group.add(shadow)
 const count=hi?26:16, flock=new T.Group()
 scene.add(flock)
 const dome=new T.SphereGeometry(1,9,7),bodies=new T.InstancedMesh(dome,new T.MeshLambertMaterial({color:0x333038}),count*3)
 bodies.frustumCulled=false;flock.add(bodies)
 const dummy=new T.Object3D(),rot=new T.Object3D(),wPos=[],attr=[],idx=[],col=[]
 function tri(ids,c){
  let i=attr.length
  for(let [x,y,z,s] of ids){attr.push([x,y,z,s]);wPos.push(0,0,0);col.push(c*.85,c*.86,c)}
  idx.push(i,i+1,i+2)
 }
 for(let side of [-1,1]){
  const point=(x,y,z)=>[x,y,z,side]
  const a=point(.025,0,-.085),b=point(.19,0,-.133),c=point(.195,0,.072),d=point(0,0,.093)
  const wrist=point(.337,-.024,.011),aft=point(.29,-.024,.125)
  tri([b,wrist,c],.038);tri([wrist,aft,c],.034)
  tri([a,b,c],.049);tri([a,c,d],.033)
  for(let j=0;j<10;j++){
   let u=j/10
   let p0=point(.17,.002,-.13+.19*u),p1=point(.18,0,-.096+.197*u)
   let q0=point(.427-.157*u*u,-.041,.002+.149*u),q1=point(.404-.143*u*u,-.039,.028+.149*u)
   tri([p0,p1,q0],.018+.011*u);tri([p1,q0,q1],.021+.009*u)
  }
  tri([point(0,0,.041),point(0,-.008,.247),point(.083,0,.238)],.031)
 }
 const g=new T.BufferGeometry(),positions=new T.Float32BufferAttribute(new Float32Array(count*wPos.length),3)
 positions.setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',positions);g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:count},()=>col).flat(),3))
 g.setIndex(Array.from({length:count},(_,i)=>idx.map(x=>x+i*attr.length)).flat())
 const birds=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));birds.frustumCulled=false;flock.add(birds)
 const arr=Array.from({length:count},(_,i)=>{
  let s=i%2===0?1:-1
  return {x:-4+rand()*13,z:-137-rand()*9,join:26.18+rand()*.65,tx:s*(.65+rand()*7.5),ty:6.4+rand()*4.7,tz:6+rand()*5,scale:1.04+rand()*.85,phase:rand()*TAU}
 })
 const tmp=new V()
 function body(i,x,y,z,rx,ry,rz){
  dummy.position.set(x,y,z).applyMatrix4(rot.matrix);dummy.quaternion.copy(rot.quaternion)
  dummy.scale.set(rx,ry,rz).multiplyScalar(rot.scale.x);dummy.updateMatrix();bodies.setMatrixAt(i,dummy.matrix)
 }
 return (t,cam)=>{
  group.visible=abs(cam.position.z-logZ)<170
  flock.visible=t>25.7&&t<32.2
  if(!flock.visible)return
  arr.forEach(({x,z,join,tx,ty,tz,scale,phase},i)=>{
   if(i<6){
    x=i%2===0?-2:4;z=-141-i*.78;join=26.4+i*.072
    tx=1.9+(i%2===0?1:-1)*(.9+i*.61);ty=6.25+i*.31;tz=6.78+i*.43;scale=1.47
   }
   const age=Math.max(0,t-join),w=age*(29-2.5*clamp(age/2))+phase
   const fast=age-.17*(1-Math.exp(-age/.17))
   const lift=ty*fast*(1+.14*Math.min(age,3))
   rot.position.set(x+tx*fast*.63+.52*sin(fast*2+phase),.36+ground(x,z)+lift+.044*cos(w),z-tz*fast)
   rot.rotation.set(.40+.19*sin(phase+age),-Math.atan2(tx*.63,tz),.16*sin(phase+age*3))
   const repel=rot.position.clone().sub(cam.position)
   const dist=repel.length()
   if(dist<4.8)rot.position.x+=Math.sign(tx)*2.15*smooth(4.8,0,dist)
   rot.scale.setScalar(scale*smooth(0,.14,age)*smooth(31.8,30.6,t)+.001);rot.updateMatrix()
   body(3*i,0,0,0,.051,.05,.153);body(3*i+1,0,.033,-.138,.041,.043,.057);body(3*i+2,0,.028,-.188,.016,.014,.057)
   const beat=.95*sin(w)+.12,flex=1.08*sin(w-1.02)-.16
   for(let j=0;j<attr.length;j++){
    const [x0,y0,z0,s]=attr[j],h=Math.min(.19,x0),r=x0-h
    tmp.set(s*(h*cos(beat)+r*cos(flex)),y0+h*sin(beat)+r*sin(flex),z0+.032*cos(w)*x0).applyMatrix4(rot.matrix)
    positions.setXYZ(i*attr.length+j,tmp.x,tmp.y,tmp.z)
   }
  })
  positions.needsUpdate=bodies.instanceMatrix.needsUpdate=true
 }
}
