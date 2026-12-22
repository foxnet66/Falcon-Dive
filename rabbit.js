// A running brown hare. Geometry, guard hairs and the soft ground shadow are
// generated locally. All lengths, including those in the leg solver, are metres.
function createHare(THREE,scene) {
  const T=THREE,V=T.Vector3, C=T.Color, root=new T.Group();
  root.name='Brown hare';
  scene.add(root);
  let seed=10576;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {sin,cos,abs,PI,atan2,hypot}=Math;
  const sat=n=>Math.max(0,Math.min(1,n));
  const bones=[], anchors=[], pos=[],normal=[],rgb=[],bi=[],bw=[],indices=[];
  function joint(parent,x,y,z) {
    const b=new T.Bone(), at=new V(x,y,z);
    b.position.copy(at);
    if(parent){b.position.sub(anchors[parent.i]);parent.add(b)}
    b.i=bones.length;
    bones.push(b); anchors.push(at); return b;
  }
  const pelvis=joint(null,0,.19,.105);
  const chest=joint(pelvis,0,.19,-.102), head=joint(chest,0,.231,-.202);
  const bob=joint(pelvis,0,.196,.222);
  const limbs=[], ears=[], tips=[];
  function vert(p,n,c,a,b,k=0,m=1){
    pos.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z);rgb.push(c.r*m,c.g*m,c.b*m);
    bi.push(a.i,b?b.i:0,0,0);bw.push(1-k,k,0,0);
  }
  // Tufts follow the grain of each patch, and have lighter tips.
  function coat(a,center,radii,pigment,count=0,length=0,grain=[0,-.48,1],deform=null,b=null,blend=null){
    const R=new V(...radii), origin=new V(...center), G=new V(...grain);
    const nx=count>2500?40:count>500?24:14,ny=nx/2;
    const point=(u,y,hair)=>{
      const r=Math.sqrt(Math.max(0,1-y*y)),x=r*cos(u),z=r*sin(u);
      const n=new V(x,y,z).divide(R).normalize();
      const p=new V(x,y,z).multiply(R); if(deform)deform(p,x,y,z);
      p.add(origin);
      const k=b?sat(blend(p)):0;
      const color=typeof pigment==='function'?pigment(x,y,z,p):new C(pigment);
      if(!hair){vert(p,n,color,a,b,k,count?.80:1);return}
      const i=pos.length/3;
      const q=G.clone().addScaledVector(n,-n.dot(G)).normalize();
      q.x+=.125*sin(p.z*119+p.x*83);q.addScaledVector(n,.19+.64*rand()).normalize();
      const w=new V().crossVectors(n,q).normalize().multiplyScalar(length*(.058+.07*rand()));
      const L=length*(.57+.65*rand());
      const tip=p.clone().addScaledVector(q,L).addScaledVector(w,rand()*2-1);
      const scatter=rand(), m=scatter<.14?.49:scatter<.28?1.46:.75+.4*rand();
      p.addScaledVector(n,-.0004);
      vert(p.clone().sub(w),n,color,a,b,k,.64*m);
      vert(p.add(w),n,color,a,b,k,.74*m);
      const lit=n.clone().addScaledVector(q,.21).addScaledVector(w,75*(rand()-.5)).normalize();
      if(count>1500 && rand()<.17) color.lerp(buff,.42);
      vert(tip,lit,color,a,b,k,m*(rand()<.07?1.88:1.43));
      indices.push(i,i+2,i+1);
    };
    const off=pos.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      point(2*PI*i/nx,-cos(PI*j/ny),false);
      const ix=off+i+(nx+1)*j;
      if(i<nx&&j<ny)indices.push(ix,ix+nx+1,ix+1,ix+1,ix+nx+1,ix+nx+2);
    }
    for(let i=0;i<count;i++)point(2*PI*rand(),2*rand()-1,true);
  }
  const ink=new C(0x2c1916), tawny=new C(0xba7644), grey=new C(0x6b4939), buff=new C(0xeab67f);
  const cream=new C(0xffe6c2), white=new C(0xfff5dc);
  function agouti(x,y,z,p){
    const f=.085*sin(p.x*170+p.y*87+sin(p.z*121))+.075*cos(p.z*196-p.y*54)
      +.09*cos(p.x*215+p.y*46+p.z*65+2*cos(p.y*56));
    return tawny.clone().lerp(grey,sat(y*.66+.06+f+abs(x)*.16))
      .lerp(ink,sat((y-.63)*1.36+f)).lerp(cream,sat((-y-.3+f*.48)*3.2));
  }
  coat(pelvis,[0,.191,.008],[.105,.115,.237],agouti,11100,.018,[0,-.53,1],
    (p,x,y,z)=>{p.x*=1+.23*z;p.y=p.y*(1+.18*z)+.01*cos(PI*z)},
    chest,p=>.5-p.z/.22);
  coat(chest,[0,.216,-.172],[.073,.083,.088],(x,y,z,p)=>agouti(x,y,z,p).lerp(tawny,.35),
       1150,.013,[0,-1,1],null,head,p=>(-.136-p.z)/.10);
  coat(head,[0,.239,-.237],[.070,.07,.089],(x,y,z,p)=>{
    const blaze=sat(1-abs(y-.38)*6-abs(z+.12)*1.6);
    return agouti(x,y,z,p).lerp(buff,.14+.56*blaze);
  },2150,.011,[0,-.28,1],(p,x,y,z)=>{p.x*=1+.17*z;p.y+=z*.011});
  coat(head,[0,.21,-.293],[.046,.035,.046],(x,y,z)=>buff.clone().lerp(cream,sat(.4-y)),420,.008);
  coat(head,[0,.226,-.338],[.012,.008,.005],0x4d2b25);
  coat(bob,[0,.203,.254],[.043,.047,.06],(x,y,z)=>white.clone().lerp(ink,sat((y-.26-z*.47)*5)),
    1350,.016,[0,.44,1]);
  for(const side of [-1,1]){
    const s=side;
    coat(head,[s*.055,.255,-.256],[.012,.016,.017],0x3b2416);
    coat(head,[s*.06,.256,-.258],[.01,.012,.013],0x160e0b);
    coat(head,[s*.069,.26,-.262],[.0024,.0025,.0028],0xfff9ef);
    const ear=joint(head,s*.026,.279,-.204);ears.push(ear);
    const tip=joint(ear,s*.026,.392,-.204);tips.push(tip);
    coat(ear,[s*.013,.374,-.204],[.027,.108,.012],(x,y,z)=>{
      const edge=abs(x);
      const c=tawny.clone().lerp(grey,sat(.3+.4*y)).lerp(cream,sat((edge-.57)*3));
      if(z<0)c.lerp(new C(0xc98c70),sat((.85-edge)*3));
      return c.lerp(ink,sat((y-.51+edge*.13)*6));
    },1130,.008,[0,1,.2],(p,x,y,z)=>{
      p.x=p.x*(1+.19*y)+s*.013*y;
      p.z+=.010*(1-x*x)+.010*y*y;
    },tip,p=>(p.y-.347)/.089);
    for(const rear of [true,false]){
      const base=rear?pelvis:chest;
      const x=s*(rear?.068:.046), z=rear?.105:-.102;
      const L=rear?.139:.096, M=rear?.149:.104, F=rear?.128:.076;
      const thigh=joint(base,x,.19,z), shank=joint(base,x,.19-L,z), foot=joint(base,x,.19-L-M,z);
      limbs.push({s,rear,thigh,shank,foot,L,M,F});
      coat(thigh,[x,.19-L*.4,z],rear?[.055,.103,.083]:[.032,.069,.043],
        (x,y,z,p)=>agouti(x,y*.64,z,p).lerp(tawny,.17),rear?2050:520,rear?.015:.010,
        [0,-1,.45],(p,x,y)=>{p.x*=1+.41*y;p.z*=1+.32*y});
      coat(shank,[x,.19-L-M*.47,z],rear?[.021,.087,.024]:[.014,.063,.017],
        (x,y,z)=>tawny.clone().lerp(buff,.42-y*.3),440,.009,[0,-1,.3],(p,x,y)=>{p.x*=1+.35*y;p.z*=1+.35*y});
      coat(foot,[x,.19-L-M,z-F*.4],[rear?.019:.016,.016,F*.58],
        (x,y,z)=>buff.clone().lerp(cream,sat(.4-.7*y-.4*z)),280,.007,[0,0,-1]);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geom.setAttribute('skinIndex',new T.Uint16BufferAttribute(bi,4));
  geom.setAttribute('skinWeight',new T.Float32BufferAttribute(bw,4));
  geom.setIndex(indices);
  pos.length=normal.length=rgb.length=bi.length=bw.length=indices.length=0;
  const mesh=new T.SkinnedMesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  // Warm grazing light through the thin edges of the coat. Estimate the
  // forward-scattered component in view space so it tracks camera banking.
  mesh.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
      'vec3 toSun = mat3(viewMatrix) * vec3(-.45,.33,-.83);',
      'float fringe = pow(1.-abs(clamp(dot(normal,normalize(vViewPosition)),-1.,1.)),3.);',
      'float edgeLight = smoothstep(-.27,.45,dot(normal,toSun));',
      'outgoingLight += fringe * (.06+.56*edgeLight)*vec3(1.,.60,.24)*(.4+min(diffuseColor.r,1.));',
      '#include <opaque_fragment>'
    ].join('\n'));
  };
  mesh.add(pelvis);mesh.bind(new T.Skeleton(bones));
  mesh.boundingSphere=new T.Sphere(new V(0,.25,0),.82);
  mesh.castShadow=true; mesh.receiveShadow=true;root.add(mesh);
  const cv=document.createElement('canvas');cv.width=cv.height=96;
  const ctx=cv.getContext('2d'), shade=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [r,a] of [[0,1],[.38,.84],[.66,.44],[1,0]])shade.addColorStop(r,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=shade;ctx.fillRect(0,0,96,96);
  const stamp=new T.CanvasTexture(cv);
  function shadeMesh(){
    const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
      color:0x29141a,transparent:true,depthWrite:false,map:stamp,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
    }));m.rotation.x=-PI/2;root.add(m);return m;
  }
  const under=shadeMesh(),shadow=shadeMesh(),contacts=limbs.map(()=>shadeMesh());
  // Short-lived fragments are batched together. Each gait cycle has a stable
  // seed. Their positions depend only on the simulation clock and trajectory.
  const debrisShape=new T.BufferGeometry();
  debrisShape.setAttribute('position',new T.Float32BufferAttribute([
    0,.22,0, 0,-.1,-1, .42,0,-.46, .33,-.07,.08, .16,.11,.62, 0,.03,1,
    -.3,-.16,.47, -.46,-.06,-.11, -.18,.012,-.61
  ],3));
  debrisShape.setIndex([0,1,2,0,2,3,0,3,4,0,4,5,0,5,6,0,6,7,0,7,8,0,8,1]);
  debrisShape.computeVertexNormals();
  const bits=new T.InstancedMesh(debrisShape,new T.MeshLambertMaterial({side:T.DoubleSide}),96);
  bits.name='Hind paw scatter';
  bits.instanceMatrix.setUsage(T.DynamicDrawUsage);
  bits.frustumCulled=false;root.add(bits);
  const pose=new T.Object3D(), particleColor=new C(), localOrigin=new V();
  const autumn=[0xc15c12,0xb3350c,0xfcae2b,0xd0791f,0xc29141,0xe1b25a,0x794323,0x643319];
  const hash=n=>{n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);return ((n^(n>>>15))>>>0)/4294967296};
  function scatter(t,phase,k,turn,duck,speed) {
    const last=Math.floor(phase-.815);
    let n=0;
    for(let event=last;event>=last-2;event--){
      const begin=(event+.815)/3.9,elapsed=t-begin;
      if(elapsed>.57)continue;
      localOrigin.set(turn*elapsed*elapsed*2,0,speed*elapsed);
      for(let i=0;i<26;i++){
        const seed=event*1024+i*18, side=i%2===0?-1:1;
        const a=elapsed-.038*hash(seed+1);
        if(a<=0)continue;
        const leaf=i<3, dry=i<10;
        const launch=((leaf?1.5:.58)+hash(seed+2)*(leaf?1.13:1.31))*(1-.21*duck);
        const height=a*(launch-4.905*a);
        if(height<0)continue;
        const kick=(.51+1.48*hash(seed+3))*(.81+.31*k);
        const dx=side*(.078+a*kick)+.022*sin(a*24+seed);
        const dz=.145+a*(.6+1.34*hash(seed+4));
        const flutter=leaf?.028*sin(a*39+seed):0;
        const scale=(leaf?.021+.021*hash(seed+5):.003+.011*hash(seed+5))*sat(a*65)*sat(height*16);
        pose.position.set(localOrigin.x+dx+flutter,localOrigin.y+.016+height,localOrigin.z+dz);
        pose.rotation.set(a*(14+hash(seed+6)*26)+seed,a*13+seed*3,a*7+flutter*12);
        pose.scale.set(scale*(leaf?1.37:dry?.51:1.42),scale,scale);
        pose.updateMatrix();bits.setMatrixAt(n,pose.matrix);
        particleColor.setHex(autumn[(leaf?0:dry?4:6)+Math.floor(hash(seed+7)*(leaf?4:2))]);
        bits.setColorAt(n++,particleColor.multiplyScalar(.69+.8*hash(seed+8)));
      }
    }
    bits.count=n; bits.instanceMatrix.needsUpdate=true;
    if(bits.instanceColor)bits.instanceColor.needsUpdate=true;
  }
  // Periodic cubic stride samples. Hind feet pass outside the tucked forelegs.
  const wave=(phase,values)=>{
    const f=(phase+1)%1*values.length, i=Math.floor(f), u=f-i;
    const a=values[(i+values.length-1)%values.length],b=values[i],c=values[(i+1)%values.length],d=values[(i+2)%values.length];
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
  };
  const hipY=[.24,.29,.32,.315,.278,.227,.176,.138,.137,.178];
  const shoulderY=[.285,.304,.294,.243,.188,.149,.142,.166,.208,.254];
  const stretch=[1.04,1.06,1.08,1.08,1.02,.87,.73,.68,.76,.92];
  const rearPath=[
    [.24,.257,.248,.207,.144,.04,-.065,-.116,-.014,.126],
    [.133,.17,.204,.214,.18,.125,.075,.032,.027,.075],
    [-1.72,-2.17,-2.56,-2.32,-1.7,-1.26,-.56,-.16,-.12,-.50]
  ];
  const frontPath=[
    [.009,-.055,-.134,-.146,-.092,.054,.113,.098,.072,.045],
    [.148,.175,.16,.089,.017,.043,.098,.112,.137,.141],
    [-1.8,-1.22,-.52,-.23,-.05,-.39,-1.33,-2.26,-2.7,-2.38]
  ];
  const interpolate=(a,b,u)=>a+(b-a)*u;
  function update(t,speed=9,turn=0,duck=0) {
    const phase=t*3.9, p=phase-Math.floor(phase), w=p*2*PI, k=sat((speed-3)/10);
    const bend=Math.min(1,Math.abs(turn));
    turn=Math.max(-1,Math.min(turn,1));duck=sat(duck);
    // Low, fast strides on a turn, with the chest reaching forward first.
    const aerial=1-.24*bend-(1-k)*.17+.072*sin(4.91*t)+.04*cos(8.39*t);
    const h=interpolate(.142+(wave(p,hipY)-.137)*aerial,.16+.056*(.5-.5*cos(w+1.69)),duck);
    const c=interpolate(.139+(wave(p,shoulderY)-.139)*aerial,.145+.046*(.5-.5*cos(w+2.4)),duck);
    const ext=interpolate(wave(p,stretch),1+.084*cos(w-1.27),duck);
    const recoil=sin(w-.5)*.008;
    pelvis.position.set(recoil-.032*turn,h,.105*ext);
    chest.position.set(.065*turn-.003*sin(w-.4),c-h,-.207*ext);
    chest.rotation.z=-turn*(.28+.05*sin(w));
    head.position.set(.025*turn,interpolate(.044+.009*sin(w),.021,duck),-.099-.017*duck);
    head.rotation.set(interpolate(.045+.118*cos(w)-.06*bend,-.11,duck),
        -.34*turn+.047*sin(w)+.035*sin(t*7.8),.135*turn);
    bob.rotation.x=-.26-.31*sin(w-.63)-.16*bend;
    bob.rotation.y=.17*sin(w+.46)+.36*turn;
    // Offset tip bones lag each ear base. The fold is fully time-reversible.
    for(let i=0;i<2;i++){
      const s=i===0?-1:1, l=w-.4*s;
      const flick=sin(t*6.7+s)*.089+.048*cos(l*2+s);
      ears[i].rotation.set(interpolate(.35+.35*k+.36*sin(l-.74)+flick+.11*bend,1.39,duck),
        .18*s+.09*turn,interpolate(-s*(.27+.085*cos(l))+turn*.32+.07*sin(l*2),-.13*s,duck));
      tips[i].rotation.set(interpolate(.18*sin(l-1.65)-.04+flick,.04,duck),.14*cos(l+1.6),
         (.13*sin(l-.42)+s*.11*cos(t*8.+s)+.12*turn)*(1-duck));
    }
    let j=0;
    for(const leg of limbs){
      const {s,rear,thigh,shank,foot,L,M,F}=leg;
      const cycle=p+s*((rear?.012:.026)+turn*.012);
      const path=rear?rearPath:frontPath;
      const pitch=wave(cycle,path[2]);
      const dz=wave(cycle,path[0])*(.89+.11*k)*(1-.058*turn*s);
      const base=rear?h:c, roll=rear?0:chest.rotation.z;
      const ankle=Math.max(.018+Math.max(0,-sin(pitch))*F,wave(cycle,path[1])*(1-.37*duck-.12*bend));
      const dy=(ankle-base-foot.position.x*sin(roll))/cos(roll);
      const dist=hypot(dy,dz), scale=Math.max(1,dist/(L+M));
      const angle=atan2(-dz,-dy);
      const D=Math.min(L+M,dist);
      const a=angle+(rear?1:-1)*Math.acos(Math.max(-1,Math.min(1,(L*L+D*D-M*M)/(2*L*D))));
      const ky=-L*cos(a)*scale,kz=-L*sin(a)*scale;
      const b=atan2(kz-dz,ky-dy);
      thigh.rotation.x=a; thigh.scale.y=scale;
      shank.position.y=ky;shank.position.z=kz;
      shank.rotation.x=b;shank.scale.y=scale;
      foot.position.y=dy;foot.position.z=dz;foot.rotation.set(pitch,-turn*.24,0);
      const spot=contacts[j++];
      spot.position.set(pelvis.position.x+(rear?0:chest.position.x)+foot.position.x*cos(roll)-dy*sin(roll),.025,
         pelvis.position.z+(rear?0:chest.position.z)+dz-F*.49*cos(pitch));
      spot.scale.set(.085+ankle*.31,.108+F*.6+ankle*.24,1);
      spot.material.opacity=.58*sat(1.-(ankle+Math.min(0,sin(pitch))*F)/.16);
    }
    const height=(h+c)*.5;
    under.position.set(0,.026,0); under.scale.set(.35+height*.4,.63*ext+height*.31,1);
    under.material.opacity=.98-1.48*height;
    const yaw=root.rotation.y,dx=height*1.36,dz=height*2.51;
    shadow.position.set(dx*cos(yaw)-dz*sin(yaw),.022,dx*sin(yaw)+dz*cos(yaw));
    shadow.scale.set(.4+height*.31,.85*ext+.14,1);shadow.material.opacity=.35;
    scatter(t,phase,k,turn,duck,speed);
  }
  update(0,9,0);
  return {root,update};
}
