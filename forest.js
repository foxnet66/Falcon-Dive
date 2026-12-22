// Autumn deciduous woodland. All bark, leaf sprays and distant crowns are
// drawn once from a seed. Geometry stays in world coordinates for the wind.
function createForest(THREE,scene,ground,track,quality){
  const T=THREE,V=T.Vector3, C=T.Color;
  let seed=11082341;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),
    r=(a,b)=>a+(b-a)*rand(),tau=2*Math.PI,cos=Math.cos,sin=Math.sin;
  function texture(size,paint,repeat=false){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');paint(ctx,size,canvas);
    const tex=new T.CanvasTexture(canvas);
    tex.colorSpace=T.SRGBColorSpace;
    if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
    return tex;
  }
  function line(ctx,x,y,X,Y,w,c){
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
  }
  const barkTex=texture(512,(ctx,S)=>{
    ctx.fillStyle='#9a8475';ctx.fillRect(0,0,S,S);
    for(let i=0;i<1900;i++){
      let x=r(0,S),y=r(-130,S),len=r(6,145),d=r(-6,6),w=r(1,6);
      const c=rand()<.5?'rgba(37,26,20,.32)':'rgba(250,228,196,.21)';
      for(let j=0;j<5;j++){
        let X=x+r(-2,2)+d*.2,Y=y+len*.2;
        line(ctx,x,y,X,Y,w*(1-Math.abs(j-2)*.39),c); x=X;y=Y;
      }
    }
    for(let i=0;i<24000;i++){
      ctx.fillStyle=rand()<.5?'#fff4':'#0005';
      ctx.fillRect(r(0,S),r(0,S),r(1,3),r(1,5));
    }
  },true);
  // Short irregular leaves with a separate sunlit half. Each bunch follows
  // the tips of a branching spray so the canopy has gaps at many scales.
  const leafTex=texture(1024,(ctx,S)=>{
    ctx.lineCap='round';
    for(let k=0;k<4;k++){
      ctx.save();ctx.translate((k%2)*512,Math.floor(k/2)*512);
      ctx.beginPath();ctx.rect(0,0,512,512);ctx.clip();
      const bunches=[];
      for(let i=0;i<14;i++){
        const a=r(-1.4,1.4), rad=r(108,198),
          X=256+sin(a)*rad,Y=296-cos(a)*rad*1.08;
        line(ctx,256,391,X,Y,r(2,4),'#472f29');
        for(let n=0;n<6;n++){
          const f=r(.3,1), x=256+(X-256)*f,y=391+(Y-391)*f,
            A=a+r(-1.8,1.8), L=r(28,68);
          const xx=x+sin(A)*L, yy=y-cos(A)*L;
          if(Math.hypot(xx-256,yy-256)>206)continue;
          line(ctx,x,y,xx,yy,1.35,'#725343');
          bunches.push([xx,yy,r(.6,1.1)]);
        }
      }
      for(let [x,y,shade] of bunches){
        for(let i=0;i<25;i++){
          const a=rand()*tau,d=rand()**.63*42,
            xx=x+cos(a)*d, yy=y+sin(a)*d,l=r(5,13),w=r(2.7,7);
          let v=Math.min(255,Math.floor((r(145,247)-.11*(yy-300))*shade));
          const ca=cos(a),sa=sin(a);
          ctx.fillStyle='rgb('+v+','+Math.floor(v*r(.76,1.06))+','+Math.floor(v*.87)+')';
          ctx.beginPath();ctx.moveTo(xx-ca*l,yy-sa*l);
          ctx.lineTo(xx-sa*w,yy+ca*w);ctx.lineTo(xx+ca*l,yy+sa*l);
          ctx.lineTo(xx+sa*w*.8,yy-ca*w*.8);ctx.closePath();ctx.fill();
          if(i%3===0)line(ctx,xx,yy,xx+ca*l,yy+sa*l,1.7,'#fff6');
        }
      }
      ctx.restore();
    }
  });
  // Crown impostors are lit in layers, from the shaded sub-canopy out to
  // exposed leaf tips. The final atlas tile holds a ragged fir silhouette.
  const crownTex=texture(1024,(ctx,S)=>{
    for(let k=0;k<4;k++){
      ctx.save();ctx.translate((k%2)*512,Math.floor(k/2)*512);
      ctx.beginPath();ctx.rect(0,0,512,512);ctx.clip();
      const lean=r(-22,22);
      const spray=(x,y,L,id,rot=0)=>{
        ctx.save();ctx.translate(x,y);ctx.rotate(rot);
        ctx.drawImage(leafTex.image,(id%2)*512,Math.floor(id/2)*512,512,512,-L/2,-L/2,L,L);
        ctx.restore();
      };
      const gradient=ctx.createLinearGradient(0,0,0,512);
      gradient.addColorStop(0,'rgba(255,224,165,.14)');
      gradient.addColorStop(.4,'rgba(72,47,22,.17)');
      gradient.addColorStop(.8,'rgba(25,17,15,.74)');
      gradient.addColorStop(1,'rgba(18,12,8,.94)');
      line(ctx,256,512,256+lean*.36,325,13,'#736256');
      line(ctx,256+lean*.36,325,256+lean,65,7,'#685547');
      if(k===3){
        for(let i=0;i<104;i++){
          const t=i/104,y=433-t*415,dx=256+lean*t;
          const len=(i%2?1:-1)*r(71,196)*(1-t**1.42);
          const dy=r(8,54)*(1-t)-16*t;
          line(ctx,dx,y,dx+len,y+dy,3,'#7e7666');
          for(let m=0;m<16;m++){
            const a=m/16,X=dx+a*len,Y=y+dy*a+10*sin(a*3.14);
            const l=r(12,31)*(1-.58*t);
            const tone=r(100,220);
            line(ctx,X,Y,X+len*.15,Y-l,r(3,6),'rgb('+tone+','+tone+','+tone+')');
            line(ctx,X,Y,X+len*.1,Y+l*.53,3,'#64645a');
          }
        }
      }else{
        const width=[162,124,160][k],height=[132,172,151][k],top=[172,209,211][k];
        let crown=[];
        for(let n=0;n<55;n++){
          const a=n*2.4,d=r(.19,1)**.5;
          let x=256+lean+cos(a)*d*width,y=top+sin(a)*d*height;
          line(ctx,256+lean*.36,r(242,380),x,y,r(2,7),'#5a4837');
          crown.push([x,y,r(97,159),Math.floor(rand()*4),r(-1.3,1.3)]);
        }
        // Separate deep foliage and sunlit crowns within each tree.
        crown.sort((a,b)=>b[1]-a[1]);
        for(let i=0;i<crown.length;i++){
          const [x,y,L,id,rot]=crown[i];
          if(i%19===0){
            ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(34,17,11,.19)';
            ctx.fillRect(0,0,512,512);ctx.globalCompositeOperation='source-over';
          }
          spray(x,y,L,id,rot);
        }
      }
      ctx.globalCompositeOperation='source-atop';ctx.fillStyle=gradient;ctx.fillRect(0,0,512,512);
      ctx.restore();
    }
  });
  barkTex.anisotropy=4;
  const bark=new T.MeshLambertMaterial({map:barkTex});
  // Deep grooves, lighter broken bark ridges and moss on the north face.
  bark.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
      vec3 fibre=texture2D(map, vMapUv).rgb;
      float ridge=texture2D(map, vMapUv*vec2(3.71,2.3)).r;
      diffuseColor.rgb *= max(vec3(.035),fibre*1.43-.075)*(.63+1.9*ridge);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.086,.089,.024),
        smoothstep(.34,.61,texture2D(map,vMapUv*.29).r)*.41);`);
  };
  const wind={value:0};
  function foliage(map){
    const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.32});
    mat.shadowSide=T.DoubleSide;
    mat.onBeforeCompile=s=>{
      s.uniforms.uLeafTime=wind;
      s.vertexShader='uniform float uLeafTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float breeze = sin(position.x*.23+position.z*.32+uLeafTime*1.7)
                      +.45*sin(position.x*.98+position.y*.74+uLeafTime*3.1);
        transformed.x += breeze*.053;
        transformed.z += breeze*.029;
      `);
      // Double-sided leaf cards share a soft crown normal on both sides.
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
    };
    return mat;
  }
  const leaves=foliage(leafTex);
  // Each remote tree uses one camera-facing sprite instead of two crossed
  // planes. Its base remains planted. Tilt the crown for steep aerial views.
  const distant=new T.MeshLambertMaterial({map:crownTex,alphaTest:.29,side:T.DoubleSide});
  distant.onBeforeCompile=s=>{
    s.vertexShader='attribute vec3 crownOffset;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 look=normalize(cameraPosition-position);
      vec3 across=normalize(vec3(look.z+.00001,0.,-look.x));
      vec3 skyward=normalize(mix(vec3(0.,1.,0.),cross(look,across),smoothstep(.28,.94,look.y)));
      transformed+=across*crownOffset.x+skyward*crownOffset.y;
    `);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
      T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
  };
  // Batches are split into small spatial blocks to allow frustum culling.
  class Batch{
    constructor(){this.p=[];this.n=[];this.uv=[];this.c=[];this.i=[];this.off=[]}
    vertex(P,N,u,v,col,lum){
      this.p.push(P.x,P.y,P.z);this.n.push(N.x,N.y,N.z);
      this.uv.push(u,v);this.c.push(col.r*lum,col.g*lum,col.b*lum);
    }
    emit(material,shadows){
      if(!this.i.length)return;
      const g=new T.BufferGeometry();
      for(let [key,data,n] of [['position',this.p,3],['normal',this.n,3],['uv',this.uv,2],['color',this.c,3]])
        g.setAttribute(key,new T.Float32BufferAttribute(data,n));
      if(this.off.length)g.setAttribute('crownOffset',new T.Float32BufferAttribute(this.off,3));
      g.setIndex(this.i);g.computeBoundingSphere();
      if(this.off.length)g.boundingSphere.radius+=21;
      material.vertexColors=true;
      const obj=new T.Mesh(g,material);if(!shadows)farBatches.push(obj);obj.castShadow=obj.receiveShadow=shadows;scene.add(obj);
    }
  }
  // Rounded normals and a brighter top give the leaf sprays volume.
  function card(buf,pos,w,h,a,b,slot,col,lum,flip=false){
    const dx=new V(cos(a)*w*.5,0,sin(a)*w*.5),
      dy=new V(-sin(a)*sin(b),cos(b),cos(a)*sin(b)).multiplyScalar(h*.5);
    const base=buf.p.length/3,u=(slot%2)*.5,v=slot>=2?0:.5;
    for(let j=-1;j<=1;j+=2)for(let i=-1;i<=1;i+=2){
      const P=pos.clone().addScaledVector(dx,i).addScaledVector(dy,j);
      const N=new V(i*cos(a)*.51-.10,j*.28+.76,i*sin(a)*.51-.15).normalize();
      buf.vertex(P,N,u+.25+(flip?-i:i)*.247,v+.25+j*.247,col,lum*(1+j*.32));
    }
    buf.i.push(base,base+1,base+2,base+1,base+3,base+2);
  }
  function remote(buf,P,w,h,slot,col){
    const base=buf.p.length/3,u=(slot%2)*.5,v=slot>=2?0:.5;
    const flip=rand()<.5?-1:1;
    for(let j=-1;j<=1;j+=2)for(let i=-1;i<=1;i+=2){
      const N=new V(i*.84-.16,.61+.36*j,.16-j*.55).normalize();
      buf.vertex(P,N,u+.25+flip*i*.246,v+.25+j*.246,col,(1+j*.54)*1.18);
      buf.off.push(i*w*.5,j*h*.5,0);
    }
    buf.i.push(base,base+1,base+2,base+1,base+3,base+2);
  }
  function limb(buf,path,radii,n,tint){
    const ref=new V(1,0,0);
    if(Math.abs(path[0].x-path[path.length-1].x)>Math.abs(path[0].z-path[path.length-1].z))ref.set(0,0,1);
    let height=0;
    for(let a=0;a<path.length;a++){
      const pt=path[a],prev=path[Math.max(a-1,0)],next=path[Math.min(a+1,path.length-1)];
      height+=pt.distanceTo(prev);
      const axis=next.clone().sub(prev).normalize();
      const X=axis.clone().cross(ref).normalize(),Z=axis.clone().cross(X).normalize();
      for(let i=0;i<=n;i++){
        let theta=i*tau/n;
        const N=X.clone().multiplyScalar(cos(theta)).addScaledVector(Z,sin(theta)),
          P=pt.clone().addScaledVector(N,radii[a]*(1+.093*sin(theta*3+height)));
        const j=buf.p.length/3;
        buf.vertex(P,N,i/n,height*.42,tint,a===0?.63:1);
        if(a&&i)buf.i.push(j-n-2,j-n-1,j,j-n-2,j,j-1);
      }
    }
  }
  const tones=[0xff6b12,0xff8c16,0xf9530c,0xe43b0a,0xeb4c0d,0xfbc125,0xd92b0c,0xf49a1b,0xf56c11,0xff9a14,0xfa7410,0xb84616];
  function autumn(x,z){
    const cluster=.5+.24*sin(x*.084+z*.076)+.25*cos(x*.14-z*.041);
    const c=cluster>.80?0xffb820:cluster<.24?0xda340d:tones[Math.floor(rand()*tones.length)];
    return new C(c).multiplyScalar(r(.83,1.26));
  }
  function tree(stems,sprays,x,z,H){
    const y=ground(x,z)-.22;
    const R=H*r(.010,.028),shade=new C(rand()<.27?0xf7ddbe:0x877169).multiplyScalar(r(.68,1.31)),
      tint=autumn(x,z);
    const leapX=r(-.11,.11),leapZ=r(-.11,.11);
    const trunk=[];
    for(let i=0;i<7;i++){
      const f=[0,.044,.30,.52,.67,.77,.91][i];
      trunk.push(new V(x+H*(leapX*f+r(-.012,.012)),y+H*f,z+H*(leapZ*f+r(-.012,.012))));
    }
    limb(stems,trunk,[1.76,1.15,.87,.65,.5,.32,.075].map(k=>k*R),quality?9:6,shade);
    // Trunk flares into tapered root buttresses and broken lower limbs.
    const edge=Math.abs(x-track(z))<14;
    if(edge){
      for(let k=0;k<(quality?5:3);k++){
        const a=k*2.4+r(-.3,.3),w=R*r(2.4,5);
        const toe=trunk[0].clone().add(new V(cos(a)*w,.09,sin(a)*w));
        const arch=trunk[0].clone().lerp(toe,.48);
        arch.y+=2*R;
        limb(stems,[trunk[1].clone().lerp(trunk[2],.12),arch,toe],[R*.71,R*.56,R*.19],4,shade);
      }
      for(let j=0;j<2;j++){
        const knot=trunk[1].clone().lerp(trunk[2],r(.37,.94));
        const A=r(0,tau),d=H*r(.05,.147);
        const fork=knot.clone().add(new V(d*cos(A),.35*d,d*sin(A)));
        const tip=fork.clone().add(new V(d*.5*cos(A+.45),d*.38,d*.5*sin(A+.45)));
        limb(stems,[knot,fork,tip],[R*.28,.026,.007],4,shade);
      }
    }
    const count=quality?12:9,phase=rand()*tau;
    const spreadY=rand()<.26?.26:r(.35,.53);
    const width=r(.18,.28);
    for(let j=0;j<count;j++){
      const t=j/(count-1),angle=phase+2.39996*j;
      const index=2+Math.floor(t*3.4);
      const anchor=trunk[index].clone().lerp(trunk[index+1],rand()*.48);
      const spread=H*width*r(.7,1.13)*Math.sqrt(1.1-t*t);
      const end=new V(x+H*leapX*.69+spread*cos(angle),y+H*(spreadY+(.98-spreadY)*t+r(-.059,.065)),z+H*leapZ*.69+spread*sin(angle));
      const elbow=anchor.clone().lerp(end,.47);
      elbow.y-=H*r(.018,.055);
      elbow.x+=H*r(-.021,.021);
      const radius=R*r(.25,.46)*(1-.6*t);
      limb(stems,[anchor,elbow,end],[radius,radius*.65,.013],4,shade);
      const lum=.48+.75*t,wt=H*r(.26,.43);
      const col=tint.clone().lerp(new C(0xffbc25),r(0,.16));
      for(let m=0;m<(quality?3:2);m++){
        const P=end.clone();
        P.x+=r(-.20,.20)*wt;P.z+=r(-.20,.20)*wt;P.y+=wt*r(-.13,.11);
        if(m===0&&edge)card(sprays,P,wt*.85,wt*.71,angle+.38,-.8,j%4,col,lum*.71);
        card(sprays,P,wt*1.32,wt,angle+m*1.36,m===1?1.22:r(-.56,.54),Math.floor(rand()*4),col,lum*r(.85,1.35),rand()<.5);
      }
      if(quality){
        const tip=elbow.clone().lerp(end,.71);
        tip.x+=cos(angle+1.2)*H*.113;tip.z+=sin(angle+1.2)*H*.113;
        tip.y+=H*r(-.04,.11);
        limb(stems,[elbow,tip],[radius*.5,.007],3,shade);
        card(sprays,tip,wt*.83,wt*.78,angle+.55,r(-.7,.7),Math.floor(rand()*4),col,lum);
      }
    }
  }
  const farBatches=[];const river=x=>-115+30*sin(x*.015)+12*cos(x*.031);
  const aisle=z=>z>90?45:z>0?20:6+15*Math.exp(-(((z+146)/22)**2));
  // Soft woodland occlusion extends beyond the dynamic sun shadow camera.
  // One texel per metre. Project along the negative sun direction, adding
  // broad ambient shade at the trunk and tapering the outer forest edge.
  const terrain=scene.userData.woodShade,size=1152;
  const shadeMap=Array.isArray(terrain)?new Uint8Array(size*size).fill(255):null;
  function stamp(cx,cz,L,W,strength){
    cx+=size*.5;cz+=size*.5;
    const reach=Math.ceil(Math.max(L,W)),A=1/(L*L),B=1/(W*W);
    for(let j=Math.max(0,Math.floor(cz-reach));j<Math.min(size,cz+reach);j++){
      const dz=j+.5-cz;
      for(let i=Math.max(0,Math.floor(cx-reach));i<Math.min(size,cx+reach);i++){
        const dx=i+.5-cx,u=dx*.476+dz*.879,v=dz*.476-dx*.879;
        const m=1-(u*u*A+v*v*B);
        if(m<=0)continue;
        const idx=i+j*size;
        shadeMap[idx]=Math.max(56,shadeMap[idx]*(1-strength*m*m*(3-2*m)));
      }
    }
  }
  function shadeTree(x,z,H,near){
    if(!shadeMap)return;
    stamp(x,z,H*.59,H*.47,near?.36:.49);
    stamp(x+H*.83,z+H*1.51,H*1.27,H*.38,near?.16:.43);
  }
  // Curved fern fronds and wild grass seed heads. One transparent cutout
  // per spray, with several sprays rooted at each clump.
  const fernTex=texture(512,ctx=>{
    for(let k=0;k<4;k++){
      ctx.save();ctx.translate((k%2)*256,Math.floor(k/2)*256);
      ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
      for(let i=0;i<9;i++){
        const lean=r(-118,118),height=r(96,231);
        let X=128,Y=246;
        for(let j=1;j<=22;j++){
          const t=j/22;
          const x=128+t*lean,y=246-height*t+Math.abs(lean)*.71*t**2;
          line(ctx,X,Y,x,y,2.3-t,'#a39069');
          const L=Math.sin(t*Math.PI)**.72*r(9,22);
          const v=Math.floor(139+t*78+r(-18,23));
          for(let side of [-1,1]){
            line(ctx,x,y,x+side*L+lean*.032,y-L*.65,2.4,'rgb('+v+','+v+','+v+')');
          }
          X=x;Y=y;
        }
      }
      ctx.restore();
    }
  });
  const fernMat=foliage(fernTex);
  const stones=[];
  function understory(stems,sprays,ferns,block){
    for(let i=0;i<(quality?145:92);i++){
      const z=block+r(0,60),side=rand()<.5?1:-1;
      const d=r(3.4,23),x=track(z)+side*d,y=ground(x,z);
      const h=Math.min(1,d*.135)*r(.5,2.35);
      const tint=rand()<.52?new C(rand()<.5?0x878130:0xa69b34):autumn(x,z);
      if(Math.abs(river(z)-x)<18)continue;
      if(shadeMap)stamp(x,z,h*1.48,h,.44);
      for(let j=0;j<4;j++){
        const a=j*2.4,x1=x+h*.38*cos(a),z1=z+h*.31*sin(a);
        const pos=new V(x1,y+h*r(.26,.49),z1);
        card(sprays,pos,h*r(1.18,1.8),h*1.42,a,r(-.62,.62),j,tint,r(.63,1.01));
      }
      if(i%4===0&&d>6){
        const P=new V(x,y-.09,z),tip=new V(x+h*.34,y+h*1.46,z+h*.54);
        const Q=P.clone().lerp(tip,.62);Q.x-=.27;
        limb(stems,[P,Q,tip],[.042,.024,.005],4,new C(0x745441));
        for(let m=0;m<3;m++)card(sprays,tip,h*1.7,h*1.3,m*2.06,m===1?1.06:.12,m,tint,.91);
      }
    }
    for(let j=0;j<(quality?136:78);j++){
      const z=block+r(0,60),d=2.1+rand()**1.5*9.9;
      const x=track(z)+(rand()<.5?-d:d),y=ground(x,z);
      const h=r(.4,1.09),tint=new C([0xb67a20,0x919339,0x757029,0xc29846][j%4]);
      for(let m=0;m<3;m++)card(ferns,new V(x,y+h*.4,z),1.47*h,h,m*2.1+j,.253,m,tint,r(.93,1.4));
      if(j%3===0){
        const a=j*2.38,W=r(.37,1.06);
        const P=new V(x,y+.025,z),Q=P.clone().add(new V(.5*W*cos(a),.06,.5*W*sin(a)));
        const tip=Q.clone().add(new V(.57*W*cos(a+.3),-.08,.57*W*sin(a+.3)));
        limb(stems,[P,Q,tip],[.023,.017,.004],3,new C(0x875237));
      }
      if(j%2===0){
        const radius=d<3?r(.08,.29):r(.13,.58);
        for(let m=0;m<3;m++){
          const xx=x+radius*r(-1.3,1.3),zz=z+radius*r(-.73,.73);
          const R=m===0?radius:radius*r(.28,.64);
          stones.push([xx,ground(xx,zz),zz,R]);
          if(shadeMap)stamp(xx,zz,R*2.34,R*1.81,.71);
        }
      }
    }
  }
  // Dense, dimensional midground along the chase. Irregular spacing and
  // varying tree sizes make the corridor open into distinct little glades.
  for(let block=-240;block<60;block+=60){
    const stems=new Batch(), sprays=new Batch();
    for(let side of [-1,1]){
      for(let row=0;row<(quality?3:2);row++){
        for(let j=0;j<10;j++){
          const z=block+(j+r(.08,.92))*6;
          const opening=Math.max(0,sin(z*.084+side*1.9)-.4);
          const d=aisle(z)+row*6.2+r(.8,4.4)+opening*9;
          if(rand()<.11+opening*.22)continue;
          const x=track(z)+side*d;
          if(Math.abs(x-river(z))<17)continue;
          const H=r(7.6,17.5)*(1+.18*sin(.18*z+side));
          shadeTree(x,z,H,true);
          tree(stems,sprays,x,z,H);
        }
      }
    }
    if(block>=-180){
      const fronds=new Batch();
      understory(stems,sprays,fronds,block);
      fronds.emit(fernMat,true);
    }
    stems.emit(bark,true);sprays.emit(leaves,true);
  }
  const stoneShape=new T.IcosahedronGeometry(1,0);
  const verts=stoneShape.attributes.position;
  for(let j=0;j<verts.count;j++){
    const p=new V().fromBufferAttribute(verts,j);
    p.x+=p.z*.19;p.y*=.83+.24*sin(p.x*8+p.z*.6);
    if(p.y>.47)p.y=.48+p.y*.04;
    verts.setXYZ(j,p.x,p.y,p.z);
  }
  stoneShape.computeVertexNormals();
  const rocks=new T.InstancedMesh(stoneShape,new T.MeshLambertMaterial({flatShading:true}),stones.length);
  const obj=new T.Object3D();
  stones.forEach(([x,y,z,R],i)=>{
    obj.position.set(x,y,z);obj.rotation.set(r(-.18,.18),r(0,tau),r(-.23,.23));
    obj.scale.set(R*r(.92,1.49),R*r(.48,1.43),R);obj.updateMatrix();
    rocks.setMatrixAt(i,obj.matrix);
    rocks.setColorAt(i,new C([0x7c6853,0x746755,0x847764,0x8c8068][i%4]).multiplyScalar(r(.64,1.23)));
  });
  rocks.castShadow=rocks.receiveShadow=true;scene.add(rocks);
  // Conifers cluster on high slopes. Distant crowns use fewer triangles.
  for(let Z=-540;Z<540;Z+=180){
    for(let X=-540;X<540;X+=360){
      const buf=new Batch();
      const N=quality?30:23,step=180/N;
      for(let i=0;i<2*N;i++)for(let j=0;j<N;j++){
        const x=X+step*(i+r(.04,.96)),z=Z+step*(j+r(.04,.96));
        const d=Math.abs(x-track(z)),margin=aisle(z);
        if(d<margin||Math.abs(x-river(z))<17)continue;
        if(d<margin+(quality?19:14)&&z>=-240&&z<60)continue;
        const glade=sin(z*.048+x*.025)+.8*cos(x*.071-z*.021)+.55*sin(x*.095+z*.091)+.8*cos(x*.018+z*.014);
        if(d>50&&glade+r(-.78,.78)<-.44)continue;
        const y=ground(x,z);
        if(y>118+r(-27,31)||rand()<.07)continue;
        const pine=rand()<Math.min(.95,.063+Math.max(0,y-9)*.009+.4*Math.max(0,cos(.069*x-.039*z)-.47));
        const H=r(8.3,18.8)*(pine?1.24:1),width=H*(pine?r(.29,.49):r(.61,.95));
        shadeTree(x,z,H,false);
        const P=new V(x,y+H*.455,z);
        const tint=pine?new C(rand()<.5?0x657340:0x455842):autumn(x,z);
        tint.multiplyScalar(r(.70,1.28));
        remote(buf,P,width,H,pine?3:Math.floor(rand()*3),tint);
      }
      buf.emit(distant,false);
    }
  }
  if(shadeMap){
    const tex=new T.DataTexture(shadeMap,size,size,T.RedFormat);
    tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
    for(const mat of new Set(terrain.map(obj=>obj.material))){
      const previous=mat.onBeforeCompile;
      mat.onBeforeCompile=function(shader,renderer){
        previous.call(this,shader,renderer);
        shader.uniforms.woodShade={value:tex};
        shader.vertexShader='varying vec2 vWoodUv;\n'+shader.vertexShader.replace(
          '#include <begin_vertex>', '#include <begin_vertex>\n vWoodUv=position.xz/1152.0+0.5;');
        shader.fragmentShader='varying vec2 vWoodUv;uniform sampler2D woodShade;\n'+shader.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(.05,.095,.17),vec3(1.),texture2D(woodShade,vWoodUv).r);');
      };
      mat.needsUpdate=true;
    }
  }
  return function update(t,camera,eco){
 wind.value=t
 for(const o of farBatches){
 const b=o.geometry.boundingSphere
 o.visible=!eco||camera.position.distanceTo(b.center)-b.radius<190+camera.position.y*2.5
 }
 };
}
