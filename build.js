import {build} from 'esbuild'
import {mkdir,copyFile,cp,readFile,writeFile,readdir} from 'node:fs/promises'
await mkdir('dist/fonts',{recursive:true})
await cp('public','dist',{recursive:true})
const k='node_modules/katex/dist/'
for(const f of await readdir(k+'fonts'))if(f.endsWith('.woff2'))await copyFile(k+'fonts/'+f,'dist/fonts/'+f)
for(const l of ['hebrew','latin'])await copyFile('node_modules/@fontsource-variable/heebo/files/heebo-'+l+'-wght-normal.woff2','dist/fonts/'+l+'.woff2')
await writeFile('dist/math.css',(await readFile(k+'katex.min.css','utf8')).replaceAll(/format\("woff2"\),url\([^)]+\) format\("woff"\),url\([^)]+\) format\("truetype"\)/g,'format("woff2")'))
await writeFile('dist/styles.css',(await readFile('src/styles.css','utf8'))+'\n'+(await readFile('src/question.css','utf8')))
await copyFile('src/index.html','dist/index.html')
await Promise.all(['main','lab'].map(name=>build({entryPoints:['src/'+name+'.js'],bundle:true,minify:true,target:'es2022',format:'iife',outfile:'dist/'+name+'.js'})))
await mkdir('dist/licenses',{recursive:true})
for(const [lib,license] of [['katex','LICENSE'],['three','LICENSE'],['lucide','LICENSE'],['@fontsource-variable/heebo','LICENSE']]){
 try{await copyFile('node_modules/'+lib+'/'+license,'dist/licenses/'+lib.split('/').at(-1)+'.txt')}catch{}
}

