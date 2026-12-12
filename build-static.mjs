import fs from 'node:fs';
import path from 'node:path';
const root=path.dirname(new URL(import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/,''));
const base=decodeURIComponent(root),out=path.join(base,'dist');
fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const files=new Set(['index.html']);
for(const m of html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css))"/g))if(!m[1].includes('://'))files.add(m[1]);
for(const name of [...files]){
  const content=fs.readFileSync(path.join(base,name),'utf8');
  for(const m of content.matchAll(/assets\/[\w.-]+/g))files.add(m[0]);
}
for(const name of files){const source=path.resolve(base,name);if(!source.startsWith(path.resolve(base)+path.sep))throw new Error('Invalid asset path');if(!fs.existsSync(source))throw new Error('Missing website file: '+name);const target=path.join(out,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(source,target);}
console.log(`Packaged ${files.size} website files in dist.`);
