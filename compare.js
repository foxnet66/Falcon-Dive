// A local clip never leaves the browser. Match fractional progress so both
// runs end together even when their durations differ.
const ref=$('video'),input=$('pick'),split=$('split')
let clipURL=null,comparing=false
function wipe(){
 const percent=split.value+'%'
 $('handle').style.left=percent
 ref.style.clipPath='inset(0 0 0 '+percent+')'
}
function closeClip(){
 comparing=false;ref.pause();ref.removeAttribute('src');ref.load()
 if(clipURL)URL.revokeObjectURL(clipURL)
 clipURL=null;input.value='';$('comparison').hidden=true
}
function syncClip(){
 if(!comparing||!Number.isFinite(ref.duration))return
 const marks=ref.duration*clamp(t/duration)
 if(Math.abs(marks-ref.currentTime)>(paused?.012:.14))ref.currentTime=marks
 if(paused){ref.pause();return}
 const rate=ref.duration/duration
 if(rate<.25||rate>4){if(!ref.seeking)ref.currentTime=marks;return}
 ref.playbackRate=rate
 if(ref.paused&&t<duration)ref.play().catch(()=>{})
}
$('compare').onclick=()=>input.click()
input.onchange=()=>{
 if(!input.files.length)return
 if(clipURL)URL.revokeObjectURL(clipURL)
 clipURL=URL.createObjectURL(input.files[0])
 ref.src=clipURL
}
ref.onloadedmetadata=()=>{
 if(!clipURL)return
 comparing=true;$('comparison').hidden=false;split.value=50;wipe()
 start(false);syncClip()
}
ref.onerror=()=>{if(!clipURL)return;closeClip();$('help').textContent=zh?'视频无法播放，请选择浏览器支持的 MP4 或 WebM。':'Cannot play this file. Choose a supported MP4 or WebM.'}
split.oninput=()=>{wipe();wake()}
$('dismiss').onclick=()=>{closeClip();wake()}
