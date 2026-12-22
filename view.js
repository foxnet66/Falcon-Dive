const $=id=>document.getElementById(id),canvas=$('frame'),hi=!matchMedia('(pointer:coarse)').matches
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(57,16/9,.025,2800)
scene.add(camera)
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=hi
renderer.shadowMap.type=THREE.PCFShadowMap
const sun=new THREE.DirectionalLight(0xffd8a1,4.0)
sun.castShadow=hi;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.2,far:106})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00028;sun.shadow.normalBias=.026;sun.shadow.radius=1.5
scene.add(new THREE.HemisphereLight(0xd3e5ff,0xf0b382,1.50),sun,sun.target)
scene.fog=new THREE.FogExp2(0xdfd9d5,.00092)
const beam={value:0},preSun=new THREE.Vector3()
const skyUpdate=landscape(scene,hi), trees=createForest(THREE,scene,ground,track,hi), field=meadow(scene,hi),rabbit=createHare(THREE,scene),wings=createFalcon(THREE,camera)
// Motes of pollen catch the backlight beneath the canopy.
const updateClearing=clearing(THREE,scene,hi)
const verts=[]
for(let i=0;i<3800;i++){
 let z=rnd()*330-220
 verts.push(track(z)+(rnd()-.5)*24,rnd()**1.7*13+.32,z)
}
const particles=new THREE.BufferGeometry()
particles.setAttribute('position',new THREE.Float32BufferAttribute(verts,3))
const pollen=new THREE.Points(particles,new THREE.ShaderMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,uniforms:{tm:beam},
 vertexShader:`uniform float tm;varying float lum;
 void main(){vec3 p=position;p.x+=sin(p.z+tm*.77)*1.2;p.y+=cos(tm*1.37+p.x)*.29;
 vec4 a=modelViewMatrix*vec4(p,1.);
 lum=(1.-smoothstep(4.,22.,-a.z))*(.52+.48*sin(tm*3.+p.z))*smoothstep(.55,2.,-a.z);
 gl_PointSize=clamp(42./max(.1,-a.z),1.,18.);gl_Position=projectionMatrix*a;}`,
 fragmentShader:`varying float lum;void main(){float g=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.63,.23,lum*exp(-24.*g*g));}`
}))
scene.add(pollen)
const hdr=renderer.extensions.has('EXT_color_buffer_float')
const depthTex=new THREE.DepthTexture(16,9,THREE.UnsignedIntType)
const target=new THREE.WebGLRenderTarget(16,9,{depthTexture:depthTex,type:hdr?THREE.HalfFloatType:THREE.UnsignedByteType})
const post=new THREE.Scene(),ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1)
const U={zbuf:{value:depthTex},focus:{value:0},haze:{value:0},canopy:{value:0},colorTex:{value:target.texture},blur:{value:0},sunUV:{value:new THREE.Vector2()},light:{value:0},aspect:{value:16/9},pixel:{value:new THREE.Vector2()}}
post.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
 uniforms:U,depthWrite:false,depthTest:false,
 vertexShader:`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 v;uniform sampler2D colorTex,zbuf;uniform float focus,haze;
 uniform float blur,light,aspect,canopy;uniform vec2 sunUV,pixel;
 float hash(vec2 st){return fract(52.982*fract(dot(st,vec2(.06711056,.00583715))));}
 void main(){
 vec2 r=v-.5; float d=dot(r,r);float grain=hash(gl_FragCoord.xy);
 float z=texture2D(zbuf,v).r;
 float linearZ=.025/(1.-z*(1.-.025/2800.));
 float defocus=focus>0.?smoothstep(.3,1.55,abs(linearZ-focus)/focus):0.;
 vec2 b=blur*r*d*smoothstep(.83,2.8,linearZ); vec3 col=texture2D(colorTex,v).rgb;
 vec2 px=pixel*.67;
 vec3 nw=texture2D(colorTex,v+px).rgb, se=texture2D(colorTex,v-px).rgb,
 ne=texture2D(colorTex,v+vec2(px.x,-px.y)).rgb, sw=texture2D(colorTex,v+vec2(-px.x,px.y)).rgb;
 vec3 aa=(nw+se+ne+sw)*.25;
 col=mix(col,aa,.44*smoothstep(.024,.28,length(aa-col)));
 
 if(blur>.001){
 for(int i=0;i<6;i++){float f=(float(i)+grain)/6.-.5;col+=texture2D(colorTex,v+b*f).rgb;}col/=7.;
 }
 if(defocus>.025){
 vec3 blurColor=vec3(0.);
 for(int i=0;i<8;i++){
 float angle=float(i)*2.39996;
 vec2 loc=v+vec2(cos(angle)/aspect,sin(angle))*(.001+float(i)*.00053)*defocus;
 blurColor+=texture2D(colorTex,loc).rgb;
 }
 col=mix(col,blurColor*.125,.69*defocus);
 }
 vec2 delta=sunUV-v;float dist=length(delta*vec2(aspect,1.));
 if(light>.001){
 vec3 shafts=vec3(0.);vec2 stepUV=delta*.036;
 for(int j=0;j<12;j++){vec2 q=v+stepUV*(float(j)+grain);vec3 ray=texture2D(colorTex,q).rgb;
 shafts+=max(min(ray,vec3(1.5))-.56,vec3(0.))*(1.-float(j)/14.);}
 col+=light*(shafts*.018+vec3(1.,.54,.19)*(.009+.095*exp(-4.*dist)));
 }
 float aerial=(1.-exp(-linearZ*.0035))*smoothstep(0.,7.,linearZ)*(1.-smoothstep(450.,1250.,linearZ));
 col=mix(col,mix(vec3(.50,.52,.58),vec3(.91,.57,.29),light),aerial*(.15+.42*haze));
 col*=1.16-.66*d;
 float strand=atan(delta.y,delta.x*aspect);
 float rays=pow(.50+.22*sin(strand*43.)+.18*cos(strand*29.)+.09*sin(strand*119.),2.);
 float glow=exp(-1.9*dist);
 col+=canopy*(.053+.084*rays)*glow*vec3(1.,.65,.29)*smoothstep(.08,1.,v.y);
 col=1.11*col-.11*vec3(dot(col,vec3(.21,.72,.07)));
 col=clamp(col,0.,12.);col=col*(1.+.225*col)/(.92+.83*col);
 col+=vec3(.004,.006,.012)*exp(-col*9.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(grain-.5)*.011;
 }`
})))
let economical=false,res=1,cap=hi?1920:1152
function resize(){
 const a=innerWidth/innerHeight, w=Math.floor(Math.min(cap,Math.max(1,innerWidth)*devicePixelRatio*res,cap*a)),h=Math.round(w/a)
 renderer.setSize(w,h,false);target.setSize(w,h);camera.aspect=a;U.aspect.value=a;U.pixel.value.set(1/w,1/h);camera.updateProjectionMatrix()
}
resize()
function economy(on){
 if(economical===on)return
 economical=on;renderer.shadowMap.enabled=hi&&!on
 for(const terrain of scene.userData.woodShade){
 terrain.geometry.index=on?terrain.userData.coarse:terrain.userData.fine
 }
}
function render(t,dt,manual){
 let s=manual?pilot(t,dt):route(t)
 const {pos,dir,bank,p,ts}=s
 camera.position.copy(pos);camera.up.set(0,1,0);camera.lookAt(pos.clone().add(dir));camera.rotateZ(bank);camera.fov=s.fov+(camera.aspect<1?10:0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 const vel=path((manual?10+t%18:s.story)+.035,!manual).sub(path((manual?10+t%18:s.story)-.035,!manual))
 rabbit.root.position.copy(p);rabbit.root.rotation.y=Math.atan2(-vel.x,-vel.z);rabbit.update(ts,9.2,manual?sin(p.z*.29):clamp(sin(p.z*.29)*.73+bell(t,25.5,25.95,26.44,26.96),-1,1),s.duck||0);updateClearing(manual?0:s.story,camera)
 let spot=pos.clone().addScaledVector(dir,9);spot.y=ground(spot.x,spot.z)
 sun.target.position.copy(spot);sun.position.copy(spot).addScaledVector(sunDir,55)
 sun.shadow.autoUpdate=!economical&&(pos.y-spot.y<36||!sun.shadow.map)
 beam.value=ts;pollen.visible=pos.y<22;wings(ts,s);skyUpdate(ts,camera,economical);field(ts,camera,economical,p);trees(ts,camera,economical)
 let proj=pos.clone().addScaledVector(sunDir,600).project(camera)
 U.sunUV.value.set(.5+proj.x*.5,.5+proj.y*.5);U.light.value=smooth(.48,1.02,dir.dot(sunDir))
 U.focus.value=manual||economical||s.story<16||s.story>26.49?0:pos.distanceTo(p);
 U.haze.value=1-smooth(1.,36.,pos.y);
 U.canopy.value=(1-smooth(4,26,pos.y))*smooth(.17,.81,dir.dot(sunDir));U.blur.value=(.009+.19*s.dive+.087*(1-smooth(1,4,pos.y)))*(1-.97*s.reach)
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(post,ortho)
 return s
}
