import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const c={window:{}};
vm.runInNewContext(fs.readFileSync('data.js','utf8'),c);
const all=c.window.ATLAS_RECORDS;
assert.equal(all.length,253);
assert.equal(new Set(all.map(e=>e.id)).size,253);
assert.ok(all.every(e=>e.sources?.length&&!e.script&&!e.audioUrl));
const art=all.filter(e=>e.image);
assert.equal(art.length,50);
for(const e of art){
  const b=fs.readFileSync(e.image.src);
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.ok(e.image.credit&&e.image.license&&(e.image.sourceUrl||(/^ai-/.test(e.image.type)&&e.image.caption)));
}
assert.ok(all.find(e=>e.id==='odin')?.image);
const cryptids=all.filter(e=>e.category==='Cryptids');
assert.equal(cryptids.length,9);
assert.ok(cryptids.every(e=>e.image&&e.evidenceStatus&&e.sources.length));
const indigenous=all.filter(e=>e.category==='Indigenous North America');
assert.equal(indigenous.length,18);
const newIndigenous=indigenous.filter(e=>e.evidenceStatus);
assert.equal(newIndigenous.length,10);
assert.ok(newIndigenous.every(e=>e.image&&e.sources.length));
for(const e of [...cryptids,...newIndigenous]){
  assert.ok(e.comparisons.every(r=>all.some(other=>other.id===r.id)));
}
const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('atlas.js','utf8');
assert.match(html,/id="entity-image"[^>]*loading="eager"/);
assert.match(js,/img.loading="eager"/);
assert.match(js,/Evidence assessment/);
console.log('253 source-labelled entries, 50 local images, offline asset checks passed.');
