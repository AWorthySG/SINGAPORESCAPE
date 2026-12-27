// One offline gallery with the same public models as the game. No site,
// login, local server, downloaded save or GPU is required to browse it.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROSTER } from '../src/preview-3d/classes.js';
const [site,output]=process.argv.slice(2);
const source=name=>readFileSync(join(site,'gallery-3d',name),'utf8');
const inline=(path,mime='image/webp')=>'data:'+mime+';base64,'+readFileSync(join(site,path),'base64');
const pictures={};
for(const job of ROSTER){
  const art=['creatures/hero/'+job.id,...job.skills.map(s=>'icons/ability-'+(s.art||s.id))];
  for(const name of art)pictures[name+'.webp']??=inline('assets/'+name+'.webp');
}
for(const group of ['boss-portraits','overseas']){
  const base='creatures/'+group+'/';
  for(const name of readdirSync(join(site,'assets',base))){
    if(!name.endsWith('.webp'))continue;
    pictures[base+name]=inline('assets/'+base+name);
  }
}
const font='assets/fonts/nunito-latin-wght-normal.woff2';
const html=source('index.html')
  .replace('href="../?view=3d"','href="https://adventure.a-worthy.com/?view=3d"')
  .replace('src="opening.webp"','src="'+inline('gallery-3d/opening.webp')+'"')
  .replace('<link rel="stylesheet" href="preview.css">',()=>'<style>'+source('preview.css').replace('../'+font,inline(font,'font/woff2'))+'</style>')
  .replace(/<script type="module" src="([^"]+)"><\/script>/,(_,file)=>
    '<script id="album-art" type="application/json">'+JSON.stringify(pictures)+'</script>'+
    '<script>(()=>{\n"use strict";\n'+source(file).replace(/<\/script/gi,'<\\/script')+'\n})();</script>');
writeFileSync(output,html);
