import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
const root=path.dirname(new URL(import.meta.url).pathname);
const read=name=>fs.readFileSync(path.join(root,name),"utf8");
const c={window:{}};
vm.runInNewContext(read("data.js"),c);
vm.runInNewContext(read("atlas-additions.js"),c);
const worldFiles=["world-1.js","world-2.js","world-3.js","world-4.js","world-5.js","world-6.js","world.js"];
for(const file of worldFiles)vm.runInNewContext(read(file),c);
const catalog=c.window.ATLAS_CATALOG;
const entries=c.window.ATLAS_RECORDS.map(e=>({...e,image:e.image||c.window.ATLAS_IMAGE_ADDITIONS?.[e.id]||null}));
const fieldClasses=c.window.ATLAS_FIELD_CLASSES||[];
if(entries.length!==255||new Set(entries.map(e=>e.id)).size!==255)throw Error("Incomplete archive");
for(const e of [...entries,...fieldClasses,...catalog]){
 if(!e.image)continue;
 const bytes=fs.readFileSync(path.join(root,e.image.src));
 if(bytes.toString("ascii",0,4)!=="RIFF"||bytes.toString("ascii",8,12)!=="WEBP")throw Error("Invalid artwork: "+e.id);
 e.image.src="data:image/webp;base64,"+bytes.toString("base64");
 delete e.image.thumb;
}
const data="window.ATLAS_RECORDS="+JSON.stringify(entries).replace(/</g,"\\u003c")+";\nwindow.ATLAS_FIELD_CLASSES="+JSON.stringify(fieldClasses).replace(/</g,"\\u003c")+";";
let html=read("index.html").replace(/<link rel="stylesheet" href="atlas\.css(?:\?v=[\w-]+)?">/,"<style>\n"+read("atlas.css")+"\n</style>").replace(/<script defer src="(?:data|atlas-additions|world(?:-\d+)?|atlas)\.js(?:\?v=[\w-]+)?"><\/script>/g,"");
html=html.replace("</body>","<script>\n"+data+"\n"+"window.ATLAS_CATALOG="+JSON.stringify(catalog).replace(/</g,"\\u003c")+";\n</script>\n<script>\n"+read("atlas.js").replace(/<\/script/gi,"<\\/script")+"\n</script>\n</body>");
const out=process.argv[2]||"Spirit_Atlas_Offline.html";
fs.writeFileSync(out,html);
console.log("Wrote "+out+" ("+(entries.length+fieldClasses.length+catalog.length)+" reference and classification"+" entries, "+[...entries,...fieldClasses,...catalog].filter(e=>e.image).length+" embedded images)");
