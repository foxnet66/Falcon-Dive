const TAU=Math.PI*2, clamp=(a,l=0,h=1)=>Math.max(l,Math.min(h,a)), mix=(a,b,x)=>a+(b-a)*x
function smooth(a,b,x){x=clamp((x-a)/(b-a)); return x*x*(3-2*x)}
const {sin,cos,abs,pow}=Math
let seed=9961
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const grid=Float32Array.from({length:65536},rnd)
function noise(x,z){
 const i=Math.floor(x),j=Math.floor(z),a=j&255,b=(j+1)&255,l=i&255,r=(i+1)&255
 x-=i;z-=j;x*=x*(3-2*x);z*=z*(3-2*z)
 return mix(mix(grid[a*256+l],grid[a*256+r],x), mix(grid[b*256+l],grid[b*256+r],x),z)
}
function fb(x,z,n=6){
 let v=0,a=.53;for(let i=0;i<n;i++){v+=noise(x,z)*a;let u=1.68*x+1.15*z;z=1.68*z-1.15*x;x=u;a*=.49}return v
}
const river=z=>-115+30*sin(z*.015)+12*cos(z*.031)
const track=z=>5.5*sin(.064*z)+3*sin(.114*z+.2)+1.1*sin(.19*z-.2)
function ground(x,z){
 let d=abs(x-river(z)),g=abs(x-track(z))
 let a= .28*sin(z*.075+x*.022)+.13*cos(.133*z-.21*x)+.055*sin(x*.8+z*.44)+.032*(noise(x*1.1,z*1.1)-.4)
 let slope=Math.max(smooth(105,640,abs(x+30+cos(z*.009)*60)),smooth(290,950,abs(z-80)))
 let valley= smooth(6,110,g)*(2+17*fb(x*.012,z*.012,4)+3*sin(z*.044+x*.05))
 let m=0
 if(slope>0){
 let X=x*.0034+19,Z=z*.0034-10,w=1
 for(let i=0;i<8;i++){let N=1-abs(2*noise(X,Z)-1);m+=w*N*N;let u=X*1.62-Z*1.25;Z=X*1.25+Z*1.62;X=u;w*=.49}
 }
 return mix(-4,a+valley+slope*(22+126*m+68*noise(x*.005,z*.005)),smooth(9+3*sin(.08*z),24,d)+smooth(420,540,abs(z))*(1-smooth(9+3*sin(.08*z),24,d)))
}
function texture(n,draw){
 const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n)
 const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;return tex
}
const sunDir=new THREE.Vector3(-.45,.33,-.83).normalize()
function landscape(scene,hi){
 const dust=texture(512,(c,n)=>{
 c.fillStyle='#beb6a2';c.fillRect(0,0,n,n)
 for(let k=0;k<23000;k++){
 let x=rnd()*n,y=rnd()*n,l=rnd()**4*14+1,a=rnd()*6.28
 c.strokeStyle=['#50463680','#fff9dbcc','#8c745080','#efcc9680','#ffefe9b0'][k%5];c.lineWidth=.4+rnd()*2
 c.beginPath();c.moveTo(x,y);c.lineTo(x+sin(a)*l,y+cos(a)*l);c.stroke()}
 })
 function terrain(size,res,skip){
 let geo=new THREE.PlaneGeometry(2*size,2*size,res,res);geo.rotateX(-Math.PI/2)
 const pos=geo.attributes.position,cols=new Float32Array(pos.count*3),idx=[],C=new THREE.Color(),D=new THREE.Color()
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),r=Math.max(abs(x),abs(z)),h=r<skip-8?0:ground(x,z)
 pos.setY(i,h-(skip&&r<skip+4?1.2:0))
 geo.attributes.uv.setXY(i,x/4,z/4)
 if(i%(res+1)<res&&i<res*(res+1)&&(abs(x+size/res)>=skip||abs(z+size/res)>=skip))idx.push(i,i+res+1,i+1,i+1,i+res+1,i+res+2)
 }
 // Two conservative talus passes soften the most unstable ledges.
 if(skip){
  const delta=new Float32Array(pos.count)
  for(let pass=0;pass<2;pass++){
   delta.fill(0)
   for(let j=res+2;j<pos.count-res-2;j++){
    let h=pos.getY(j)
    if(h<38||j%(res+1)===0||j%(res+1)===res)continue
    for(let k of [j-1,j+1,j-res-1,j+res+1]){
     const loss=Math.max(0,h-pos.getY(k)-size*1.7/res)*.093
     delta[j]-=loss;delta[k]+=loss
    }
   }
   for(let j=0;j<pos.count;j++)pos.setY(j,pos.getY(j)+delta[j])
  }
 }
 geo.setIndex(idx);geo.computeVertexNormals()
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),ny=geo.attributes.normal.getY(i)
 let k=fb(x*.034,z*.034,5),s=fb(x*.39,z*.39,4)
 let trail=1-smooth(.35,1.65,abs(x-track(z)+.35*sin(z*.7)))
 C.set(0xb57129).lerp(D.set(0xffdb75),smooth(.25,.84,k*.58+s*.42))
 C.lerp(D.set(0xe5a549),trail*.67).multiplyScalar((.57+.7*s)*(.73+.27*smooth(0,3,abs(x-track(z)))))
 if(y>4){
 let rock=smooth(10,95,y+35*k)
 D.set(0x642f1d).lerp(new THREE.Color(0xfd882a),k)
 C.lerp(D,smooth(4,13,y)).lerp(D.set(0x77645a),rock).lerp(D.set(0x3e3643),smooth(.87,.3,ny))
 C.lerp(D.set(0xfff8e8),smooth(156,203,y+60*(k-.5))*smooth(.3,.81,ny))
 C.multiplyScalar(.35+1.4*s)
 }
 if(y<0) C.lerp(D.set(0x9b836a),smooth(-.42,-1.6,y))
 cols.set(C.toArray(),3*i)
 }
 geo.setAttribute('color',new THREE.BufferAttribute(cols,3))
 const mat=new THREE.MeshLambertMaterial({vertexColors:true,map:dust})
 mat.onBeforeCompile=s=>{s.vertexShader='varying vec3 ridge;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nridge=position;')
 s.fragmentShader='varying vec3 ridge;\n'+s.fragmentShader
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec3 grit=texture2D(map,vMapUv).rgb;
 if(ridge.y>22.){
 vec2 stone=vec2(dot(ridge.xz,vec2(.88,.56))+.065*ridge.y,ridge.y*1.32);
 float vein=texture2D(map,stone*.021).r;
 float seam=sin((ridge.y+.19*ridge.x+2.1*vein)*1.41)*.5+.5;
 diffuseColor.rgb*=mix(1.,.55+vein*.68+.28*seam,smoothstep(22.,90.,ridge.y));
 }
 vec2 poolUv=vMapUv+vec2(.68*sin(vMapUv.y*.92)+.39*sin(vMapUv.x*1.38),.61*sin(vMapUv.x*.66));
 float pools=(sin(poolUv.x*3.3+poolUv.y*1.6)+.53*cos(poolUv.y*6.74+poolUv.x*4.3)+.4*sin(poolUv.x*11.-poolUv.y*3.2))*(1.-smoothstep(11.,42.,length(vViewPosition)));
 diffuseColor.rgb*=mix(vec3(.62,.62,.71),vec3(1.36,1.24,1.05),smoothstep(-.84,.89,pools));
 diffuseColor.rgb *= (.56+.56*grit)*(.56+.72*texture2D(map,vMapUv*0.32).rgb);`)}
 mat.customProgramCacheKey=()=> 'sunspots'
 const mesh=new THREE.Mesh(geo,mat);mesh.receiveShadow=true;scene.add(mesh);
 const coarse=[],step=size<500?2:4
 for(let row=0;row<res;row+=step)for(let col=0;col<res;col+=step){
 const a=row*(res+1)+col,b=a+step*(res+1)
 if(skip&&Math.max(Math.abs(row-res/2+step/2),Math.abs(col-res/2+step/2))*2*size/res<skip-10)continue
 coarse.push(a,b,a+step,a+step,b,b+step)
 }
 mesh.userData.fine=geo.index;mesh.userData.coarse=new THREE.Uint32BufferAttribute(coarse,1)
 ;(scene.userData.woodShade??=[]).push(mesh)
 }
 terrain(240,hi?376:272,0);terrain(1440,hi?448:320,234)
 const water=new THREE.Mesh(new THREE.PlaneGeometry(670,1120),new THREE.MeshPhongMaterial({color:0x28758d,specular:0x5f797c,shininess:95,bumpMap:dust,bumpScale:1.3}))
 water.rotation.x=-Math.PI/2;water.position.set(-120,-1.05,0);dust.repeat.set(1,1);water.material.bumpMap=dust.clone();water.material.bumpMap.repeat.set(86,121);scene.add(water)
 // Tileable 3D density noise stored once in R8. The sky ray marches
 // through the lower cloud deck with a second sample toward the sun.
 const side=64,volume=new Uint8Array(side**3)
 for(let i=0;i<volume.length;i++)volume[i]=rnd()*256
 const air=new THREE.Data3DTexture(volume,side,side,side)
 air.format=THREE.RedFormat;air.type=THREE.UnsignedByteType;air.wrapS=air.wrapT=air.wrapR=THREE.RepeatWrapping
 air.minFilter=air.magFilter=THREE.LinearFilter;air.needsUpdate=true
 const sky=new THREE.Mesh(new THREE.SphereGeometry(2250,40,26),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,uniforms:{air:{value:air},cheap:{value:0},sun:{value:sunDir},tm:{value:0}},
 vertexShader:`varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 v;uniform vec3 sun;uniform float tm,cheap;uniform highp sampler3D air;
 float field3(vec3 p){
 return dot(vec4(texture(air,p).r,texture(air,p*2.1).r,texture(air,p*4.51).r,texture(air,p*9.78).r),vec4(.52,.27,.14,.07));}
 float hash(vec2 p){ vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z); }
 float n(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 float fb(vec2 p){float r=0.,a=.53;for(int i=0;i<6;i++){r+=n(p)*a;p=mat2(1.63,1.25,-1.25,1.63)*p;a*=.49;}return r;}
 void main(){
 vec3 d=normalize(v); float h=max(d.y,0.),s=max(dot(sun,d),0.);
 vec3 col=mix(vec3(.91,.68,.54),vec3(.021,.136,.35),pow(smoothstep(-.08,.81,h),.35));
 vec2 p=d.xz*2.25/(h+.045)+tm*.003;
 float m=fb(p*vec2(.9,1.6));float cloud=smoothstep(.52,.76,m)*smoothstep(.0,.13,h);
 col=mix(col,mix(vec3(1.35,1.06,.84),vec3(.43,.43,.49),smoothstep(.58,.84,m)),cloud*.61);
 if(cheap<.5&&d.y>.02){
 vec3 rayOrigin=vec3(cameraPosition.x*.00019+.019+tm*.00052,.012,cameraPosition.z*.00019);
 vec3 step3=.00136*d/(d.y+.018);
 vec3 q=rayOrigin+step3*24.;
 float transmit=1.;vec3 light=vec3(0.);
 for(int j=0;j<10;j++){
 float u=(float(j)+.5)*.1;
 float layer=field3(q)-.529-1.05*(u-.5)*(u-.5);
 float alpha=smoothstep(.0,.27,layer)*.42;
 if(alpha>.005){
 float sunlit=clamp(.67+(layer+.58-field3(q+sun*.0087))*2.4+.29*u,0.,1.);
 light+=transmit*alpha*mix(vec3(.37,.34,.39),vec3(1.33,1.08,.88),sunlit);
 transmit*=1.-alpha;
 }
 q+=step3;
 }
 col=mix(col,light+transmit*col,smoothstep(.02,.12,d.y));cloud=max(cloud,1.-transmit);
 }
 col+=vec3(1.,.643,.31)*(pow(s,6.)*.38+pow(s,62.)*.98+pow(s,700.)*1.8+smoothstep(.99979,.9999,s)*5.)*(1.-cloud*.72);
 gl_FragColor=vec4(col,1.);
 }`
 }))
 sky.renderOrder=90;scene.add(sky)
 return (t,cam,eco)=>{sky.material.uniforms.cheap.value=eco?1:0;sky.position.copy(cam.position);sky.material.uniforms.tm.value=t;water.material.bumpMap.offset.x=.018*t}
}
