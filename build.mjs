import {build} from 'esbuild'
import fs from 'node:fs'
const result=await build({entryPoints:['src/app.js'],bundle:true,minify:true,write:false,legalComments:'inline',define:{__TEST__:process.env.TEST?'true':'false'}})
const script=result.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')
const license=fs.readFileSync('THREE-LICENSE.txt','utf8')
fs.writeFileSync(process.env.TEST?'test.html':'index.html',fs.readFileSync('src/shell.html','utf8').replace('/* BUNDLE */',()=> '/* '+license+' */\n'+script))
