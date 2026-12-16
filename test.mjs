import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const c={window:{}};
vm.runInNewContext(fs.readFileSync('data.js','utf8'),c);
const all=c.window.ATLAS_RECORDS;
assert.equal(all.length,234);
assert.equal(new Set(all.map(e=>e.id)).size,234);
assert.ok(all.every(e=>e.sources?.length&&!e.script&&!e.audioUrl));
const art=all.filter(e=>e.image);
assert.equal(art.length,31);
for(const e of art){
  const b=fs.readFileSync(e.image.src);
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.ok(e.image.credit&&e.image.license&&e.image.sourceUrl);
}
assert.ok(all.find(e=>e.id==='odin')?.image);
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('atlas.js','utf8');
assert.match(html,/id="entity-image"[^>]*loading="eager"/);
assert.match(js,/img.loading="eager"/);
assert.match(js,/Evidence assessment/);
console.log('234 source-labelled entries, 31 local images, offline asset checks passed.');
