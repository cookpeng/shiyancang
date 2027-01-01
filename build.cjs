const fs=require('fs'),path=require('path'),esbuild=require('esbuild')
process.chdir(__dirname)
const out=path.resolve(process.argv[2]||'dist')
fs.mkdirSync(path.join(out,'optics'),{recursive:true})
for(const [sub,entry] of [['','main.tsx'],['optics/','experiment.js']]){
  esbuild.buildSync({absWorkingDir:__dirname,entryPoints:[sub+entry],bundle:true,format:'iife',jsx:'automatic',minify:true,target:'es2020',outfile:path.join(out,sub+'app.js')})
  const html=fs.readFileSync(sub+'index.html','utf8').replace('type="module" src="./'+entry+'"','defer src="./app.js"')
  fs.writeFileSync(path.join(out,sub+'index.html'),html)
}

fs.copyFileSync('style.css',path.join(out,'style.css'))
fs.copyFileSync('optics/lab.css',path.join(out,'optics/lab.css'))
fs.copyFileSync('LICENSE',path.join(out,'LICENSE'))
fs.writeFileSync(path.join(out,'licenses.txt'),['three','react','react-dom','scheduler'].map(p=>p+'\n'+fs.readFileSync('node_modules/'+p+'/LICENSE','utf8')).join('\n\n'))
fs.appendFileSync(path.join(out,'licenses.txt'),'\n\nPrimer Octicons · mark-github-16\n'+fs.readFileSync('OCTICONS-LICENSE','utf8'))
