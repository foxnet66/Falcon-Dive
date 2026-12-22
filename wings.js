// Eye-space falcon. Each primary bends over the carpal joint, with shorter
// rows of coverts overlaying the broad inner vanes. Dimensions are metres.
function createFalcon(THREE,camera){
  const T=THREE,V=T.Vector3,pi=Math.PI,S=Math.sin,C=Math.cos;
  let seed=91375;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Each vane has a pale spine, asymmetrical herringbone grain, scalloped
  // crossbars and a translucent-looking amber trailing margin.
  const atlas=document.createElement("canvas");atlas.width=1024;atlas.height=768;
  const ctx=atlas.getContext("2d"),bitmap=ctx.createImageData(1024,768);
  const clamp=n=>Math.max(0,Math.min(1,n));
  const palette=[[115,76,59],[144,97,67],[86,65,56],[211,182,146]];
  const quill=[96,78,53],light=[176,126,75];
  for(let y=0;y<768;y++)for(let x=0;x<1024;x++){
    const slot=x>>8,l=y/767,r=(x%256-127.5)/127.5,f=Math.abs(r);
    const q=114*l-12*f*(1-l*.63)+2.1*f*f+S(12*l+slot)*.4;
    const grain=S(q*6.28)*.064+S(q*12.93)*.034+(rng()-.5)*.123;
    const shaft=clamp(1.4-f/(.025-.017*l))*(1-l*.64);
    const edge=clamp((f-.81)*5.1+grain*2.1)*(.6-.26*r)+clamp((l-.906)*9+grain*1.9)*.57;
    const blaze=clamp(S(29*l-2.8*f+slot*3.2+S(r*10)*.32)*3-.7+grain*4)*clamp((f-.07)*3)*clamp((.93-l)*6);
    let a=(.53+.48*l+grain)*(1-.14*r+.05*S(f*6.4))*(1-.33*clamp((l-.72)*5));
    const col=palette[slot],k=(y*1024+x)*4;
    for(let c=0;c<3;c++){
      const band=slot===3?-col[c]*.56:quill[c]*(r>0?.59:.24);
      bitmap.data[k+c]=a*(col[c]+blaze*band)+quill[c]*shaft+light[c]*edge*(slot===3?.31:1);
    }
    bitmap.data[k+3]=255;
  }
  ctx.putImageData(bitmap,0,0);
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const vane=new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.68,vertexColors:true,emissiveMap:map,emissive:0x6f4e33});
  const mesh=(g,m,parent)=>{
    const o=new T.Mesh(g,m);o.frustumCulled=false;parent.add(o);return o;
  };
  function sheet(){
    const pos=[],uv=[],id=[],colors=[],motion=[];
    function patch(h,w,slot,lum,fn){

      for(let i=0;i<=h;i++)for(let j=0;j<=w;j++){
        const n=pos.length/3,l=i/h,r=j/w*2-1;
        const [x,y,z,u=0,v=0,k=0,q=1]=fn(l,r);
        pos.push(x,y,z);motion.push(u,v,k);
        colors.push(lum*q,lum*q,lum*q);
        uv.push((slot+.50+r*.475)*.25,1-(.017+.965*l));
        if(i&&j)id.push(n-w-2,n-w-1,n,n-w-2,n,n-1);
      }
    }
    function finish(parent){
      const g=new T.BufferGeometry();
      for(const [key,arr,size] of [['position',pos,3],['uv',uv,2],['color',colors,3]]){
        g.setAttribute(key,new T.Float32BufferAttribute(arr,size));
      }
      g.setIndex(id);g.computeVertexNormals();
      return mesh(g,vane,parent);
    }
    return {patch,finish,pos,motion};
  }
  function width(l){return .055+.945*Math.pow(Math.sin(pi*Math.pow(.04+.96*l,1.32)),.38)}
  function wing(parent){
    const a=sheet();
    // A tapered, swept fan. s counts primary shafts, t increases from the
    // shoulder to the far tip. Varying depth models leading-edge camber.
    function span(s,t,loft,ripple,shade){
      const v=Math.max(0,t),u=Math.max(-1,s);
      const x=.693+.046*u-.04*v+(.203+.038*u)*v*v-.032*S(pi*v);
      const y=-.704-.011*u+(.919-.004*u-.0061*u*u)*v-.032*S(pi*v)-.591*(1-v)**4;
      const d=.87+.156*v-.009*u-.036*S(pi*v)-loft;
      return [x*d,y*d,-d,v,u,ripple,shade];
    }
    // Backing is entirely under the wrist feathers, short of the free tips.
    a.patch(12,12,2,.47,(l,r)=>span(.05+4.85*(1+r),l*.52,-.024,0,1));
    const heights=[.816,.956,1,.934,.89,.85,.815,.799,.78,.76];
    for(let j=0;j<10;j++){
      const h=heights[j]-.017*rng(),phase=rng()*6;
      a.patch(28,8,j===0?0:2,1.28+rng()*.25,(l,r)=>{
        const t=.19+(h-.19)*l;
        // Outer vane is narrower. The leading emargination separates the
        // fingers while the inner three quarters stay overlapped.
        const width=(.84-.272*clamp((l-.49)*4)-.26*clamp((l-.76)*4))*
          Math.sqrt(clamp((1.003-l)*13))*clamp(.35+l*6);
        const u=j+width*r*(r<0?.86:1.12)+.065*S(l*5+phase)*l;
        const z=.0045*(1-r*r)+.008*r+.002*C(phase+l*7);
        return span(u,t,z,l*l*(.6+.35*C(phase)),.81+.29*l+.54*clamp(-r*5-3.7));
      });
    }
    // Irregular staggered coverts: compact round shoulder feathers grade
    // into long, arched shields towards the wrist.
    const rows=[[.005,.202,24],[.085,.313,19],[.162,.401,16],[.246,.502,13],[.317,.608,10]];
    for(let row=0;row<rows.length;row++){
      const [start,end,count]=rows[row],step=9.4/count;
      for(let i=0;i<count;i++){
        const b=i*step-.11+step*(.31*(row%2)+.14*rng());
        const tip=end+(.21*rng()-.12)*(end-start)-.028*C(.85*b+row*.38);
        const wl=step*(.84+.16*rng()),offset=rng()*2*pi;
        a.patch(12,6,i===0?1:Math.floor(rng()*3),i===0?1.69:1.12+.32*rng(),(l,r)=>{
          const t=start+(tip-start)*l;
          const u=b+wl*r*width(l)+(.24+.09*b)*l+.038*S(pi*l+offset)-.06*row;
          const z=.012*(5-row)+.005*l+.003*r+.006*(1-r*r)+.0017*S(pi*l+offset);
          return span(u,t,z,l*l*.21,.7+.45*l+.28*clamp(-r*6-4.5));
        });
      }
    }
    const object=a.finish(parent),g=object.geometry,P=g.attributes.position;
    P.setUsage(T.DynamicDrawUsage);
    const base=new Float32Array(a.pos),motions=new Float32Array(a.motion);
    return (t,s,{flap,dive,brake,bank,speed},phase)=>{
      object.visible=dive<.99;
      if(!object.visible)return;
      const f=P.array,phi=phase+s*.055;
      const bob=.037*S(t*2.76+s*.57)+.023*S(4.5*t+s*2);
      const turn=Math.max(-.7,Math.min(.7,bank*s));
      const drive=flap*(1-dive),stroke=S(phi),wrist=S(phi-.69),fan=S(phi-1.53);
      const amplitude=.005+Math.min(.013,speed*.00020);
      const sweep=bob+.61*turn+.445*drive*stroke;
      const curl=.26*drive*(wrist-stroke)+.28*drive*(fan-stroke);
      const fold=.15*drive*(1-C(phi))+.32*dive;
      const advance=.089*drive*C(phi-.67)+.018*S(3.1*t+s);
      for(let i=0;i<f.length;i+=3){
        const v=motions[i],u=motions[i+1],tip=motions[i+2],flex=v*v;
        const gust=amplitude*S(t*17-v*9+s*2-u*.93)*tip;
        const lift=sweep*(.18+v)+curl*flex-.067*drive;
        f[i]=base[i]+(.034+.057*S(t*1.07+s*.53))*(1-brake)+.29*dive-.083*brake-.044*turn+(.055*dive-.013*brake+.04*turn-.31*fold)*flex;
        f[i+1]=base[i+1]+lift-.075*(1-brake)+brake*(.064+.254*v)-dive*(.27+.46*v)+gust;
        f[i+2]=base[i+2]+(fold+advance)*v+.028*brake*v+.63*gust;
      }
      P.needsUpdate=true;
    };
  }
  const gold=new T.MeshStandardMaterial({color:0xd68f2b,vertexColors:true,roughness:.61});

  const horn=new T.MeshStandardMaterial({color:0x302928,vertexColors:true,roughness:.31});
  const down=new T.MeshStandardMaterial({color:0xb7946b,roughness:.95});
  const node=(parent,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o};
  // Tapered rings along the centerline give each sickle a sharp, recurved tip.
  function tube(parent,knots,radii,material,sides=10){
    const line=new T.CatmullRomCurve3(knots.map(k=>new V(...k)));
    const shin=material===gold && knots.length===4;
    const n=shin?48:material===gold?28:(knots.length-1)*4;
    const g=new T.TubeGeometry(line,n,1,sides,false);
    const a=g.attributes.position,norm=g.attributes.normal,colors=[];
    for(let i=0;i<=n;i++){
      const u=i/n,p=line.getPointAt(u),h=line.getUtoTmapping(u)*(knots.length-1);
      const j=Math.min(knots.length-2,Math.floor(h)),r=radii[j]+(radii[j+1]-radii[j])*(h-j);
      for(let k=0;k<=sides;k++){
        const idx=i*(sides+1)+k;
        const band=shin?(.5-.5*C(pi*.5*i+.55*S(2*pi*k/sides))):0;
        const ridge=material===gold&&!shin?clamp(norm.getY(idx)*1.2)*(.5-.5*C(pi*.43*i)):0;
        const radius=r*(1+.054*band+.19*ridge);
        const value=material===horn?.24+(1-u)**4*3.4:shin?.58+.47*band+.045*S(k*1.53):1-.3*S(3*pi*u)**8+.25*ridge;
        colors.push(value,value,value);
        a.setXYZ(idx,p.x+norm.getX(idx)*radius,p.y+norm.getY(idx)*radius,p.z+norm.getZ(idx)*radius);
      }
    }
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();return mesh(g,material,parent);
  }
  function leg(parent){
    const thigh=node(parent);
    tube(thigh,[[0,0,0],[0,.126,-.275],[-.018,.20,-.399],[-.038,.244,-.46]],[.119,.092,.068,.032],down,16);
    const a=sheet();
    for(let i=0;i<7;i++)for(let j=0;j<19;j++){
      let a0=(j+.46*(i%2)+.16*rng())/19*2*pi,h0=i/8.7,len=.15+rng()*.105;
      a.patch(8,4,3,.79+.43*rng(),(l,r)=>{
        const h=h0+l*len,ang=a0+r*.238*width(l)+.029*S(7*l+j);
        const R=.137-.055*h-.037*h**4+.019*l+.0016*S(l*pi+j)+.0045*(1-r*r);
        return [-.034*h*h+R*C(ang),.235*h+R*S(ang)*.89,-.46*h+.46*R*S(ang)];
      });
    }
    a.finish(thigh);
    tube(thigh,[[-.037,.231,-.418],[-.055,.25,-.50],[-.082,.246,-.61],[-.085,.225,-.659]],[.048,.031,.025,.035],gold,16);
    const palm=node(thigh,-.083,.215,-.64),toes=[];
    palm.rotation.y=.155;
    for(let i=0;i<4;i++){
      const digit=node(palm,(i===3?-.005:(i-1)*.023),0,0);
      const k=i===1?1.27:i===3?.68:i===0?.91:1.04;
      digit.scale.set(1,1,k);
      tube(digit,[[0,0,0],[0,.012,-.035],[0,.010,-.063],[0,-.017,-.093],[0,-.035,-.102]],[.023,.018,.015,.016,.009],gold);
      tube(digit,[[0,-.025,-.093],[0,-.049,-.115],[0,-.073,-.116],[0,-.095,-.101],[0,-.104,-.084]],[.015,.013,.0085,.004,.0003],horn);
      toes.push(digit);
    }
    return (t,s,reach)=>{
      thigh.visible=reach>.002;if(!thigh.visible)return;
      thigh.position.set(.312+.125*(1-reach)+.020*s*S(6*t),-.46-.47*(1-reach)+.019*S(7*t+s),-.335+.28*(1-reach));
      thigh.rotation.x=-.66*(1-reach)+.04*S(t*5+s);
      for(let i=0;i<4;i++){
        toes[i].rotation.y=i===3?pi-.58:-(i-1)*(.18+.56*reach);
        toes[i].rotation.x=(i===3?.66:-(i-1)*.09-.225)-.77*(1-reach)+.09*S(i+t*8);
      }
    };
  }
  const all=node(camera),sides=[-1,1].map(s=>{
    const h=node(all);h.scale.x=s;
    return {s,wing:wing(h),leg:leg(h)};
  });
  return function update(t,state){
    const args={dive:0,flap:0,brake:0,reach:0,bank:0,speed:22,...state};
    const lens=Math.tan(camera.fov*pi/360)/.57735;
    all.scale.set(lens*camera.aspect/(16/9),lens,1);
    for(const side of sides){
      side.wing(t,side.s,args,t*13.5+.28*S(t*2));
      side.leg(t,side.s,args.reach);
    }
  };
}
