// Turn the published preview into one portable file. Only the art needed
// by the available classes travels with it, never the user's save.
// node tools/package-3d.mjs _site /path/to/Kampong-Glam.html
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROSTER } from '../src/preview-3d/classes.js';

const [, , site, output]=process.argv;
const dir=join(site,'preview-3d');
const source=name=>readFileSync(join(dir,name),'utf8');
const inline=(path,type='image/webp')=>'data:'+type+';base64,'+readFileSync(path,'base64');
const paintings={};
function embed(file) {
  paintings[file]??=inline(join(site,'assets',file));
}
embed('creatures/townsfolk/guide.webp');
for (const job of ROSTER) {
  embed('creatures/hero/'+job.id+'.webp');
  for (const skill of job.skills) embed('icons/ability-'+(skill.art||skill.id)+'.webp');
}
const font='assets/fonts/nunito-latin-wght-normal.woff2';
const html=source('index.html')
  .replaceAll('href="../?view=2d"','href="https://adventure.a-worthy.com/?view=2d"')
  .replace('src="opening.webp"','src="'+inline(join(dir,'opening.webp'))+'"')
  .replace('Still preview · Open in a browser with JavaScript to play.',
    'Still preview · Download this HTML file and open it in Chrome to play.')
  .replace('The browser could not draw this scene. Reopen it in another browser or close other graphics tabs.',
    'Download this file and open it in a browser like Chrome or Safari. If drawing still fails, close other graphics tabs and reopen it.')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>
    '<style>'+source(file).replace('../'+font,inline(join(site,font),'font/woff2'))+'</style>')
  .replace(/<script type="module" src="([^"]+)"><\/script>/,(_,file)=>
    '<script type="application/json" id="class-art">'+JSON.stringify(paintings)+'</script>'+
    '<script>(()=>{\n"use strict";\n'+source(file).replace(/<\/script/gi,'<\\/script')+'\n})();</script>');
writeFileSync(output,html);
