import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
const base64=f=>'data:image/webp;base64,'+read('art/'+f+'.webp').toString('base64')
const js=await build({bundle:true,entryPoints:['src/main.js'],write:false,target:'es2020',minify:true,legalComments:'none',define:{SKY:JSON.stringify(base64('sky')),WALL:JSON.stringify(base64('facades'))}})
let html=read('src/game.html','utf8').replace('/*CSS*/',()=>read('src/style.css','utf8')).replace('/*LOGIC*/',()=>js.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')).replace('</html>',()=>'<!-- Three.js\n'+read('node_modules/three/LICENSE','utf8')+'-->\n</html>')
mkdirSync('dist',{recursive:true})
write('dist/index.html',html)
console.log('Game built',Buffer.byteLength(html),'bytes')
