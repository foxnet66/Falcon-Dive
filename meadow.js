function meadow(scene,hi){
 const tm={value:0},hareAt={value:new THREE.Vector3()},falconAt={value:new THREE.Vector3()}
 const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true})
 mat.onBeforeCompile=s=>{
 s.uniforms.t=tm;s.uniforms.hareAt=hareAt;s.uniforms.falconAt=falconAt;s.vertexShader='uniform float t;uniform vec3 hareAt,falconAt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec2 outwards=position.xz-hareAt.xz;
 float disturb=(1.-smoothstep(.08,.68,length(outwards)))*smoothstep(-.21,.04,outwards.y);
 transformed.xz+=uv.y*(.32*disturb*outwards/max(.07,length(outwards))+.055*vec2(sin(position.z+.61*t),0.));
 transformed.y-=uv.y*(.37*disturb+.13*(1.-smoothstep(.16,1.83,length(position-falconAt))));
 transformed.x+=uv.y*(.04*sin(2.6*t+position.x*1.9+position.z*.66)+.06*sin(1.4*t+position.z*.87));`)
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 normal*=faceDirection;`)
 }
 const sections=[]
 for(let j=-12;j<8;j++){
 const z0=j*18, k=hi?17700:7000
 let v=[],c=[],uv=[],ix=[],norm=[]
 function vert(x,y,z,col,b,t){v.push(x,y,z);norm.push(.15,.97,.18);c.push(col.r*b,col.g*b,col.b*b);uv.push(0,t)}
 for(let n=0;n<k;n++){
 const z=z0+18*rnd(),l=(rnd()-.5)*18,x=track(z)+l,y=ground(x,z)-.018,amt=smooth(.21,2.12,abs(l)+noise(x*1.7,z*1.7)*.73)
 let color=new THREE.Color(0xd98d28).lerp(new THREE.Color(0xffdb6a),noise(x*.7,z*.7)*.7+rnd()*.25)
 const H=(.08+.48*noise(x*.64,z*.64))*(.26+.88*amt)*(.6+rnd()*.65),a=TAU*rnd(),lean=H*mix(.17,.76,rnd())
 const h=H*.58,dx=cos(a)*lean,dz=sin(a)*lean, w=(.006+.013*rnd())*(hi?1:1.43),wx=w*sin(a),wz=-w*cos(a),i=v.length/3
 vert(x-wx,y,z-wz,color,.39,0);vert(x+wx,y,z+wz,color,.39,0)
 vert(x+.31*dx-wx*.63,y+h,z+.31*dz-wz*.63,color,.82,H*.29);vert(x+.31*dx+wx*.63,y+h,z+.31*dz+wz*.63,color,.81,H*.29)
 vert(x+dx,y+H,z+dz,color,1.67,H)
 ix.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4)
 if(n%11===0&&amt>.65){
 let ii=i+5
 for(let s of [-1,1]){
 vert(x+dx*.76+s*wx*.39,y+H*.85,z+dz*.76+s*wz*.39,color,1,H*.8)
 vert(x+dx*1.1+s*wx*.87,y+H*1.09,z+dz*1.1+s*wz*.87,color,1.38,H*1.12)
 }
 vert(x+dx*1.52,y+H*1.33,z+dz*1.52,color,1.93,H*1.47)
 ix.push(ii,ii+1,ii+2,ii+2,ii+1,ii+3,ii+1,ii+3,ii+4)
 }
 }
 let g=new THREE.BufferGeometry()
 for(let [id,a,d] of [['position',v,3],['uv',uv,2],['normal',norm,3],['color',c,3]])g.setAttribute(id,new THREE.Float32BufferAttribute(a,d))
 g.setIndex(ix)
 const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);sections.push([m,z0+9])
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1,-.46,.13,-.24,-.22,0,.58,0,.05,1,.3,.13,.5,.55,.1,-.27,0,-.1,0],3));g.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);g.computeVertexNormals()
 const leafColor=[]
 for(const v of [.6,.83,.87,.91,.99,1.25,1.18])leafColor.push(v,v*.96,v*.82)
 g.setAttribute('color',new THREE.Float32BufferAttribute(leafColor,3))
 const fallen=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}),hi?14600:6300),dummy=new THREE.Object3D()
 const hue=[0xb23c08,0xf59009,0xf5ba23,0x682911,0xcf5708,0xd48d24]
 for(let i=0;i<fallen.count;i++){
 const z=-205+285*rnd(),x=track(z)+(rnd()-.5)*18
 dummy.position.set(x,ground(x,z)+.018,z);dummy.rotation.set(rnd()*.24,rnd()*TAU,rnd()*.23);dummy.scale.setScalar(.035+.094*rnd());dummy.updateMatrix()
 fallen.setMatrixAt(i,dummy.matrix);fallen.setColorAt(i,new THREE.Color(hue[i%6]))
 }
 scene.add(fallen);fallen.receiveShadow=true
 const leaves=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),600)
 const parts=Array.from({length:600},(_,i)=>{leaves.setColorAt(i,new THREE.Color(hue[i%6]));return [rnd()*20-10,-220+rnd()*340,rnd()*13,rnd()*.082+.024]})
 leaves.frustumCulled=false;scene.add(leaves)
 return (t,cam,eco,hare)=>{
 hareAt.value.copy(hare);falconAt.value.copy(cam.position)
 tm.value=t
 for(const [m,z] of sections){
 m.visible=abs(cam.position.z-z)<(eco?34:59)&&cam.position.y<38
 if(m.visible)m.geometry.setDrawRange(0,eco?Math.floor(m.geometry.index.count*.17)*3:Infinity)
 }
 leaves.visible=fallen.visible=cam.position.y<46
 if(!leaves.visible)return
 parts.forEach(([x,z,y,s],i)=>{
 dummy.position.set(track(z)+x+1.8*sin(i+t*1.3),ground(x+track(z),z)+.23+(y+1300-t*(.62+s*4))%13,z+cos(t*1.44+i))
 dummy.rotation.set(i+3*t,s*55+t,t*2+i);dummy.scale.setScalar(s);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)
 });leaves.instanceMatrix.needsUpdate=true
 }
}
