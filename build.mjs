import fs from 'node:fs'
import * as esbuild from 'esbuild'
let src="import * as THREE from 'three';\n"+['land','meadow','forest','rabbit','wings','flight','hollow','audio','view','compare','main'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')
let js=esbuild.buildSync({stdin:{contents:src,resolveDir:process.cwd()},bundle:true,minify:true,format:'iife',write:false,legalComments:'none'}).outputFiles[0].text
let license=fs.readFileSync(new URL('../LICENSE',import.meta.resolve('three')),'utf8')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',fs.readFileSync('shell.html','utf8').replace('COVER_WEBP',fs.readFileSync('cover.webp').toString('base64')).replace('<!--bundle-->',()=>'<script>requestAnimationFrame(()=>requestAnimationFrame(()=>{/*'+license+'*/\ntry{'+js.replaceAll('</script','<\\/script')+'}catch(e){document.getElementById("error").hidden=false;document.getElementById("reason").textContent=e.message;console.error(e)}}))</script>'))
