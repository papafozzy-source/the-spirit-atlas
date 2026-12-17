"use strict";
(()=>{
const records=(window.ATLAS_RECORDS||[]).map(e=>({...e,image:e.image||window.ATLAS_IMAGE_ADDITIONS?.[e.id]||null}));
const fieldClasses=window.ATLAS_FIELD_CLASSES||[];
const drafts=[
{id:"shadow-person",name:"Shadow Person",community:"Modern paranormal folklore",category:"Folklore prototypes",beingType:"reported apparition",appearance:"Dark humanlike figure in anecdotal accounts.",attributedRole:"Reported in accounts of shadowy figures.",matchTags:["Shadow figure","Watching silently","Humanlike","No visible eyes","Disappeared"],draft:true},
{id:"leshy",name:"Leshy",community:"Slavic folklore",category:"Folklore prototypes",beingType:"woodland spirit",appearance:"Variable humanlike appearance and size in stories.",attributedRole:"Associated with woodland folklore.",matchTags:["Forest","Humanlike","Under 5 feet","Over 7 feet"],draft:true},
{id:"duende",name:"Duende",community:"Iberian and Latin American folklore",category:"Folklore prototypes",beingType:"folklore being",appearance:"Small supernatural beings in diverse stories.",attributedRole:"Varies according to regional traditions.",matchTags:["Forest","Under 5 feet","Humanlike"],draft:true},
{id:"sasquatch",name:"Sasquatch",community:"North American cryptozoology",category:"Folklore prototypes",beingType:"cryptid",appearance:"Alleged large hairy woodland humanoid.",attributedRole:"Subject of unverified sightings and stories.",matchTags:["Forest","Humanlike","Over 7 feet"],draft:true},
{id:"kodama",name:"Kodama",community:"Japanese folklore",category:"Folklore prototypes",beingType:"tree spirit",appearance:"Depictions vary.",attributedRole:"Associated with trees.",matchTags:["Forest"],draft:true},
{id:"la-llorona",name:"La Llorona",community:"Latin American folklore",category:"Folklore prototypes",beingType:"legendary apparition",appearance:"Legendary weeping woman.",attributedRole:"Associated with water in many tellings.",matchTags:["Humanlike","Water","Crying"],draft:true}
].filter(e=>!records.some(r=>r.id===e.id)).map(e=>({...e,aliases:[],comparisonTags:[],sources:[],comparisons:[],sourceContext:"Imported from the earlier standalone prototype. Detailed references and cultural review are pending.",interpretiveNote:"Preliminary folklore profile, not a verified observation."}));
const catalog=window.ATLAS_CATALOG||[];
for(const e of [...records,...drafts,...fieldClasses]){
 e.kind=e.fieldClass?"Field classifications":e.category==="Cryptids"?"Cryptids":e.draft?"Preliminary profiles":/angel/i.test(e.category)?"Angels":/grimoire|demons/i.test(e.category)||/demon/i.test(e.beingType)?"Demonology":"Deities & traditions";
}
const all=[...records,...drafts,...fieldClasses,...catalog].sort((a,b)=>a.name.localeCompare(b.name));
const numbered=new Map(all.map((e,i)=>[e.id,String(i+1).padStart(3,"0")]));
const $=id=>document.getElementById(id);
const el=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;if(parent)parent.append(n);return n};
const byId=id=>all.find(r=>r.id===id);
const text=(id,value)=>{$(id).textContent=value||"Not indexed"};
const normalize=s=>String(s||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const searchText=e=>normalize([e.name,e.community,e.category,e.beingType,e.appearance,e.attributedRole,e.world?e.kind:e.sourceContext,...(e.aliases||[]),...(e.searchTerms||[]),...(e.regionAliases||[]),...(e.comparisonTags||[])].join(" "));
const searchIndex=new Map(all.map(e=>[e.id,searchText(e)]));
let selected=byId("odin")||all[0],shown=[],view="archive";
function show(name){
 if(!["archive","identify","compare","cases"].includes(name))name="archive";
 view=name;for(const n of document.querySelectorAll(".view"))n.hidden=n.id!=="view-"+name;
 for(const b of document.querySelectorAll("[data-view]"))if(b.dataset.view===name)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");
 if(name==="cases")renderCases();if(name==="compare")compare();
 if(location.hash!=="#"+name){try{history.replaceState(null,"","#"+name)}catch{}}
 window.scrollTo({top:0,behavior:"auto"});
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
document.querySelector(".identity").addEventListener("click",e=>{e.preventDefault();show("archive")});
function safeLink(parent,label,url){
 try{const u=new URL(url);if(u.protocol!=="https:")return;const a=el("a",label,parent);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";}catch{}
}
const artPath=e=>e.image?.src||"";
function updateSelection(scroll=false){
 if(!selected)return;
 const e=selected;
 text("entity-type",e.world?(e.brief?"INDEX ENTRY · REVIEW PENDING":e.kind.toUpperCase()):e.fieldClass?"FIELD CLASSIFICATION":e.draft?"PROTOTYPE RECORD":"SOURCE-LABELLED REFERENCE");
 text("entity-name",e.name);text("entity-category",e.category);text("entity-id","ATLAS / "+numbered.get(e.id));
 text("entity-tradition",e.community);text("entity-kind",e.beingType);text("entity-aliases",e.aliases?.join(" · ")||"None indexed");
 text("entity-appearance",e.appearance);text("entity-role",e.attributedRole);text("entity-context",e.sourceContext);
 text("entity-note",e.interpretiveNote);text("theology-label",e.christianClassification?.label||"Not yet reviewed");text("theology-text",e.christianClassification?.explanation||"No theological interpretation has been indexed.");
 text("entity-evidence",e.evidenceStatus||(e.draft?"Preliminary folklore profile · Sources pending":"Source-labelled cultural or religious account · Not verified as a supernatural being"));
 document.querySelector(".specimen").hidden=!!e.world&&!e.image;
 document.querySelector(".entity-overview").style.gridTemplateColumns=e.world&&!e.image?"minmax(0,1fr)":"";
 $("entity-appearance").parentElement.hidden=!e.appearance;
 $("entity-role").parentElement.hidden=!e.attributedRole;
 $("theology-label").closest("details").hidden=!!e.world;
 $("sources").closest("details").open=!!e.world;
 const img=$("entity-image"),empty=$("image-empty"),source=$("art-source");img.onload=null;img.onerror=null;img.hidden=true;img.removeAttribute("src");empty.hidden=false;
 source.hidden=true;source.removeAttribute("href");text("art-caption",e.image?.caption||"Illustration pending");
 $("art-credit").textContent=e.image?[e.image.credit,e.image.license].filter(Boolean).join(" · "):"";
 if(e.image){const id=e.id;img.alt=e.image.alt||e.name;img.loading="eager";img.onload=()=>{if(selected.id===id){img.hidden=false;empty.hidden=true}};img.onerror=()=>{if(selected.id===id){img.hidden=true;empty.hidden=false}};img.src=artPath(e);try{const u=new URL(e.image.sourceUrl);if(u.protocol==="https:"){source.href=u.href;source.hidden=false}}catch{}}
 const sources=$("sources");sources.replaceChildren();for(const s of e.sources||[])safeLink(el("li",undefined,sources),s.title,s.url);
 if(!e.sources?.length)el("li",e.fieldClass?"Spirit Atlas editorial field definition; not a source-labelled cultural record.":"Source review pending",sources);
 const related=$("related");related.replaceChildren();for(const r of e.comparisons||[]){const b=el("button",r.name,related);b.type="button";b.title=r.connection||"Related entry";b.onclick=()=>openEntry(r.id,true)}
 for(const b of $("entries").children)b.setAttribute("aria-current",String(b.dataset.id===e.id));
 if(scroll)$("entity-panel").scrollIntoView({behavior:"smooth",block:"start"});
}
function openEntry(id,scroll){const r=byId(id);if(!r)return;selected=r;if(view!=="archive")show("archive");if(!shown.includes(r)){$("category").value="";$("collection").value="";$("search").value="";categories();browse()}updateSelection(scroll)}
function rank(e,q){const n=normalize(e.name),a=(e.aliases||[]).map(normalize);return n===q||a.includes(q)?3:n.startsWith(q)||a.some(v=>v.startsWith(q))?2:n.includes(q)?1:0}
function browse({selectFirst=false}={}){
 const q=normalize($("search").value.trim()),cat=$("category").value;
 const collection=$("collection").value;shown=all.filter(e=>(!collection||e.kind===collection)&&(!cat||e.category===cat)&&(!q||searchIndex.get(e.id).includes(q))).sort((a,b)=>rank(b,q)-rank(a,q)||a.name.localeCompare(b.name));
 text("count",shown.length+" / "+all.length);
 const root=$("entries");root.replaceChildren();if(!shown.length){el("p","No matching entities.",root,"muted");return}
 if(selectFirst||!shown.some(e=>e.id===selected?.id))selected=shown[0];
 let drawn=0;
 function more(){
  root.querySelector(".load-more")?.remove();
  for(const e of shown.slice(drawn,drawn+80)){const b=el("button",undefined,root,"catalog-entry");b.type="button";b.dataset.id=e.id;b.setAttribute("aria-current",String(e.id===selected?.id));
  if(e.image){const im=el("img",undefined,b,"entry-thumb");im.src=artPath(e);im.alt="";im.loading="lazy";im.onerror=()=>{im.remove();const n=el("span",numbered.get(e.id),undefined,"entry-thumb entry-num");b.prepend(n)}}else el("span",numbered.get(e.id),b,"entry-thumb entry-num");
  const span=el("span",undefined,b,"entry-text");el("strong",e.name,span);el("small",e.community,span);b.onclick=()=>openEntry(e.id,innerWidth<621)}
 drawn+=80;
 if(drawn<shown.length){const next=el("button","Show more · "+(shown.length-drawn)+" remaining",root,"load-more");next.type="button";next.onclick=more}
 }
 more();
 updateSelection();
 if(selectFirst)$("entity-panel").scrollIntoView({behavior:"smooth",block:"start"});
}
$("search").addEventListener("input",()=>browse());
$("category").addEventListener("change",()=>browse());
$("search-form").addEventListener("submit",e=>{e.preventDefault();$("search").blur();browse({selectFirst:true})});
for(const c of [...new Set(all.map(e=>e.kind))].sort())el("option",c,$("collection")).value=c;
function categories(){
 const selectedKind=$("collection").value;
 $("category").replaceChildren(new Option("All traditions and categories",""));
 for(const c of [...new Set(all.filter(e=>!selectedKind||e.kind===selectedKind).map(e=>e.category))].sort())el("option",c,$("category")).value=c;
}
categories();$("collection").onchange=()=>{categories();browse()};
let compareReady=false;
function prepareCompare(){if(compareReady)return;compareReady=true;
 const fragment=document.createDocumentFragment();for(const e of all)el("option",e.name,fragment).value=e.id;
 $("first").append(fragment.cloneNode(true));$("second").append(fragment);
$("first").value="odin";$("second").value="zeus";}
function step(delta){const list=shown.length?shown:all;const i=list.findIndex(e=>e.id===selected?.id);openEntry(list[(i+delta+list.length)%list.length].id,false)}
$("previous").onclick=()=>step(-1);$("next").onclick=()=>step(1);
$("compare-current").onclick=()=>{prepareCompare();$("first").value=selected.id;if($("second").value===selected.id)$("second").value=all.find(e=>e.id!==selected.id).id;show("compare")};
function compare(){prepareCompare();
 const root=$("comparison");root.replaceChildren();
 for(const id of ["first","second"]){const e=byId($(id).value);if(!e)continue;const card=el("article",undefined,root,"comparison-card");el("h2",e.name,card);el("p",e.community,card,"muted");if(e.evidenceStatus)el("p",e.evidenceStatus,card,"muted");if(e.image){const image=el("img",undefined,card);image.src=artPath(e);image.alt=e.image.alt||e.name;el("p",[e.image.credit,e.image.license].join(" · "),card,"muted");safeLink(card,"Artwork source",e.image.sourceUrl)}
 for(const [label,value] of [["Appearance",e.appearance],["Traditional role",e.attributedRole],["Themes",e.comparisonTags?.join(", ")]]){el("strong",label,card);el("p",value||"Not indexed",card)}
 if(e.world){for(const ref of e.sources)safeLink(card,ref.title,ref.url);continue}
 el("p",e.fieldClass?"Working field classification; not verified evidence.":e.draft?"Preliminary folklore profile; source review pending.":"Source-labelled account, not verified evidence.",card,"muted")}
}
$("first").onchange=compare;$("second").onchange=compare;
const fields={
 "Appearance":["Shadow figure","Apparition","Animal-like","Winged","Serpent"],"Environment":["Forest","Water","Residence","Cemetery","Mountain"],"Behavior":["Watching silently","Crying","Mimicry","Disappeared","Apparent response","Conversation","Misleading behavior","Protective behavior","Threatening behavior"],"Reported activity":["Moving objects","Knocking","Doors moving","Physical disturbance","Footsteps","Familiar voice","Familiar appearance","Recurring apparition","Nature-associated report"],"Pattern":["Repeating sequence","Coincides with crisis"],"Focus":["Same location","Follows person","Follows object"],"Body shape":["Humanlike","Animal-like","Indistinct"],"Height":["Under 5 feet","5–7 feet","Over 7 feet"],"Eyes":["No visible eyes","Visible eyes"],"Movement":["Still","Walking","Running","Floating"],"Reaction to light":["Disappeared","Remained visible"],"Lighting":["Daylight","Flashlight only","Dusk","Complete darkness"],"Distance":["Under 10 feet","10–50 feet","50–100 feet","Over 100 feet"],"Duration":["Under 5 seconds","5–30 seconds","30 seconds–2 minutes","Over 2 minutes"],"Witnesses":["Single witness","Multiple witnesses"],"Sounds":["Rustling vegetation","Silence","Voice"],"Region":null
};
const multipleFields=new Set(["Appearance","Environment","Behavior","Reported activity","Pattern","Focus","Body shape","Movement","Sounds"]);
const everything="All of the above", several="Choose several…";
const controls=new Map();
for(const [key,opts] of Object.entries(fields)){
 const group=el("div",undefined,$("questions"),"question");
 const label=el("label",key,group);
 const input=el(opts?"select":"input",undefined,label);
 input.name=key;input.setAttribute("aria-label",key);
 const control={input,checks:[]};controls.set(key,control);
 if(!opts){input.placeholder="e.g. Mississippi, USA";continue}
 const multi=multipleFields.has(key);
 for(const v of ["Unknown",...opts,...(multi?[everything,several]:[])])el("option",v,input).value=v;
 if(!multi)continue;
 const panel=el("div",undefined,group,"observation-options");
 panel.setAttribute("role","group");panel.setAttribute("aria-label",key+" choices");
 for(const choice of opts){
  const line=el("label",undefined,panel);
  const box=el("input",undefined,line);box.type="checkbox";box.value=choice;
  el("span",choice,line);control.checks.push(box);
 }
 control.refresh=()=>{panel.hidden=input.value!==several};
 input.onchange=()=>{
  if(input.value===several)for(const box of control.checks)box.checked=control.last===everything||box.value===control.last;
  control.last=input.value;control.refresh();
 };
 control.refresh();
}
function readAnswers(){
 const answers={};
 for(const [key,{input,checks}] of controls){
  if(checks.length&&input.value===several){
   const values=checks.filter(b=>b.checked).map(b=>b.value);
   if(!values.length){checks[0].setCustomValidity("Select at least one choice or switch to Unknown.");checks[0].reportValidity();checks[0].setCustomValidity("");return null}
   answers[key]=values;
  }else answers[key]=input.value;
 }
 return answers;
}
function restoreAnswers(answers){
 for(const [key,control] of controls){
  const value=answers[key]??(fields[key]?"Unknown":"");
  control.input.value=Array.isArray(value)?several:value;
  control.last=control.input.value;
  for(const box of control.checks)box.checked=Array.isArray(value)&&value.includes(box.value);
  control.refresh?.();
 }
}
function observations(key,value){
 if(!multipleFields.has(key))return [value];
 if(value===everything)return fields[key];
 return Array.isArray(value)?value:[value];
}
const observationOnly=new Set(["Lighting","Distance","Duration","Witnesses","Sounds","Region","Movement"]);
function assess(answers){
 const specified=Object.entries(answers).flatMap(([key,value])=>observations(key,value).filter(v=>v&&v!=="Unknown").map(v=>[key,v]));
 const characteristics=specified.filter(([k])=>!observationOnly.has(k));
 const matches=all.filter(e=>!e.fieldClass&&!e.referenceOnly).map(e=>{
 const hits=characteristics.filter(([k,v])=>e.matchTags?.includes(v)||searchIndex.get(e.id).includes(normalize(v))).map(([k,v])=>({field:k,value:v}));
 return {id:e.id,name:e.name,community:e.community,hits,draft:!!e.draft};
 }).filter(e=>e.hits.length).sort((a,b)=>b.hits.length-a.hits.length||a.name.localeCompare(b.name)).slice(0,8);
 const ordinary=["Check whether a person, animal, moving foliage or an object could account for the report."];
 if(answers.Lighting==="Flashlight only"||answers.Lighting==="Complete darkness"||answers.Lighting==="Dusk")ordinary.push("Low light, narrow flashlight beams, shadows, adaptation and contrast can hide important detail.");
 if(answers.Distance==="50–100 feet"||answers.Distance==="Over 100 feet")ordinary.push("Distance makes height, eye detail and body shape estimates uncertain; measure the location in daylight.");
 if(answers["Reaction to light"]==="Disappeared")ordinary.push("Consider movement beyond the beam, a change in viewing angle, concealment or a shadow no longer cast by the light.");
 if(observations("Sounds",answers.Sounds).includes("Rustling vegetation")||observations("Environment",answers.Environment).includes("Forest"))ordinary.push("Wind, wildlife, brush movement or a person moving through vegetation can create rustling.");
 if(answers.Witnesses==="Multiple witnesses")ordinary.push("Collect independent statements before witnesses discuss details. Agreement is relevant but does not verify a supernatural cause.");
 const classFields=new Set(["Appearance","Behavior","Reported activity","Pattern","Focus","Body shape"]);
 const classAnswers=characteristics.filter(([k])=>classFields.has(k));
 const classifications=fieldClasses.filter(e=>e.matchTags.length).map(e=>({id:e.id,name:e.name,description:e.attributedRole,checks:e.interpretiveNote,hits:classAnswers.filter(([,v])=>e.matchTags.includes(v)).map(([field,value])=>({field,value}))})).filter(e=>e.hits.length).sort((a,b)=>b.hits.length-a.hits.length||a.name.localeCompare(b.name));
 if(!classifications.length){const unknown=fieldClasses.find(e=>e.id==="field-unknown-manifestation");if(unknown)classifications.push({id:unknown.id,name:unknown.name,description:unknown.attributedRole,checks:unknown.interpretiveNote,hits:[]});}
 return {answers,matches,classifications,ordinary,assessment:"Unconfirmed. Folklore overlaps are not probabilities or proof of a supernatural presence.",characteristics:characteristics.length};
}
let current=null;
function renderReport(c){
 const box=$("report");box.replaceChildren();const p=el("article",undefined,box,"report-block");el("h2","Investigation report",p);
 const list=el("p",Object.entries(c.answers).filter(([,v])=>v&&v!=="Unknown").map(([k,v])=>k+": "+(multipleFields.has(k)&&v===everything?everything+" ("+fields[k].join(", ")+")":observations(k,v).join(", "))).join(" · ")||"No characteristics specified.",p,"muted");
 el("h3","Possible field classifications",p);
 for(const e of c.classifications||[]){const row=el("div",undefined,p,"match-item");const b=el("button",e.name,row);b.onclick=()=>openEntry(e.id,true);el("p",e.description,row);el("p",e.hits.map(h=>h.field+": "+h.value).join(" · ")||"Insufficient defining observations.",row,"muted");el("p",e.checks,row)}
 el("p","Descriptive categories may overlap; they do not identify a supernatural cause.",p,"muted");
 el("h3","Folklore correlations",p);
 if(!c.matches.length)el("p","No indexed matches for the reported characteristics.",p);
 for(const e of c.matches){const row=el("div",undefined,p,"match-item");const b=el("button",e.name,row);b.onclick=()=>openEntry(e.id,true);el("small",e.community+" · "+(e.draft?"Preliminary profile":"Source-labelled record"),row);el("p",e.hits.map(h=>h.field+": "+h.value).join(" · "),row)}
 el("p","Matches are keyword and prototype-tag overlaps, not calibrated risk scores or verified identifications.",p,"muted");
 el("h3","Ordinary explanations",p);for(const s of c.ordinary)el("p",s,p);
 el("h3","Evidence assessment",p);el("p",c.assessment,p);
 if(c.notes)el("p","Witness notes: "+c.notes,p);
}
$("match").onclick=()=>{const answers=readAnswers();if(!answers)return;const results=assess(answers);current={id:Date.now().toString(36),date:new Date().toISOString(),notes:$("notes").value,...results};renderReport(current);$("save").disabled=false;$("print").disabled=false;$("case-status").textContent=""};
const key="spirit-atlas-cases-v1";let temporaryCases=[];let storageAvailable=true;
function read(){if(!storageAvailable)return temporaryCases;try{const saved=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(saved)?saved:[]}catch{storageAvailable=false;return temporaryCases}}
function write(v){temporaryCases=v;if(storageAvailable){try{localStorage.setItem(key,JSON.stringify(v))}catch{storageAvailable=false}}}
$("save").onclick=()=>{if(!current)return;try{current.notes=$("notes").value;const all=read().filter(c=>c.id!==current.id);all.push(current);write(all);text("case-status",storageAvailable?"Saved on this device.":"Saved for this session only; export cases before closing.")}catch{ text("case-status","Storage unavailable; print the report or use another browser.")}};
$("print").onclick=()=>{if(current){current.notes=$("notes").value;renderReport(current);window.print()}};
function renderCases(){const root=$("case-list");root.replaceChildren();const cases=read();if(!cases.length){el("div","No saved cases on this device.",root,"empty-state");return}for(const c of cases.slice().reverse()){const card=el("article",undefined,root);el("h2","Case "+c.id,card);el("p",new Date(c.date).toLocaleString(),card,"muted");el("p",c.assessment,card);el("p",c.notes||"No witness notes.",card);
 const open=el("button","Open report",card);open.onclick=()=>{current=c;show("identify");$("notes").value=c.notes||"";restoreAnswers(c.answers||{});renderReport(c);$("save").disabled=false;$("print").disabled=false};
 const del=el("button","Delete local case",card);del.onclick=()=>{if(confirm("Delete this case from this device?")){try{write(read().filter(x=>x.id!==c.id));renderCases()}catch{alert("Could not delete the case.")}}}}}
$("export").onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(read(),null,2)],{type:"application/json"}));const a=el("a");a.href=url;a.download="spirit-atlas-cases.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
if(!records.length){text("count","Reference data did not load");return;}text("entry-total",String(all.length));text("art-total",String(all.filter(e=>e.image).length));
browse();show(location.hash.slice(1)||"archive");
})();
