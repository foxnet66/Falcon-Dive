let t=0,manual=false,paused=true,home=true,muted=false,last=performance.now(),idle=0,zh=navigator.language.startsWith('zh'),q=0,grab=null,dirty=true,finish=false
const body=document.body
function labels(){
 $('compare').textContent=zh?'导入视频对比':'Compare video'
 $('source').textContent=zh?'X 原帖':'Original on X'
 $('save').textContent=zh?'下载离线版':'Offline HTML'
 $('save').hidden=location.protocol==='file:'
 $('dismiss').textContent=zh?'退出对比':'Exit comparison'
 $('lang').textContent=zh?'EN':'中';document.documentElement.lang=zh?'zh':'en'
 $('chapter').textContent=zh?'秋林追逐 V2   /   32 秒':'Autumn Run V2   /   32 s'
 $('watch').textContent=zh?'观看俯冲':'Watch flight';$('pilot').textContent=zh?'自由飞行':'Free flight'
 $('home').textContent=zh?'菜单':'Menu'
 $('quality').textContent=[zh?'自动':'Auto','720p','1080p','4K'][q]
 $('help').textContent=$('guide').textContent=hi?(zh?'自由飞行用 WASD 转向和升降，Shift 振翅，Q 减速。':'Steer with WASD, flap with Shift and brake with Q.'):(zh?'横屏体验更好。自由飞行时拖动画面控制方向和升降。':'Fly in landscape. Drag to steer, climb and dive.')
 $('wave').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14')
 $('state').setAttribute('d',paused?'M7 5v14l11-7z':'M9 5v14M15 5v14')
 $('pause').setAttribute('aria-label',paused?'Play':'Pause')
 $('sound').setAttribute('aria-pressed',!muted)
}
function wake(delay=1900){
 body.classList.remove('away');clearTimeout(idle)
 if(!paused&&!home)idle=setTimeout(()=>body.classList.add('away'),delay)
}
function toggle(force){
 paused=force??!paused
 if(!paused){last=performance.now();audioStart();if(t>=duration&&!manual)t=0}
 else if(master)master.gain.setTargetAtTime(0,ctx.currentTime,.04)
 wake();labels();dirty=true;syncClip()
}
function start(fly){
 home=false;manual=fly;free=null;t=0;body.className=manual?'manual':'';$('guide').hidden=!manual
 toggle(false);wake(fly?3200:600)
}
$('lang').onclick=()=>{zh=!zh;labels()}
$('sound').onclick=()=>{muted=!muted;if(!muted)audioStart();labels()}
$('quality').onclick=()=>{q=(q+1)%4;economy(false);cap=[hi?1920:1152,1280,1920,3840][q];res=q?cap/(innerWidth*devicePixelRatio):1;resize();dirty=true;labels()}
$('play').onclick=()=>start(false)
$('fly').onclick=()=>start(true)
$('pause').onclick=()=>toggle()
$('again').onclick=()=>start(manual)
$('home').onclick=()=>{t=0;manual=false;home=true;closeClip();body.className='home';$('guide').hidden=true;toggle(true)}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}}
if(!document.fullscreenEnabled)$('full').hidden=true
$('time').oninput=e=>{t=+e.target.value;dirty=true;wake()}
let resume=false
$('time').onpointerdown=()=>{resume=!paused;toggle(true)}
$('time').onchange=()=>{if(resume)toggle(false);resume=false}
addEventListener('keydown',e=>{
 if((e.target===$('time')||e.target===split)&&e.key.startsWith('Arrow'))return
 keys.add(e.code)
 if(e.code==='Space'&&!(home&&e.target.tagName==='BUTTON')){e.preventDefault();if(!e.repeat)home?start(false):toggle()}
 if(e.code==='Escape')$('home').click()
 if(e.code==='KeyR'&&!home)start(manual)
 if(e.code==='KeyF')$('full').click()
 if(e.code==='KeyM')$('sound').click()
})
addEventListener('keyup',e=>keys.delete(e.code))
function release(){grab=null;stick.x=stick.y=0;$('stick').hidden=true}
addEventListener('blur',()=>{keys.clear();release()})
canvas.onpointerdown=e=>{
 if(home)return
 if(!manual){wake();return}
 grab=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)
 Object.assign($('stick').style,{left:grab[0]-51+'px',top:grab[1]-51+'px'});$('stick').hidden=false
}
canvas.onpointerup=e=>{if(grab&&Math.hypot(e.clientX-grab[0],e.clientY-grab[1])<5)wake();release()}
canvas.onpointercancel=release
addEventListener('pointermove',e=>{
 if(!grab){if(!home)wake();return}
 stick.x=clamp((e.clientX-grab[0])/78,-1,1);stick.y=clamp((e.clientY-grab[1])/78,-1,1)
 $('stick').firstElementChild.style.transform='translate('+32*stick.x+'px,'+32*stick.y+'px)'
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!home)toggle(true)})
addEventListener('resize',()=>{if(q)res=cap/(innerWidth*devicePixelRatio);resize();dirty=true})
canvas.addEventListener('webglcontextlost',()=>{$('error').hidden=false})
let avg=.017,count=0
function loop(now){
 const real=Math.max(.001,(now-last)*.001);last=now
 if(!paused||dirty){
 let dt=paused?0:Math.min(manual?.095:.25,real);t+=dt
 if(!manual&&t>=duration){t=duration;toggle(true)}
 const s=render(t,dt,manual);syncClip();audioUpdate(s,!muted&&!paused)
 $('time').value=t;$('clock').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:32'
 $('loading').hidden=true;dirty=false
 if(!paused&&!q&&real<2){
 avg=mix(avg,real,.08)
 if(++count>=(avg>.075?5:24)){
 let old=res
 if(avg>.067){res=Math.max(.39,res*.64);economy(true)}
 else if(avg>.034)res=Math.max(.45,res*.83)
 else if(avg<.018)res=Math.min(1,res*1.07)
 if(old!==res)resize()
 count=0;avg=.023
 }
 }
 }
 requestAnimationFrame(loop)
}
labels();loop(performance.now())
