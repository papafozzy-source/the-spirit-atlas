import assert from "node:assert/strict";
import {chromium} from "playwright";
import {pathToFileURL} from "node:url";
import path from "node:path";
const browser=await chromium.launch({headless:true});
try{
 for(const width of [1280,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve("index.html")).href);
  await page.locator("#entity-image").waitFor({state:"visible"});
  assert.equal(await page.locator("#entity-name").innerText(),"Odin");
  assert.ok(await page.locator("#entity-image").evaluate(e=>e.complete&&e.naturalWidth>0));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow");
  await page.locator("#search").fill("Jesus");
  await page.getByRole("button",{name:"Go",exact:true}).click();
  assert.equal(await page.locator("#entity-name").innerText(),"Jesus Christ");
  await page.locator("#entity-image").waitFor({state:"visible"});
  await page.getByRole("button",{name:"Identify",exact:true}).click();
  await page.getByLabel("Appearance",{exact:true}).selectOption("Shadow figure");
  await page.getByLabel("Environment",{exact:true}).selectOption("Forest");
  await page.getByLabel("Behavior",{exact:true}).selectOption("Watching silently");
  await page.getByLabel("Distance",{exact:true}).selectOption("50–100 feet");
  await page.getByLabel("Lighting",{exact:true}).selectOption("Flashlight only");
  await page.getByRole("button",{name:"Generate report"}).click();
  assert.ok(await page.getByRole("heading",{name:"Evidence assessment"}).isVisible());
  assert.ok((await page.locator("#report").innerText()).includes("Shadow Person"));
  await page.getByRole("button",{name:"Save case locally"}).click();
  assert.match(await page.locator("#case-status").innerText(),/Saved on this device/);
  await page.getByRole("button",{name:"Case files",exact:true}).click();
  assert.ok(await page.getByRole("button",{name:"Open report"}).isVisible());
  await page.getByRole("button",{name:"Compare",exact:true}).click();
  assert.equal(await page.locator(".comparison-card").count(),2);
  assert.deepEqual(errors,[]);
  console.log("Offline browser checks passed at "+width+"px");
  await page.close();
 }
}finally{await browser.close()}
