"use strict";
const root="https://lgg.github.io/my-apps-recommendation/";
const configs={
 ios:{label:"iOS",name:"Use your preferred app manager",file:"altstore",managers:[["LiveContainer","https://github.com/LiveContainer/LiveContainer"],["AltStore Classic","https://github.com/altstoreio/AltStore"],["SideStore","https://github.com/SideStore/SideStore"],["Feather","https://github.com/claration/feather"],["AltLoad","https://github.com/mirazbakis/AltLoad"]],description:"Add the same collection to any of these apps to receive updates.",note:""},
 android:{label:"Android",name:"Use Obtainium",file:"obtainium",managers:[["Obtainium","https://github.com/ImranR98/Obtainium"]],description:"Import the collection into Obtainium to track updates from original publishers.",note:""},
 windows:{label:"Windows",name:"Use Updainium",file:"updainium",managers:[["Updainium","https://github.com/lgg/Updainium"]],description:"Subscribe to the collection in Updainium to discover and update Windows apps.",note:"If the portable app cannot open the link, copy the URL into Catalogs."},
 macos:{label:"macOS",name:"Use Updainium",file:"updainium",managers:[["Updainium","https://github.com/lgg/Updainium"]],description:"Subscribe to the collection in Updainium to discover and update macOS apps.",note:"Use a compatible build with Catalogs support. If the link cannot open, copy the URL into Catalogs."}
};
const $=id=>document.getElementById(id);
const tabs=[...document.querySelectorAll("[data-platform]")];
const isDesktopCollection=platform=>platform==="windows"||platform==="macos";
const isStyledCollection=platform=>Object.hasOwn(configs,platform);
function detect(){const p=navigator.userAgentData?.platform||navigator.platform||"",u=navigator.userAgent||"";if(/Android/i.test(u+" "+p))return "android";if(/iPad|iPhone|iPod/i.test(u+" "+p)||(/Mac/i.test(p)&&navigator.maxTouchPoints>1))return "ios";if(/Mac/i.test(p+" "+u))return "macos";return "windows";}
function currentHash(){const k=location.hash.slice(1).toLowerCase();return Object.hasOwn(configs,k)?k:null;}
let revision=0,toastTimer;
const glyphs={subscribe:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',preview:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',json:'<path d="M9 4H7a2 2 0 0 0-2 2v3l-2 3 2 3v3a2 2 0 0 0 2 2h2m6-16h2a2 2 0 0 1 2 2v3l2 3-2 3v3a2 2 0 0 1-2 2h-2"/>',external:'<path d="M7 17 17 7M7 7h10v10"/>'};
function glyph(name){const el=document.createElementNS("http://www.w3.org/2000/svg","svg");el.setAttribute("viewBox","0 0 24 24");el.setAttribute("aria-hidden","true");el.innerHTML=glyphs[name];return el;}
const windowsActionGlyphs={"subscribe":"<g class=\"sub-add\"><rect x=\"5.5\" y=\"5.5\" width=\"21\" height=\"21\" rx=\"6\" fill=\"#718079\" fill-opacity=\".09\" stroke=\"#65736b\" stroke-width=\"1.2\"/><path d=\"M16 10v12m-6-6h12\" stroke=\"#3d4943\" stroke-width=\"2.5\" fill=\"none\"/></g><g class=\"sub-transfer\"><path class=\"sub-drop\" d=\"M16 3.5v13m-5.5-5.5L16 17l5.5-6\" stroke=\"#527b60\" stroke-width=\"2.6\" fill=\"none\"/><path d=\"M8.5 18.5v3h15v-3\" stroke=\"#527b60\" stroke-width=\"1.8\" fill=\"none\"/><rect x=\"3\" y=\"26\" width=\"26\" height=\"3.5\" rx=\"1.75\" fill=\"#a4ada5\"/><rect class=\"sub-bar\" x=\"3\" y=\"26\" width=\"26\" height=\"3.5\" rx=\"1.75\" fill=\"#568267\"/></g><g class=\"sub-done\"><circle class=\"sub-disc\" cx=\"16\" cy=\"16\" r=\"11\" fill=\"#a7c7ae\"/><circle class=\"sub-circle\" cx=\"16\" cy=\"16\" r=\"11\" fill=\"none\" stroke=\"#567e61\" stroke-width=\"1.7\" pathLength=\"1\" transform=\"rotate(-90 16 16)\"/><path class=\"sub-tick\" d=\"m10.5 16 3.6 3.9 7.5-8\" stroke=\"#3e6e4b\" stroke-width=\"2.6\" fill=\"none\" pathLength=\"1\"/></g>","preview":"<defs><radialGradient id=\"catalog-preview-iris\"><stop stop-color=\"#d2e0e9\"/><stop offset=\".48\" stop-color=\"#8fadc4\"/><stop offset=\"1\" stop-color=\"#526d94\"/></radialGradient><clipPath id=\"catalog-preview-clip\"><path d=\"M2.5 16Q8 6.3 16 6.3T29.5 16Q24 25.7 16 25.7T2.5 16Z\"/></clipPath><clipPath id=\"catalog-preview-opening\"><rect class=\"eye-opening\" x=\"0\" y=\"0\" width=\"32\" height=\"32\"/></clipPath></defs>\n<g clip-path=\"url(#catalog-preview-opening)\"><g clip-path=\"url(#catalog-preview-clip)\"><path d=\"M2.5 16Q8 6.3 16 6.3T29.5 16Q24 25.7 16 25.7T2.5 16Z\" fill=\"#b7c8da\" fill-opacity=\".17\"/><circle cx=\"16\" cy=\"16\" r=\"7\" fill=\"url(#catalog-preview-iris)\" stroke=\"#b6cbde\" stroke-width=\".8\"/><g class=\"eye-aperture\" stroke=\"#e0e9f2\" stroke-opacity=\".72\" stroke-width=\".65\"><path d=\"M16 10v2m4.2-.3-1.4 1.4m3.2 2.9h-2m.2 4.2-1.4-1.4M16 22v-2m-4.2.2 1.4-1.4M10 16h2m-.2-4.2 1.4 1.4\"/></g><circle cx=\"16\" cy=\"16\" r=\"3.3\" fill=\"#192534\"/><circle cx=\"17.5\" cy=\"14.4\" r=\"1.2\" fill=\"#f3f6fa\"/><circle cx=\"14.5\" cy=\"17.7\" r=\".55\" fill=\"#e1e9f1\"/></g></g>\n<path class=\"eye-upper\" d=\"M2.5 16Q8 20 16 20T29.5 16\" stroke=\"#aab9ca\" fill=\"none\" stroke-width=\"1.45\"/><path class=\"eye-lower\" d=\"M2.5 16Q8 20 16 20T29.5 16\" stroke=\"#aab9ca\" fill=\"none\" stroke-width=\"1.1\"/><g class=\"eye-lashes\" stroke=\"#aab9ca\" stroke-width=\"1.15\" fill=\"none\"><path d=\"m8 18.9-2 2.9m10-1.8v3m8-4.1 2 2.9\"/></g><path class=\"eye-glint\" d=\"m25.4 5.4 1.1 2.1 2.1 1-2.1 1-1.1 2.1-1-2.1-2.1-1 2.1-1Z\" fill=\"#bdcfe0\"/><g class=\"eye-sparks\" fill=\"#d9efff\">\n<path class=\"eye-spark\" style=\"--dx:5px;--dy:-7px;--delay:.08s\" d=\"M25 7l.85 2.4 2.4.85-2.4.85-.85 2.4-.85-2.4-2.4-.85 2.4-.85Z\"/>\n<circle class=\"eye-spark\" style=\"--dx:-7px;--dy:-4px;--delay:.17s\" cx=\"7\" cy=\"12\" r=\"1.25\"/>\n<path class=\"eye-spark\" style=\"--dx:-6px;--dy:6px;--delay:.27s\" d=\"M8 21l.7 1.65 1.7.7-1.7.7L8 25.7l-.7-1.65-1.7-.7 1.7-.7Z\"/>\n<circle class=\"eye-spark\" style=\"--dx:7px;--dy:5px;--delay:.40s\" cx=\"24\" cy=\"21\" r=\"1\"/>\n<circle class=\"eye-spark\" style=\"--dx:1px;--dy:-8px;--delay:.65s\" cx=\"17\" cy=\"8\" r=\".8\"/>\n</g>","json":"<defs><linearGradient id=\"catalog-json-panel\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop stop-color=\"#d4beb0\"/><stop offset=\"1\" stop-color=\"#9d7663\"/></linearGradient></defs>\n<g class=\"json-idle\"><path d=\"M5 8h22v16H5Z\" fill=\"#bdc3cc\" fill-opacity=\".07\" stroke=\"#aeb6c4\" stroke-width=\"1.1\"/><path d=\"m12 12-4 4 4 4m8-8 4 4-4 4m-2-9-4 10\" fill=\"none\" stroke=\"#bdc3cc\" stroke-width=\"1.5\"/></g>\n<g class=\"json-editor\"><rect x=\"3.3\" y=\"5.2\" width=\"25.4\" height=\"22\" rx=\"4\" fill=\"#302b28\" stroke=\"#b49a89\" stroke-width=\"1\"/><path d=\"M3.3 9.8h25.4\" stroke=\"#b49a89\" stroke-width=\".7\"/><circle cx=\"6.8\" cy=\"7.5\" r=\".65\" fill=\"#cfad98\"/><circle cx=\"9.2\" cy=\"7.5\" r=\".65\" fill=\"#b8b8b3\"/><circle cx=\"11.6\" cy=\"7.5\" r=\".65\" fill=\"#929c96\"/>\n<g class=\"json-gutter\" stroke=\"#8f8985\" stroke-width=\".7\"><path d=\"M6.7 12.9h1.7m-1.7 3.8h1.7m-1.7 3.8h1.7m-1.7 3.8h1.7\"/></g>\n<g class=\"json-code\" fill=\"none\" stroke-width=\"1.4\"><path class=\"json-line\" style=\"--lag:.17s\" pathLength=\"1\" d=\"M12.7 12.1h-1.2v1.5l-1 1\" stroke=\"#d8c2ad\"/><path class=\"json-line\" style=\"--lag:.32s\" pathLength=\"1\" d=\"M13 16h4m2 0h5\" stroke=\"#bdc4b8\"/><path class=\"json-line\" style=\"--lag:.48s\" pathLength=\"1\" d=\"M13 19.9h5m2 0h2.7\" stroke=\"#d8b299\"/><path class=\"json-line\" style=\"--lag:.64s\" pathLength=\"1\" d=\"m10.5 22.4 1 1v1.5h1.2\" stroke=\"#d8c2ad\"/></g><path class=\"json-cursor\" d=\"M15.5 23v2.6\" stroke=\"#f0d7c6\" stroke-width=\"1.15\"/></g>\n<path class=\"json-fold\" d=\"M4.6 6.6h22.8v2H4.6Z\" fill=\"url(#catalog-json-panel)\"/><path class=\"json-scan\" d=\"M5 12h22\" stroke=\"#d4b8a4\" stroke-width=\".8\" fill=\"none\"/>"};
function actionContent(el,label,platform=$("panel").dataset.activePlatform){
 const name=/JSON/i.test(label)?"json":label==="Preview"?"preview":"subscribe",icon=glyph(name);
 if(isStyledCollection(platform)){
  icon.setAttribute("viewBox","0 0 32 32");icon.classList.add("live-action-icon","custom-art","art-"+name);icon.innerHTML=windowsActionGlyphs[name];
  el.classList.add("art-control","art-control-"+name);
  const text=document.createElement("span");
  if(platform==="ios"&&label.startsWith("Add to ")){
   const prefix=document.createElement("span"),target=document.createElement("span");prefix.className="ios-add-prefix";prefix.textContent="Add to";target.className="ios-add-target";target.textContent=label.slice(7);text.append(prefix,document.createTextNode(" "),target);el.setAttribute("aria-label",label);el.title=label;
  }else text.textContent=label;
  el.append(icon,text);
 }else el.append(icon,document.createTextNode(label));
}
function managerLinks(c){const heading=$("manager"),links=$("manager-links");heading.replaceChildren();links.replaceChildren();if(c.managers.length===1){const [label,href]=c.managers[0];const a=document.createElement("a");a.href=href;a.textContent=label;a.title="Open "+label+" on GitHub";heading.append(document.createTextNode("Use "),a);links.hidden=true;}else{heading.textContent=c.name;links.hidden=false;for(const [label,href] of c.managers){const a=document.createElement("a");a.className="manager-link";a.href=href;a.title="Open "+label+" on GitHub";a.append(document.createTextNode(label),glyph("external"));links.append(flowGlassAction(a));}}}
function action(label,href,kind="secondary",download=false){const a=document.createElement("a");a.className=kind;actionContent(a,label);a.href=href;if(download)a.download="";$("actions").append(flowGlassAction(a));}
function disabledAction(label){const b=document.createElement("button");b.className="primary";actionContent(b,label);b.disabled=true;$("actions").append(flowGlassAction(b));}
function actionSpecs(platform,url,data){
 const encoded=encodeURIComponent(url);
 if(platform==="ios")return [
  ["Add to LiveContainer","livecontainer://source?url="+encoded],["Add to AltStore Classic","altstore-classic://source?url="+encoded],
  ["Add to SideStore","sidestore://source?url="+encoded],["Add to Feather","feather://source/"+url],
  ["Add to AltLoad","altload://source?url="+encoded],["Open JSON",url]
 ];
 if(platform==="android"){
  const apps=data?.apps;let spec;
  if(Array.isArray(apps)&&apps.length){const uri="obtainium://apps/"+encodeURIComponent(JSON.stringify(apps));spec=uri.length<=7500?["Import into Obtainium",uri,"primary"]:["Download import file",url,"primary",true];}
  else spec=["Import into Obtainium",null,"primary"];
  return [spec,["Open JSON",url]];
 }
 return [["Subscribe in Updainium","updainium://action/subscribe-catalog?url="+encoded,"primary"],["Preview","updainium://action/catalog?url="+encoded],["Open JSON",url]];
}
function actionsFor(platform,url,data){
 $("actions").replaceChildren();
 for(const [label,href,kind,download] of actionSpecs(platform,url,data)){
  if(href===null)disabledAction(label);else action(label,href,kind,download);
 }
}
const cache=new Map();
async function load(file){if(!cache.has(file)){const pending=fetch("sources/"+file+".json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json();}).then(data=>{if(!Array.isArray(data.apps))throw Error("Invalid source");return data;});cache.set(file,pending);pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file);});}return cache.get(file);}
function setPlatformNote(note,platform){
 const desktop=isDesktopCollection(platform),placeholder=platform==="android";
 note.textContent=desktop||placeholder?"If the link doesn’t open, copy the URL into Updainium → Catalogs.":"";
 note.hidden=!desktop&&!placeholder;
 if(placeholder)note.setAttribute("aria-hidden","true");else note.removeAttribute("aria-hidden");
}
async function select(platform,writeHash=false){const n=++revision,c=configs[platform],url=root+"sources/"+c.file+".json";
 if(writeHash&&location.hash!=="#"+platform)history.replaceState(null,"","#"+platform);
 tabs.forEach(b=>{const selected=b.dataset.platform===platform;b.setAttribute("aria-selected",String(selected));b.tabIndex=selected?0:-1;});
 if(writeHash)confirmPlatformMark(tabs.find(b=>b.dataset.platform===platform));
 $("panel").setAttribute("aria-labelledby","tab-"+platform);$("panel").dataset.activePlatform=platform;
 $("windows-manager").hidden=!isDesktopCollection(platform);$("obtainium-manager").hidden=platform!=="android";$("ios-managers").hidden=platform!=="ios";
 if(isDesktopCollection(platform)){
  $("desktop-manager-platform").textContent=c.label;
  $("windows-manager").setAttribute("aria-label","Use Updainium to manage your "+c.label+" apps — open project on GitHub");
 }$("platform-title").textContent="Recommended "+c.label+" apps";managerLinks(c);if($("qr-preview").open)$("qr-preview").close();$("description").textContent=c.description;$("source").value=url;$("source").tabIndex=isStyledCollection(platform)?-1:0;const windowsLink=$("windows-source-link");windowsLink.href=url;windowsLink.textContent=url;windowsLink.title=url;setPlatformNote($("note"),platform);$("qr-link").hidden=false;$("qr").src="assets/qr-"+c.file+".svg";$("qr").alt="QR code for the "+c.label+" source URL";$("count").textContent="Loading collection…";actionsFor(platform,url,null);
 if(isDesktopCollection(platform)){const preview=$("actions").querySelector('a[href^="updainium://action/catalog?"]');if(preview)preview.title="Preview the catalog in Updainium";}
 try{const data=await load(c.file);if(n!==revision)return;const count=c.file==="updainium"?data.apps.filter(a=>Array.isArray(a.variants)&&a.variants.some(v=>(v.platform===platform||v.platform==="any")&&v.provider!=="metadata")).length:data.apps.length;
 $("count").textContent=count?count+" "+(count===1?"app":"apps")+" in this collection":"No apps in this collection yet";if(platform==="android")actionsFor(platform,url,data);
 }catch(e){if(n!==revision)return;$("count").textContent="Collection unavailable · try reloading";if(platform==="android")actionsFor(platform,url,null);}
}
tabs.forEach((b,i)=>{b.addEventListener("click",()=>select(b.dataset.platform,true));b.addEventListener("keydown",e=>{let j;if(e.key==="ArrowRight")j=(i+1)%tabs.length;else if(e.key==="ArrowLeft")j=(i+tabs.length-1)%tabs.length;else if(e.key==="Home")j=0;else if(e.key==="End")j=tabs.length-1;else return;e.preventDefault();tabs[j].focus();select(tabs[j].dataset.platform,true);});});
const qrPreview=$("qr-preview"),qrPreviewImage=$("qr-preview-image");
$("qr-link").addEventListener("click",()=>{
 const qr=$("qr");
 if(qrPreview.open||$("qr-link").hidden||!qr.complete||!qr.naturalWidth)return;
 qrPreviewImage.src=qr.currentSrc||qr.src;qrPreviewImage.alt=qr.alt;
 qrPreview.showModal();
});
$("qr-preview-close").addEventListener("click",()=>qrPreview.close());
qrPreview.addEventListener("click",e=>{if(e.target===qrPreview)qrPreview.close();});
qrPreview.addEventListener("close",()=>{qrPreviewImage.removeAttribute("src");qrPreviewImage.alt="";if(!$("qr-link").hidden)$("qr-link").focus({preventScroll:true});});
qrPreviewImage.addEventListener("error",()=>{if(qrPreview.open)qrPreview.close();});
$("qr").addEventListener("error",()=>{$("qr-link").hidden=true;});
function toast(s){$("toast").textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").textContent="",2400);}
$("copy").addEventListener("click",async()=>{const el=$("source");try{await navigator.clipboard.writeText(el.value);toast("Source URL copied");}catch{el.focus();el.select();try{if(document.execCommand("copy"))toast("Source URL copied");else toast("Select and copy the URL");}catch{toast("Select and copy the URL");}}});
window.addEventListener("hashchange",()=>select(currentHash()||detect()));

// Pointer lighting and contact feedback share the same glass action surfaces.
const motionReduced=matchMedia("(prefers-reduced-motion: reduce)");
 // Gesture motion is separate from the selected-state styling and existing SVG hover timelines.
 const tabMotionState=new WeakMap();
 const tabGestures={
  windows:{pick:["scale(.78)","scale(1.24)","scale(.97)"],leave:["scale(1.13)","scale(.94)"],flash:["scale(.65)","scale(1.05)","scale(1.45)"]},
  macos:{pick:["translateY(1px) scale(.86)","translateY(-1.6px) rotate(-5deg) scale(1.18)","rotate(2deg) scale(1.02)"],leave:["translateY(-1.1px) rotate(5deg) scale(1.06)","rotate(-2deg)"],flash:["scale(.6)","scale(1)","scale(1.18)"]},
  android:{pick:["translateY(1.3px) scale(.8)","translateY(-2px) scale(1.17)","rotate(3deg) scale(.99)"],leave:["translateY(-1px) rotate(5deg)","translateY(.5px) rotate(-2deg)"],flash:["scale(.55)","scale(1)","scale(1.32)"]},
  ios:{pick:["rotate(-4deg) scale(.82)","translateY(-1px) rotate(4deg) scale(1.18)","rotate(-1deg) scale(1.01)"],leave:["rotate(-5deg) scale(1.08)","rotate(2deg) scale(.96)"],flash:["scale(.8)","scale(1.06)","scale(1.35)"]}
 };
 function tabState(b){
  if(!tabMotionState.has(b))tabMotionState.set(b,{pointer:false,keyboard:false,motion:null,flash:null,restores:[],phase:null,queuedLeave:false});
  return tabMotionState.get(b);
 }
 function runTabMotion(b,kind){
  if(!b||motionReduced.matches)return;
  const state=tabState(b),mark=b.querySelector(".platform-mark"),spec=tabGestures[b.dataset.platform];
  if(!mark||!spec||typeof mark.animate!=="function")return;
  if(kind==="leave"&&state.phase==="pick"&&state.motion?.playState==="running"){state.queuedLeave=true;return;}
  const from=getComputedStyle(mark).transform;
  state.motion?.cancel();state.queuedLeave=false;state.phase=kind;
  const keyframes=kind==="pick"?
   [{transform:from,offset:0},{transform:spec.pick[0],offset:.16},{transform:spec.pick[1],offset:.43},{transform:spec.pick[2],offset:.72},{transform:"none",offset:1}]:
   [{transform:from,offset:0},{transform:spec.leave[0],offset:.32},{transform:spec.leave[1],offset:.68},{transform:"none",offset:1}];
  const animation=mark.animate(keyframes,{duration:kind==="pick"?560:440,easing:"ease-in-out"});
  state.motion=animation;
  animation.onfinish=()=>{
   if(state.motion!==animation)return;
   state.motion=null;state.phase=null;
   if(state.queuedLeave){state.queuedLeave=false;if(!state.pointer&&!state.keyboard)runTabMotion(b,"leave");}
  };
  if(kind==="pick"){
   state.flash?.cancel();
   const flash=mark.querySelector(".platform-confirm");
   if(flash)state.flash=flash.animate([{opacity:0,transform:spec.flash[0],offset:0},{opacity:1,transform:spec.flash[1],offset:.38},{opacity:0,transform:spec.flash[2],offset:1}],{duration:570,easing:"ease-out"});
  }
 }
 function confirmPlatformMark(b){if(b)runTabMotion(b,"pick");}
 // Separate exit stories, not a reversed hover. Recover the old artwork
 // continuously, then run a distinct small action on the icon itself.
 function recoverPlatformParts(b,state){
  const parts=[...b.querySelectorAll(".win-pane,.win-pulse,.mac-body,.mac-leaf,.mac-outline,.mac-sheen,.mac-glints,.droid-head,.droid-eyes,.droid-waves,.droid-signal,.ios-phone,.ios-apple,.ios-scan,.ios-echo,.ios-screen")];
  const snapshot=parts.map(part=>{const s=getComputedStyle(part);return {transform:s.transform,opacity:s.opacity,strokeDashoffset:s.strokeDashoffset};});
  state.restores.forEach(a=>a.cancel());state.restores=[];
  b.classList.remove("platform-engaged");
  if(motionReduced.matches)return;
  const selected=b.getAttribute("aria-selected")==="true",kind=b.dataset.platform;
  function play(el,frames,duration=720,delay=0,easing="ease-in-out"){
   if(el&&typeof el.animate==="function")state.restores.push(el.animate(frames,{duration,delay,easing,fill:"backwards"}));
  }
  const q=selector=>b.querySelector(selector);
  parts.forEach((part,i)=>{
   const s=getComputedStyle(part),from=snapshot[i],to={transform:s.transform,opacity:s.opacity,strokeDashoffset:s.strokeDashoffset};
   const is=name=>part.classList.contains(name);
   let middle=[],duration=260,delay=0;
   if(is("win-pane")){
    // Sequential hinge-like shutter: horizontal faces turn edge-on and open again.
    middle=[{transform:"scaleX(.18) scaleY(.95)",offset:.43},{transform:"scaleX(1.03)",offset:.77}];
    duration=590;delay=[0,80,40,120][[...b.querySelectorAll(".win-pane")].indexOf(part)];to.transform="none";
   }else if(is("mac-body")){
    middle=[{transform:"translateY(.9px) scale(.94,1.04)",offset:.40},{transform:"scale(1.025,.99)",offset:.72}];duration=660;to.transform="none";
   }else if(is("mac-leaf")){
    middle=[{transform:"translateY(1px) scaleY(.72)",offset:.42}];duration=650;to.transform="none";
   }else if(is("droid-head")){
    middle=[{transform:"translateY(2.6px) scale(1.04,.86)",offset:.38},{transform:"translateY(1.3px) scale(1.02,.94)",offset:.65}];duration=760;to.transform="none";
   }else if(is("droid-eyes")){
    middle=[{opacity:0,offset:.24},{opacity:0,offset:.70}];duration=760;to.opacity="1";to.transform="none";
   }else if(is("ios-screen")){
    middle=[{opacity:.09,offset:.34},{opacity:.09,offset:.74}];duration=850;to.opacity=selected?".41":".12";
   }else if(is("ios-apple")){
    middle=[{opacity:0,transform:"scale(.92)",offset:.32},{opacity:0,offset:.72}];duration=850;to.opacity="1";to.transform="none";
   }else if(is("mac-sheen")||is("mac-glints")||is("mac-outline")||is("win-pulse")||is("droid-waves")||is("ios-echo")||is("ios-scan")){
    // The old hover effect simply dissipates; it is not replayed backwards.
    to.opacity="0";
   }
   if(!middle.length&&from.transform===to.transform&&from.opacity===to.opacity&&from.strokeDashoffset===to.strokeDashoffset)return;
   play(part,[{...from,offset:0},...middle,{...to,offset:1}],duration,delay);
  });
  const fade=(a,b,c)=>[{opacity:0,transform:a,offset:0},{opacity:.72,transform:b,offset:.32},{opacity:0,transform:c,offset:1}];
  if(kind==="windows"){
   play(q(".win-exit-scan"),[{opacity:0,transform:"translateY(-3px)",offset:0},{opacity:.68,transform:"translateY(0px)",offset:.2},{opacity:.48,transform:"translateY(15px)",offset:.8},{opacity:0,transform:"translateY(17px)",offset:1}],710);
   play(q(".win-exit-dot"),fade("scale(.3)","scale(1.5)","scale(.2)"),420,290);
  }else if(kind==="macos"){
   play(q(".mac-exit-orbit"),[{opacity:0,strokeDashoffset:"0px",offset:0},{opacity:.57,strokeDashoffset:"-.12px",offset:.18},{opacity:.4,strokeDashoffset:"-.65px",offset:.72},{opacity:0,strokeDashoffset:"-.83px",offset:1}],760);
   play(q(".mac-exit-bead"),[{opacity:0,transform:"translate(0px,0px)",offset:0},{opacity:.82,transform:"translate(2px,5px)",offset:.20},{opacity:.65,transform:"translate(-3px,13px)",offset:.50},{opacity:.44,transform:"translate(-13px,14px)",offset:.78},{opacity:0,transform:"translate(-17px,10px)",offset:1}],760);
  }else if(kind==="android"){
   play(q(".droid-exit-lid"),[{opacity:0,transform:"translateY(0px)",offset:0},{opacity:1,transform:"translateY(1.5px)",offset:.25},{opacity:1,transform:"translateY(1px)",offset:.68},{opacity:0,transform:"translateY(0px)",offset:1}],760);
   play(q(".droid-exit-z"),fade("translate(-1px,4px) scale(.55)","translate(0px,0px) scale(1)","translate(1px,-5px) scale(.8)"),730,80);
   play(q(".droid-exit-z2"),fade("translate(-1px,3px) scale(.5)","translate(0px,0px) scale(1)","translate(1px,-4px) scale(.7)"),590,220);
  }else if(kind==="ios"){
   play(q(".ios-exit-shutter"),[{opacity:0,transform:"scaleX(1)",offset:0},{opacity:.8,transform:"scaleX(1)",offset:.22},{opacity:.85,transform:"scaleX(.12)",offset:.48},{opacity:0,transform:"scaleX(.04)",offset:.72},{opacity:0,offset:1}],420);
   play(q(".ios-exit-lock"),[{opacity:0,transform:"scale(.65)",offset:0},{opacity:.8,transform:"scale(1.08)",offset:.28},{opacity:.8,transform:"scale(1)",offset:.68},{opacity:0,transform:"scale(.88)",offset:1}],510,300);
  }
 }
 function updateTabEngagement(b){
  const state=tabState(b),engaged=state.pointer||state.keyboard;
  if(engaged===b.classList.contains("platform-engaged"))return;
  if(engaged){
   state.queuedLeave=false;state.restores.forEach(a=>a.cancel());state.restores=[];
   b.classList.add("platform-engaged");return;
  }
  recoverPlatformParts(b,state);
 }
 for(const b of tabs){
  const state=tabState(b);
  b.addEventListener("pointerenter",e=>{if(e.pointerType==="touch")return;state.pointer=true;updateTabEngagement(b);});
  const leave=()=>{state.pointer=false;updateTabEngagement(b);};
  b.addEventListener("pointerleave",leave);b.addEventListener("pointercancel",leave);
  b.addEventListener("focus",()=>{state.keyboard=b.matches(":focus-visible");updateTabEngagement(b);});
  b.addEventListener("blur",()=>{state.keyboard=false;updateTabEngagement(b);});
 }
 motionReduced.addEventListener("change",()=>{if(!motionReduced.matches)return;for(const b of tabs){const s=tabState(b);s.motion?.cancel();s.flash?.cancel();s.restores.forEach(a=>a.cancel());s.motion=null;s.phase=null;s.queuedLeave=false;s.restores=[];}});

function flowGlassAction(a){
 if(a.classList.contains("flow-glass-action"))return a;
 a.classList.add("flow-glass-action");
 const shine=document.createElement("span"),sweep=document.createElement("span");shine.className="flow-star-shine";sweep.className="flow-star-sweep";
 shine.setAttribute("aria-hidden","true");sweep.setAttribute("aria-hidden","true");a.prepend(shine,sweep);
 let frame=0,point=null,bounds=null;
 function reset(){if(frame)cancelAnimationFrame(frame);frame=0;point=null;bounds=null;a.classList.remove("flow-star-hover")}
 a.addEventListener("pointermove",e=>{
  if(a.disabled||e.pointerType==="touch"||motionReduced.matches)return;
  point={x:e.clientX,y:e.clientY};if(frame)return;
  frame=requestAnimationFrame(()=>{
   frame=0;if(!point||!a.isConnected)return;
   const r=bounds||(bounds=a.getBoundingClientRect());
   shine.style.transform="translate3d("+Math.round(point.x-r.left-90)+"px,"+Math.round(point.y-r.top-48)+"px,0)";
   a.classList.add("flow-star-hover");
  });
 },{passive:true});
 a.addEventListener("pointerleave",reset);a.addEventListener("pointercancel",reset);
 return a;
}
for(const el of document.querySelectorAll(".catalog-hero .follow,.tabs button,.copy,.windows-manager,.ios-manager,.collection-customize"))flowGlassAction(el);

// A single delegated activation covers static and dynamically rebuilt main-screen buttons.
// Native link, dialog and keyboard actions remain immediate; modal controls keep their own art.
const glassPressAnimations=new WeakMap();
function glassContactPoint(event,rect){
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 return event.detail>0&&Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)
  ?{x:clamp(event.clientX,rect.left,rect.right),y:clamp(event.clientY,rect.top,rect.bottom)}
  :{x:rect.left+rect.width/2,y:rect.top+rect.height/2};
}
document.addEventListener("click",event=>{
 const action=event.target.closest?.(".flow-glass-action");
 if(!action||!action.closest(".catalog-main,.catalog-top")||action.closest("dialog")||action.matches(":disabled,[aria-disabled=true]")||event.button!==0||motionReduced.matches)return;
 const rect=action.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const point=glassContactPoint(event,rect),x=point.x-rect.left,y=point.y-rect.top;
 const previous=glassPressAnimations.get(action);if(previous){previous.motion.cancel();previous.layer.remove();}
 const layer=document.createElement("span");layer.className="flow-contact-layer";layer.setAttribute("aria-hidden","true");
 layer.style.setProperty("--contact-x",x+"px");layer.style.setProperty("--contact-y",y+"px");
 layer.style.setProperty("--contact-size",2*Math.max(Math.hypot(x,y),Math.hypot(rect.width-x,y),Math.hypot(x,rect.height-y),Math.hypot(rect.width-x,rect.height-y))+"px");
 action.prepend(layer);
 const tilt=(x/rect.width-.5)*2;
 const motion=action.animate([
  {scale:".975",translate:"0 1px",offset:0},
  {scale:".955 1.035",translate:(tilt*-1.5)+"px 1.4px",offset:.16},
  {scale:"1.035 .985",translate:(tilt*1.1)+"px -1px",offset:.36},
  {scale:".992 1.008",translate:(tilt*-.45)+"px .35px",offset:.62},
  {scale:"1",translate:"0 0",offset:1}
 ],{duration:510,easing:"cubic-bezier(.2,.7,.25,1)"});
 const current={motion,layer};glassPressAnimations.set(action,current);
 const cleanup=()=>{if(glassPressAnimations.get(action)===current){layer.remove();glassPressAnimations.delete(action);}};
 layer.addEventListener("animationend",e=>{if(e.animationName==="flow-contact-life")cleanup();});
 layer.addEventListener("animationcancel",cleanup);
 window.dispatchEvent(new CustomEvent("catalog-glass-contact",{detail:point}));
},{capture:true});
const portrait=document.querySelector(".portrait"),portraitLight=portrait.querySelector(".portrait-reflection");
let portraitFrame=0,portraitBounds=null,portraitPoint=null;
const portraitCells=[...portrait.querySelectorAll(".hero-logo-cell")],portraitCellCenters=[[.30,.35],[.59,.31],[.34,.63],[.63,.60]];
function resetPortraitCells(){for(const cell of portraitCells){cell.style.removeProperty("--hero-lean-x");cell.style.removeProperty("--hero-lean-y");cell.style.removeProperty("--hero-local-light");}}
function resetPortrait(){if(portraitFrame)cancelAnimationFrame(portraitFrame);portraitFrame=0;portraitBounds=null;portraitPoint=null;portrait.classList.remove("is-lit");resetPortraitCells();portrait.style.setProperty("--tilt-x","0deg");portrait.style.setProperty("--tilt-y","0deg");}
portrait.addEventListener("pointermove",e=>{
 if(e.pointerType==="touch"||motionReduced.matches||flowLensReduced.matches)return;
 portraitPoint={x:e.clientX,y:e.clientY};if(portraitFrame)return;
 portraitFrame=requestAnimationFrame(()=>{portraitFrame=0;if(!portraitPoint)return;
  const r=portraitBounds||(portraitBounds=portrait.getBoundingClientRect()),x=Math.max(0,Math.min(1,(portraitPoint.x-r.left)/r.width)),y=Math.max(0,Math.min(1,(portraitPoint.y-r.top)/r.height));
  portrait.style.setProperty("--tilt-x",(y-.5)*-10+"deg");portrait.style.setProperty("--tilt-y",(x-.5)*10+"deg");portraitLight.style.transform="translate3d("+Math.round(x*r.width-65)+"px,"+Math.round(y*r.height-65)+"px,0)";portrait.classList.add("is-lit");
  portraitCells.forEach((cell,i)=>{const [cx,cy]=portraitCellCenters[i],dx=x-cx,dy=y-cy,weight=Math.max(0,1-Math.hypot(dx,dy)/.5);cell.style.setProperty("--hero-lean-x",(dx*weight*18).toFixed(2)+"px");cell.style.setProperty("--hero-lean-y",(dy*weight*18).toFixed(2)+"px");cell.style.setProperty("--hero-local-light",(weight*.16).toFixed(3));});
 });
},{passive:true});
portrait.addEventListener("pointerleave",resetPortrait);portrait.addEventListener("pointercancel",resetPortrait);
window.addEventListener("resize",resetPortrait);
motionReduced.addEventListener("change",resetPortrait);
window.addEventListener("blur",resetPortrait);window.addEventListener("scroll",resetPortrait,{passive:true});

// One ordered optical scene for the console's local fracture art and ambient mesh.
// The console itself is the substrate; the tab bar and selected tab are nested lenses.
const flowLensReduced=matchMedia("(prefers-reduced-transparency: reduce)");
function catalogLensDistance(x,y,lens){
 const ax=x-lens.x-lens.w/2,ay=y-lens.y-lens.h/2;
 const qx=Math.abs(ax)-(lens.w/2-lens.radius),qy=Math.abs(ay)-(lens.h/2-lens.radius);
 const ox=Math.max(qx,0),oy=Math.max(qy,0),length=Math.hypot(ox,oy);
 const distance=lens.radius-length-Math.min(Math.max(qx,qy),0);
 let nx=0,ny=0;
 if(length>0){nx=ox/length*Math.sign(ax);ny=oy/length*Math.sign(ay);}
 else if(qx>=qy)nx=Math.sign(ax);else ny=Math.sign(ay);
 return {distance,nx,ny,ax,ay};
}
function catalogGlassPoint(x,y,surfaces){
 // Parent then child. No displacement outside the rounded shape, and no
 // discontinuous jump at the perimeter: every path stays a single path.
 for(const lens of surfaces){
  if(x<=lens.x||x>=lens.x+lens.w||y<=lens.y||y>=lens.y+lens.h)continue;
  const {distance,nx,ny,ax,ay}=catalogLensDistance(x,y,lens);
  if(distance<=0)continue;
  const t=Math.min(1,distance/lens.bevel);
  // Bend into the glass instead of squeezing the entire displacement into
  // the narrow distance to its nearest edge. The perimeter remains continuous.
  const edge=Math.sin(Math.PI*t)*lens.strength;
  const taper=Math.min(1,distance/(lens.bevel*.85));
  const magnify=lens.magnify*taper;
  const dx=-nx*edge+Math.max(-lens.strength*.8,Math.min(lens.strength*.8,ax*magnify));
  const dy=-ny*edge+Math.max(-lens.strength*.8,Math.min(lens.strength*.8,ay*magnify));
  let factor=1;
  if(catalogLensDistance(x+dx,y+dy,lens).distance<.15){
   let lo=0,hi=1;
   for(let i=0;i<8;i++){const mid=(lo+hi)/2;if(catalogLensDistance(x+dx*mid,y+dy*mid,lens).distance>=.15)lo=mid;else hi=mid;}
   factor=lo;
  }
  x+=dx*factor;y+=dy*factor;
 }
 return {x,y};
}
// One blur tier for the rail and ordinary glass, another for the nested selection.
const catalogGlassBlur=[1.05,1.8];
function catalogOpticalPath(points,surfaces,closed=false){
 if(!points.length)return "";
 const out=[],src=closed?[...points,points[0]]:points;
 const put=p=>{const q=catalogGlassPoint(p.x,p.y,surfaces);out.push((out.length?"L":"M")+q.x.toFixed(2)+" "+q.y.toFixed(2));};
 put(src[0]);
 // Resolve bevel crossings even when a crack segment's endpoints lie outside a lens.
 for(let i=1;i<src.length;i++){
  const a=src[i-1],b=src[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/2.5));
  for(let j=1;j<=steps;j++){const t=j/steps;put({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});}
 }
 return out.join(" ")+(closed?" Z":"");
}
const catalogOptics=(()=>{
 const card=document.querySelector(".catalog-page .console"),bar=card.querySelector(".tabs"),panel=card.querySelector(".panel");
 let surfaces=[],signature="",scheduled=0,revision=0;
 const listeners=new Set();
 const profiles=[
  {selector:".tabs",type:"rail",depth:0,strength:22,magnify:.12,bevel:26},
  {selector:".tabs button[aria-selected=true]",type:"selection",depth:1,strength:30,magnify:.19,bevel:22},
  {selector:".source-row",type:"source",depth:0,strength:18,magnify:.105,bevel:20},
  {selector:".windows-manager,.ios-manager,.manager-link,.actions>.secondary,.collection-customize",type:"control",depth:0,strength:23,magnify:.14,bevel:21}
 ];
 function offset(el){
  let x=0,y=0,node=el;
  // Layout offsets deliberately ignore the damped transform of the whole card
  // and temporary icon/press motion. Its art and the controls move together.
  while(node&&node!==card){
   x+=node.offsetLeft;y+=node.offsetTop;
   const parent=node.offsetParent;if(!parent)return null;
   if(parent!==card){x+=parent.clientLeft;y+=parent.clientTop;}
   node=parent;
  }
  return node===card?{x,y}:null;
 }
 function refresh(){
  scheduled=0;
  const next=[];
  if(!flowLensReduced.matches&&!motionReduced.matches&&!document.hidden){
   for(const profile of profiles)for(const el of card.querySelectorAll(profile.selector)){
    if(el.closest(".catalog-panel-probe")||!el.getClientRects().length)continue;
    const w=el.offsetWidth,h=el.offsetHeight,p=offset(el);
    if(!p||w<4||h<4)continue;
    const style=getComputedStyle(el);
    if(style.visibility==="hidden"||style.display==="none")continue;
    const radius=Math.min(parseFloat(style.borderTopLeftRadius)||0,w/2,h/2);
    next.push({x:p.x,y:p.y,w,h,radius,bevel:Math.min(profile.bevel,w*.46,h*.46),strength:profile.strength,magnify:profile.magnify,type:profile.type,depth:profile.depth});
   }
   next.sort((a,b)=>a.depth-b.depth);
  }
  const key=JSON.stringify(next);
  if(key===signature)return;
  signature=key;surfaces=next;revision++;
  card.dataset.opticalSurfaces=String(surfaces.length);card.dataset.opticalRevision=String(revision);
  for(const listener of listeners)listener(surfaces);
 }
 function schedule(){if(!scheduled)scheduled=requestAnimationFrame(refresh);}
 if(typeof ResizeObserver!=="undefined"){
  const observer=new ResizeObserver(schedule);for(const el of [card,bar,panel])observer.observe(el);
 }
 // Tabs and panel only: animated fracture SVGs are siblings and never trigger this observer.
 const observer=new MutationObserver(schedule);
 observer.observe(bar,{subtree:true,attributes:true,attributeFilter:["aria-selected"]});
 observer.observe(panel,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden","data-active-platform"]});
 window.addEventListener("resize",schedule,{passive:true});
 document.fonts?.ready.then(schedule);
 for(const media of [flowLensReduced,motionReduced])media.addEventListener("change",schedule);
 document.addEventListener("visibilitychange",schedule);
 refresh();
 return {get surfaces(){return surfaces;},refresh,subscribe(listener){listeners.add(listener);return ()=>listeners.delete(listener);}};
})();
 
// Large-card lighting uses the same translated, cached-geometry highlight as the reference buttons.
function initConsoleLight(){
 const card=document.querySelector(".catalog-page .console"),light=card.querySelector(".console-light");
 let frame=0,point=null,bounds=null;
 function reset(){cancelAnimationFrame(frame);frame=0;point=null;bounds=null;card.classList.remove("is-lit");}
 card.addEventListener("pointermove",e=>{
  if(e.pointerType==="touch"||motionReduced.matches||flowLensReduced.matches)return;
  point={x:e.clientX,y:e.clientY};if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;if(!point)return;const r=bounds||(bounds=card.getBoundingClientRect());light.style.transform="translate3d("+Math.round(point.x-r.left-220)+"px,"+Math.round(point.y-r.top-180)+"px,0)";card.classList.add("is-lit");});
 },{passive:true});
 card.addEventListener("pointerleave",reset);card.addEventListener("pointercancel",reset);
 window.addEventListener("resize",reset);window.addEventListener("scroll",reset,{passive:true});window.addEventListener("blur",reset);
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(reset).observe(card);
 motionReduced.addEventListener("change",reset);flowLensReduced.addEventListener("change",reset);
}
initConsoleLight();


function meshConnections(nodes,radius,maxLinks=4){
 const edges=[],degree=new Uint8Array(nodes.length),rr=radius*radius,cells=new Map();
 const key=(x,y)=>x+":"+y;
 for(let i=0;i<nodes.length;i++){const n=nodes[i],k=key(Math.floor(n.x/radius),Math.floor(n.y/radius));if(!cells.has(k))cells.set(k,[]);cells.get(k).push(i);}
 for(let i=0;i<nodes.length;i++){
  const a=nodes[i],cx=Math.floor(a.x/radius),cy=Math.floor(a.y/radius),candidates=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   for(const j of cells.get(key(cx+dx,cy+dy))||[]){
    if(j<=i)continue;const b=nodes[j],x=a.x-b.x,y=a.y-b.y,d2=x*x+y*y;
    if(d2<rr&&d2>9)candidates.push({i,j,d2});
   }
  }
  candidates.sort((a,b)=>a.d2-b.d2);
  for(const e of candidates){if(degree[i]>=maxLinks)break;if(degree[e.j]>=maxLinks)continue;edges.push(e);degree[i]++;degree[e.j]++;}
 }
 return edges;
}

function meshRefractPoint(x,y,r){
 const ax=x-r.x-r.w/2,ay=y-r.y-r.h/2,qx=Math.abs(ax)-(r.w/2-r.radius),qy=Math.abs(ay)-(r.h/2-r.radius);
 const ox=Math.max(qx,0),oy=Math.max(qy,0),length=Math.hypot(ox,oy);
 const distance=r.radius-length-Math.min(Math.max(qx,qy),0);
 let nx=0,ny=0;
 if(length>0){nx=ox/length*Math.sign(ax);ny=oy/length*Math.sign(ay);}
 else if(qx>=qy)nx=Math.sign(ax);else ny=Math.sign(ay);
 // Wider convex bevel and a distinct magnification throughout the transmitted image.
 const t=Math.max(0,Math.min(1,distance/r.bevel));
 const bend=distance>=0?Math.sin(Math.PI*t)*82+28*(1-t):28*Math.max(0,1+distance/64);
 return {x:x+ax*.155-nx*bend,y:y+ay*.155-ny*bend};
}

function meshLogoPath(w,h,origin,lens,random=Math.random,direction=null){
 const rnd=(a,b)=>a+random()*(b-a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const destinations=[{x:12,y:rnd(h*.15,h*.86)},{x:w-12,y:rnd(h*.15,h*.86)},{x:rnd(w*.1,w*.9),y:12},{x:rnd(w*.1,w*.9),y:h-12}];
 const ahead=p=>!direction||(p.x-origin.x)*direction.x+(p.y-origin.y)*direction.y>20;
 const outward=destinations.filter(ahead),far=outward.filter(p=>Math.hypot(p.x-origin.x,p.y-origin.y)>Math.min(w,h)*.26);
 const pool=far.length?far:outward.length?outward:destinations;
 const target=pool[Math.floor(random()*pool.length)]||{x:w-12,y:h-12};
 const stops=[origin];
 if(direction){const len=Math.hypot(direction.x,direction.y)||1;stops.push({x:clamp(origin.x+direction.x/len*25,8,w-8),y:clamp(origin.y+direction.y/len*25,8,h-8)});}
 if(lens&&random()<.38){const p={x:clamp(lens.x+lens.w*rnd(.15,.85),12,w-12),y:clamp(lens.y+lens.h*rnd(.18,.8),12,h-12)};if(ahead(p))stops.push(p);}
 stops.push(target);
 const control=[origin];
 for(let k=1;k<stops.length;k++){
  const a=stops[k-1],b=stops[k],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,count=2+Math.floor(random()*3);
  for(let i=1;i<count;i++){const t=i/count,offset=(i%2?1:-1)*rnd(.035,.14)*Math.min(len,300);control.push({x:clamp(a.x+dx*t-dy/len*offset,8,w-8),y:clamp(a.y+dy*t+dx/len*offset,8,h-8)});}
  control.push(b);
 }
 const segments=[];let total=0;
 for(let i=1;i<control.length;i++){const a=control[i-1],b=control[i],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<1)continue;segments.push({a,b,len,from:total});total+=len;}
 return {segments,total};
}
function meshSignalPath(w,h,lens,random=Math.random){
 const rnd=(a,b)=>a+random()*(b-a),side=Math.floor(random()*4),endSide=(side+1+Math.floor(random()*3))%4;
 function edge(s){return s===0?{x:-45,y:rnd(h*.12,h*.88)}:s===1?{x:w+45,y:rnd(h*.12,h*.88)}:s===2?{x:rnd(w*.12,w*.88),y:-45}:{x:rnd(w*.12,w*.88),y:h+45};}
 const a=edge(side),b=edge(endSide),target=lens&&random()<.86?{x:lens.x+lens.w*rnd(.2,.8),y:lens.y+lens.h*rnd(.2,.8)}:{x:w*rnd(.3,.7),y:h*rnd(.3,.7)};
 const control=[a],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 // Irregular zigzags on each leg, not a rigid traveling group.
 for(const [from,to] of [[a,target],[target,b]]){
  const count=3+Math.floor(random()*3),dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy)||1;
  for(let i=1;i<count;i++){
   const t=i/count,offset=(i%2?1:-1)*rnd(.10,.29)*Math.min(len,Math.min(w,h));
   control.push({x:clamp(from.x+dx*t-dy/len*offset,12,w-12),y:clamp(from.y+dy*t+dx/len*offset,12,h-12)});
  }
  control.push(to);
 }
 const segments=[];let total=0;
 for(let i=1;i<control.length;i++){const a=control[i-1],b=control[i],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<1)continue;segments.push({a,b,len,from:total});total+=len;}
 return {segments,total};
}

function meshPathPoint(path,d){
 const s=path.segments.find(v=>d<=v.from+v.len)||path.segments[path.segments.length-1];
 const t=Math.max(0,Math.min(1,(d-s.from)/s.len));
 return {x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t,angle:Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x)};
}

function meshBudgetStep(budget,min,max,fps,cost,rafMs){
 if(fps<26||cost>13||rafMs>38)return Math.max(min,Math.floor(budget*.85));
 if(fps>=28&&cost<7&&rafMs<35)return Math.min(max,budget+8);
 return budget;
}

// A traveling radial front displaces the existing connected mesh, not a second canvas.
function meshContactForce(x,y,wave){
 const dx=x-wave.x,dy=y-wave.y,d=Math.hypot(dx,dy);
 const front=wave.age*720,band=92;
 const envelope=Math.max(0,1-Math.abs(d-front)/band);
 const fade=Math.max(0,1-wave.age/wave.life);
 const strength=envelope*envelope*fade;
 return {x:d>1?dx/d*strength*94:0,y:d>1?dy/d*strength*94:0,light:strength};
}
// Generate new, angular, asymmetric tracks for each contact. Distances are arc lengths,
// so a traveling highlight follows the bends instead of cutting across them.
function meshContactTracks(x,y,width,height,random=Math.random){
 const rnd=(a,b)=>a+random()*(b-a),count=3+Math.floor(random()*3),heading=rnd(0,Math.PI*2),tracks=[];
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 for(let i=0;i<count;i++){
  const angle=heading+i/count*Math.PI*2+rnd(-.48,.48);
  const reach=rnd(.32,.68)*Math.min(Math.max(width,height),920);
  const nodes=[{x,y}];let direction=angle,sign=random()<.5?-1:1;
  const steps=3+Math.floor(random()*3);
  for(let j=0;j<steps;j++){
   const prev=nodes.at(-1),length=reach/steps*rnd(.7,1.3);
   if(j>0){direction+=sign*rnd(.35,1.04);sign*=-1;}
   nodes.push({x:clamp(prev.x+Math.cos(direction)*length,-80,width+80),y:clamp(prev.y+Math.sin(direction)*length,-80,height+80)});
  }
  const segments=[];let total=0;
  for(let j=1;j<nodes.length;j++){const a=nodes[j-1],b=nodes[j],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<1)continue;segments.push({a,b,len,from:total});total+=len;}
  if(total>1)tracks.push({segments,total});
 }
 return tracks;
}
function initAmbientMesh(){
 const canvas=$("ambient-mesh"),ctx=canvas.getContext("2d");if(!ctx)return;
 const blurBuffer=document.createElement("canvas"),blurCtx=blurBuffer.getContext("2d");
 const card=document.querySelector(".catalog-page .console");
 const palette=["176,193,215","154,189,190","179,173,207","193,202,214"];
 let w=0,h=0,frame=0,last=0,clock=0,next=0,nodes=[],signals=[],contacts=[],lens=null,dirty=true,id=0,impactWasActive=false;
 let lastSpawn=-Infinity,lastX=0,lastY=0,pointerReady=false;
 let logoNext=performance.now()+600+Math.random()*650,logoEvent=null,logoCount=0,logoSent=0,logoFrame=0;
 const logoDuration=16.95,logoRelease=15.48;

 function clearLogo(){logoEvent=null;portrait.removeAttribute("data-logo-event");portrait.classList.remove("is-story-finale");}
 function logoVisible(){const r=portrait.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<h&&r.right>0&&r.left<w;}
 function beginLogo(){
  const kind="showcase";
  if(!active()||w<32||h<32||logoEvent||!logoVisible())return false;
  const cells=[...portraitCells];
  for(let i=cells.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cells[i],cells[j]]=[cells[j],cells[i]];}
  cells.forEach((cell,i)=>cell.style.setProperty("--cell-lag",i*105+"ms"));
  portrait.style.setProperty("--story-swipe",Math.random()<.5?"-1":"1");
  portrait.dataset.logoEvent=kind;
  const timeline=portrait.querySelector(".cinema-desktop").getAnimations().find(a=>a.animationName==="hero-layout-showcase-desktop");
  logoEvent={kind,timeline,start:performance.now(),release:logoRelease,sent:false,finale:false,sideAt:rnd(8.9,10.1),sideSent:false};
  logoCount++;canvas.dataset.logoEvents=String(logoCount);
  canvas.dataset.logoLastEvent=kind;logoNext=Infinity;
  return true;
 }
 function launchLogoSignal(side=false){
  if(signals.filter(s=>s.logo).length>=2||!logoVisible())return false;
  const r=portrait.getBoundingClientRect();
  const ports=[[.86,.13],[.5,.035],[.965,.5],[.5,.965],[.035,.5],[.14,.86]];
  const port=side?pick([[.035,.5],[.14,.86],[.5,.965]]):pick(ports),origin={x:r.left+r.width*port[0],y:r.top+r.height*port[1]},direction={x:port[0]-.5,y:port[1]-.5};
  const path=meshLogoPath(w,h,origin,lens,Math.random,direction);if(!path.total)return false;
  const glow=portrait.querySelector(".hero-logo-port");
  glow.style.setProperty("--port-x",port[0]*100+"%");glow.style.setProperty("--port-y",port[1]*100+"%");
  glow.classList.remove("is-sending");void glow.offsetWidth;glow.classList.add("is-sending");
  const heading=Math.atan2(direction.y,direction.x),sparkCount=side?3:6+Math.floor(Math.random()*4);
  const sparks=Array.from({length:sparkCount},()=>{const angle=heading+rnd(-1.25,1.25),speed=rnd(30,95);return {vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:rnd(.25,.68),r:rnd(.7,1.65)};});
  signals.push({path,origin,sparks,speed:rnd(365,510),color:pick(palette),head:0,next:0,station:0,trail:side?rnd(220,330):rnd(400,610),beam:side?rnd(48,68):rnd(82,116),launchedAt:performance.now(),logo:true,side});
  logoSent++;canvas.dataset.logoSignals=String(logoSent);
  canvas.dataset.logoLastRoute=path.segments.map(s=>Math.round(s.a.x)+","+Math.round(s.a.y)).concat(Math.round(path.segments.at(-1).b.x)+","+Math.round(path.segments.at(-1).b.y)).join(" ");
  return true;
 }
 function advanceLogo(){
  if(logoEvent){
   // CSS and the mesh use the same rendered animation start, even on a slow first frame.
   const a=logoEvent.timeline;
   if(a&&a.startTime===null)return;
   const elapsed=Math.max(0,((a&&a.startTime!==null?document.timeline.currentTime-a.startTime:performance.now()-logoEvent.start))/1000);
   if(!logoEvent.sideSent&&elapsed>=logoEvent.sideAt){logoEvent.sideSent=true;if(Math.random()<.65&&elapsed<logoEvent.release-.8)launchLogoSignal(true);}
   if(!logoEvent.finale&&elapsed>=logoEvent.release-.48){logoEvent.finale=true;portrait.classList.add("is-story-finale");}
   if(!logoEvent.sent&&elapsed>=logoEvent.release){
    if(launchLogoSignal()||elapsed>=logoEvent.release+.42)logoEvent.sent=true;
   }
   if(elapsed>=logoDuration){clearLogo();logoNext=performance.now()+rnd(420,850);}
  }
  if(!logoEvent&&performance.now()>=logoNext){
   if(!beginLogo())logoNext=performance.now()+rnd(700,1300);
  }
 }
 portrait.querySelector(".hero-logo-port").addEventListener("animationend",e=>{if(e.animationName==="hero-port-send")e.currentTarget.classList.remove("is-sending");});
 const mouse={x:0,y:0,active:false};
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 let budget=96,edges=new Map(),topologyAt=0,stats={start:0,draws:0,cost:0,raf:0,rafCount:0,lastRaf:0};
 const minBudget=()=>w<700?36:56,maxBudget=()=>w<700?112:224;
 const radius=()=>Math.min(190,Math.max(108,Math.min(w,h)*.21));
 function active(){return !document.hidden&&!motionReduced.matches&&!flowLensReduced.matches;}
 function room(kind){
  // Reserve room for autonomous signals. Never delete living particles to admit new ones.
  const pointerCount=nodes.reduce((n,v)=>n+(v.kind==="pointer"?1:0),0);
  return Math.max(0,Math.min(budget-nodes.length,kind==="pointer"?Math.floor(budget*.64)-pointerCount:budget));
 }
 function contactRoom(){
  const limit=w<700?20:36,used=nodes.reduce((n,v)=>n+(v.contact?1:0),0);
  return Math.max(0,Math.min(limit-used,budget+limit-nodes.length));
 }
 function pushNode(n){nodes.push({...n,id:++id,alpha:0,dx:0,dy:0});}
 function startSignal(initial=false){
  const path=meshSignalPath(w,h,lens),speed=rnd(465,645),color=pick(palette);
  const s={path,speed,color,head:0,next:0,station:0,trail:rnd(650,950)};
  signals.push(s);
  if(initial){s.head=Math.min(path.total*.34,s.trail*.8);s.next=Math.max(0,s.head-s.trail*.85);emitSignal(s);}
 }
 function emitSignal(s){
  const spacing=s.contact?(w<700?33:29):s.logo?22:w<700?42:38;
  // Do not backfill expired trail nodes after a slow frame.
  if(s.logo||s.contact)s.next=Math.max(s.next,Math.ceil(Math.max(0,s.head-s.trail)/spacing)*spacing);
  while(s.next<=Math.min(s.head,s.path.total)){
   const p=meshPathPoint(s.path,s.next),count=Math.min(s.contact?contactRoom():room("ambient"),s.logo?3:s.station%3===0?3:2);
   // A fixed spatial tail makes the fade travel at the same speed as the signal front.
   const age=Math.max(0,(s.head-s.next)/s.speed),life=s.trail/s.speed;
   for(let i=0;i<count;i++){
    const side=i%2?1:-1,spread=s.contact?(i===0?rnd(5,17):rnd(20,54)):s.logo?rnd(3,27):i===0?rnd(5,18):rnd(28,85),along=rnd(-13,13);
    const x=p.x+Math.cos(p.angle)*along-Math.sin(p.angle)*spread*side,y=p.y+Math.sin(p.angle)*along+Math.cos(p.angle)*spread*side;
    pushNode({kind:"ambient",x,y,baseX:x,baseY:y,vx:0,vy:0,age,life,phase:rnd(0,Math.PI*2),color:s.color,r:s.logo?rnd(.85,1.85):rnd(.65,1.65),strength:s.contact?rnd(.78,1.12):s.logo?rnd(1.05,1.35):rnd(.8,1.2),contact:!!s.contact});
   }
   s.station++;s.next+=spacing;
  }
 }
 function spawnAt(x,y,dx,dy){
  const count=Math.min(room("pointer"),w<700?3:5),color=pick(palette),direction=Math.atan2(dy,dx);
  for(let i=0;i<count;i++){
   const angle=direction+i/count*Math.PI*2+rnd(-.35,.35),spread=rnd(8,40),speed=rnd(20,62);
   pushNode({kind:"pointer",x:x+Math.cos(angle)*spread,y:y+Math.sin(angle)*spread,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,age:0,life:rnd(3.2,5.5),phase:rnd(0,Math.PI*2),color,r:rnd(.6,1.5),strength:rnd(.85,1.2)});
  }
 }
 function startContact(x,y){
  if(!active()||!w||!h)return;
  const life=Math.min(1.7,Math.max(.85,Math.hypot(Math.max(x,w-x),Math.max(y,h-y))/720+.12));
  contacts.push({x,y,age:0,life});if(contacts.length>4)contacts.shift();
  // Emit the same connected particle strips as the ambient signals, only faster.
  // Limit queued paths independently from the particle budget.
  const paths=meshContactTracks(x,y,w,h),available=Math.max(0,12-signals.filter(s=>s.contact).length);
  for(const path of paths.slice(0,available)){
   const speed=rnd(690,835);
   signals.push({path,speed,color:pick(palette),head:-rnd(0,.085)*speed,next:0,station:0,trail:rnd(230,410),contact:true});
  }
  topologyAt=clock;
  const count=Math.min(room("pointer"),w<700?4:6);
  for(let i=0;i<count;i++){
   const angle=rnd(0,Math.PI*2),speed=rnd(45,105);
   pushNode({kind:"pointer",x:x+Math.cos(angle)*9,y:y+Math.sin(angle)*9,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,age:.05,life:rnd(.85,1.55),phase:rnd(0,Math.PI*2),color:pick(palette),r:rnd(.65,1.3),strength:.9});
  }
 }
 window.addEventListener("catalog-glass-contact",e=>{const {x,y}=e.detail;if(Number.isFinite(x)&&Number.isFinite(y))startContact(x,y);});
 function advance(dt){
  const now=performance.now();
  for(const wave of contacts)wave.age+=dt;
  contacts=contacts.filter(wave=>wave.age<wave.life);
  for(const s of signals){
   s.head=s.logo?Math.max(s.head,(now-s.launchedAt)/1000*s.speed):s.head+s.speed*dt;
   emitSignal(s);
  }
  signals=signals.filter(s=>s.head<s.path.total+(s.logo?s.speed*.18:1));
  for(const n of nodes){
   n.age+=dt;
   if(n.kind==="ambient"){
    n.baseX+=Math.sin(clock*.57+n.phase)*2*dt;n.baseY+=Math.cos(clock*.49+n.phase)*2*dt;
   }else{
    const drag=Math.exp(-dt*.26);n.vx*=drag;n.vy*=drag;n.x+=n.vx*dt;n.y+=n.vy*dt;
   }
   // Existing autonomous and pointer nodes both bend away from the mouse, then relax smoothly.
   const x=n.kind==="ambient"?n.baseX:n.x,y=n.kind==="ambient"?n.baseY:n.y;
   let dx=0,dy=0;
   if(mouse.active){const mx=x-mouse.x,my=y-mouse.y,d=Math.hypot(mx,my);if(d>1&&d<155){const f=(1-d/155)**1.55*73;dx=mx/d*f;dy=my/d*f;if(n.kind==="pointer"){n.vx+=mx/d*f*.32*dt;n.vy+=my/d*f*.32*dt;}}}
   let contactLight=0;
   for(const wave of contacts){const force=meshContactForce(x,y,wave);dx+=force.x;dy+=force.y;contactLight=Math.max(contactLight,force.light);}
   const ease=1-Math.exp(-dt*9);n.dx+=(clamp(dx,-135,135)-n.dx)*ease;n.dy+=(clamp(dy,-135,135)-n.dy)*ease;
   n.contactLight=contactLight;
   const t=clamp(n.age/n.life,0,1);n.alpha=Math.min(1,t*9)*(1-t)**.9*n.strength;
  }
  nodes=nodes.filter(n=>n.age<n.life);
 }
 function updateLens(){
  dirty=false;const r=card.getBoundingClientRect();
  lens=r.width>0&&r.height>0?{x:r.left,y:r.top,w:r.width,h:r.height,radius:Math.min(parseFloat(getComputedStyle(card).borderTopLeftRadius)||35,r.width/2,r.height/2),bevel:Math.min(94,r.width/3,r.height/3),sx:r.width/Math.max(1,card.offsetWidth),sy:r.height/Math.max(1,card.offsetHeight),insetX:card.clientLeft,insetY:card.clientTop}:null;
 }
 function visual(n){return {x:n.x+n.dx,y:n.y+n.dy};}
 function updateTopology(dt){
  if(clock>=topologyAt){
   topologyAt=clock+(contacts.length?.075:.12);
   const positions=nodes.map(visual),links=meshConnections(positions,radius(),4);
   for(const e of edges.values())e.target=0;
   for(const l of links){const a=nodes[l.i],b=nodes[l.j],key=a.id+":"+b.id;let e=edges.get(key);if(!e){e={a,b,opacity:0,target:1};edges.set(key,e);}e.target=1;}
  }
  const fade=1-Math.exp(-dt*9);
  for(const [key,e] of edges){e.opacity+=(e.target-e.opacity)*fade;if(e.target===0&&e.opacity<.015)edges.delete(key);}
 }
 function point(x,y,glass){
  if(!glass)return {x,y};
  const p=meshRefractPoint(x,y,lens);
  // Canvas uses the same local lens coordinates as the SVG fracture network.
  // Map through the current moving card bounds, then back to viewport space.
  if(!catalogOptics.surfaces.length)return p;
  const {sx,sy,insetX,insetY}=lens;
  const q=catalogGlassPoint((p.x-lens.x)/sx-insetX,(p.y-lens.y)/sy-insetY,catalogOptics.surfaces);
  return {x:lens.x+(q.x+insetX)*sx,y:lens.y+(q.y+insetY)*sy};
 }
 function rgba(c,a){return "rgba("+c+","+Math.min(1,Math.max(0,a))+")";}
 function nearGlass(a,b){return Math.max(a.x,b.x)>=lens.x-120&&Math.min(a.x,b.x)<=lens.x+lens.w+120&&Math.max(a.y,b.y)>=lens.y-120&&Math.min(a.y,b.y)<=lens.y+lens.h+120;}
 function drawScene(glass){
  const boost=glass?1.58:1,R=radius();
  for(const e of edges.values()){
   const a=visual(e.a),b=visual(e.b),dist=Math.hypot(a.x-b.x,a.y-b.y);
   const k=Math.max(0,1-dist/R)*Math.min(e.a.alpha,e.b.alpha)*e.opacity;
   if(k<.009||(glass&&!nearGlass(a,b)))continue;
   const mx=(a.x+b.x)/2+Math.sin(clock*.48+e.a.phase)*12*k,my=(a.y+b.y)/2+Math.cos(clock*.48+e.b.phase)*12*k;
   ctx.beginPath();
   if(!glass){ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mx,my,b.x,b.y);}
   else{
    const steps=Math.max(3,Math.ceil(dist/5));
    for(let i=0;i<=steps;i++){const t=i/steps,u=1-t,p=point(u*u*a.x+2*u*t*mx+t*t*b.x,u*u*a.y+2*u*t*my+t*t*b.y,true);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
   }
   const contactLight=Math.max(e.a.contactLight||0,e.b.contactLight||0);
   ctx.strokeStyle=rgba(e.a.color,k*(.34+contactLight*.52)*boost);ctx.lineWidth=(.55+k*.58+contactLight*.48)*(glass?1.22:1);ctx.stroke();
  }
  // A recognizable moving packet: launch sparks, a graduated beam and
  // two small accompanying flecks, all rendered in the same refracted mesh.
  for(const s of signals){
   if(!s.logo)continue;
   const distance=Math.min(s.head,s.path.total),endFade=(s.side?.65:1)*(1-clamp((s.head-s.path.total)/(s.speed*.18),0,1));
   const head=meshPathPoint(s.path,distance),length=Math.min(distance,s.beam),tail=meshPathPoint(s.path,distance-length),age=s.head/s.speed;
   if(!glass||nearGlass(head,tail)){
    const steps=10;
    for(let i=0;i<steps;i++){
     const a=meshPathPoint(s.path,distance-length*(1-i/steps)),b=meshPathPoint(s.path,distance-length*(1-(i+1)/steps)),p=point(a.x,a.y,glass),q=point(b.x,b.y,glass),k=(i+1)/steps;
     ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
     ctx.strokeStyle=rgba(s.color,.16*k*boost*endFade);ctx.lineWidth=4.8*k+1;ctx.stroke();
     ctx.strokeStyle=rgba(s.color,.72*k*boost*endFade);ctx.lineWidth=.8+1.65*k;ctx.stroke();
    }
    const p=point(head.x,head.y,glass);
    ctx.beginPath();ctx.arc(p.x,p.y,5.6,0,Math.PI*2);ctx.fillStyle=rgba(s.color,.16*endFade);ctx.fill();
    ctx.beginPath();ctx.arc(p.x,p.y,2.9,0,Math.PI*2);ctx.fillStyle=rgba(s.color,.98*endFade);ctx.fill();
    ctx.beginPath();ctx.arc(p.x,p.y,1.35,0,Math.PI*2);ctx.fillStyle=rgba("235,243,255",.96*endFade);ctx.fill();
    for(let i=0;i<2;i++){
     const along=8+i*8,side=(i?1:-1)*(4.5+Math.sin(age*9+i)*2);
     const f=point(head.x-Math.cos(head.angle)*along-Math.sin(head.angle)*side,head.y-Math.sin(head.angle)*along+Math.cos(head.angle)*side,glass);
     ctx.beginPath();ctx.arc(f.x,f.y,1.35,0,Math.PI*2);ctx.fillStyle=rgba(s.color,.62*endFade);ctx.fill();
    }
   }
   if(age<.7&&(!glass||nearGlass(s.origin,s.origin))){
    for(const spark of s.sparks){
     if(age>=spark.life)continue;
     const t=age/spark.life,k=1-t,x=s.origin.x+spark.vx*age*(1-t*.35),y=s.origin.y+spark.vy*age*(1-t*.35),p=point(x,y,glass);
     ctx.beginPath();ctx.arc(p.x,p.y,spark.r*(.65+k*.35),0,Math.PI*2);ctx.fillStyle=rgba(s.color,.85*k);ctx.fill();
    }
   }
  }
  for(const n of nodes){
   const alpha=n.alpha*boost;if(alpha<.014)continue;
   const v=visual(n);if(glass&&!nearGlass(v,v))continue;
   const p=point(v.x,v.y,glass);ctx.beginPath();ctx.arc(p.x,p.y,n.r*(glass?1.14:1),0,Math.PI*2);ctx.fillStyle=rgba(n.color,alpha*(glass?.65:.53)+(n.contactLight||0)*alpha*.19);ctx.fill();
  }
 }
 function roundedPath(r){
  const {x,y,w,h,radius:q}=r;
  ctx.beginPath();ctx.moveTo(x+q,y);ctx.lineTo(x+w-q,y);ctx.quadraticCurveTo(x+w,y,x+w,y+q);ctx.lineTo(x+w,y+h-q);ctx.quadraticCurveTo(x+w,y+h,x+w-q,y+h);ctx.lineTo(x+q,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-q);ctx.lineTo(x,y+q);ctx.quadraticCurveTo(x,y,x+q,y);ctx.closePath();
 }
 function blurGlassMesh(){
  if(!blurCtx||!("filter" in ctx)||!catalogOptics.surfaces.length)return;
  // Crop only the console, not the full viewport. Copy once for each optical
  // depth, then replace the clipped pixels rather than layering a ghost image.
  const dpr=canvas.width/w,dprY=canvas.height/h;
  const x=Math.max(0,Math.floor((lens.x-8)*dpr)),y=Math.max(0,Math.floor((lens.y-8)*dprY));
  const right=Math.min(canvas.width,Math.ceil((lens.x+lens.w+8)*dpr)),bottom=Math.min(canvas.height,Math.ceil((lens.y+lens.h+8)*dprY));
  const bw=right-x,bh=bottom-y;if(bw<1||bh<1)return;
  if(blurBuffer.width!==bw||blurBuffer.height!==bh){blurBuffer.width=bw;blurBuffer.height=bh;}
  for(let depth=0;depth<2;depth++){
   const surfaces=catalogOptics.surfaces.filter(s=>s.depth===depth);if(!surfaces.length)continue;
   blurCtx.clearRect(0,0,bw,bh);blurCtx.drawImage(canvas,x,y,bw,bh,0,0,bw,bh);
   ctx.save();ctx.beginPath();
   for(const s of surfaces){
    const px=lens.x+(s.x+lens.insetX)*lens.sx,py=lens.y+(s.y+lens.insetY)*lens.sy;
    ctx.roundRect(px,py,s.w*lens.sx,s.h*lens.sy,s.radius*Math.min(lens.sx,lens.sy));
   }
   ctx.clip();ctx.clearRect(x/dpr,y/dprY,bw/dpr,bh/dprY);
   const sigma=depth===0?catalogGlassBlur[0]:Math.sqrt(catalogGlassBlur[1]**2-catalogGlassBlur[0]**2);
   ctx.filter="blur("+(sigma*dpr)+"px)";
   ctx.drawImage(blurBuffer,x/dpr,y/dprY,bw/dpr,bh/dprY);ctx.restore();
  }
 }
 function draw(){
  if(dirty)updateLens();
  ctx.clearRect(0,0,w,h);ctx.lineCap="round";ctx.lineJoin="round";
  drawScene(false);
  if(!lens||lens.x>=w||lens.y>=h||lens.x+lens.w<=0||lens.y+lens.h<=0)return;
  // Replace rather than overlay the original mesh under the glass; foreground content is unaffected.
  ctx.save();roundedPath(lens);ctx.clip();ctx.clearRect(lens.x-1,lens.y-1,lens.w+2,lens.h+2);drawScene(true);blurGlassMesh();ctx.restore();
 }
 function resize(){
  const nw=canvas.clientWidth,nh=canvas.clientHeight;if(!nw||!nh)return;
  const changed=nw!==w||nh!==h;w=nw;h=nh;
  const dpr=Math.min(devicePixelRatio||1,1.25,Math.sqrt(1500000/(w*h)));
  const pw=Math.max(1,Math.round(w*dpr)),ph=Math.max(1,Math.round(h*dpr));
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  dirty=true;updateLens();budget=clamp(budget,minBudget(),maxBudget());
  if(!nodes.length&&!signals.length&&w>32&&h>32){startSignal(true);next=clock+rnd(1.35,2.4);}
  if(changed)topologyAt=clock;draw();
 }
 function resetStats(now=0){stats={start:now,draws:0,cost:0,raf:0,rafCount:0,lastRaf:0};}
 function tick(now){
  frame=0;if(!active())return;
  if(!stats.start)stats.start=now;
  if(stats.lastRaf){stats.raf+=now-stats.lastRaf;stats.rafCount++;}
  stats.lastRaf=now;
  if(!last)last=now;
  const elapsed=now-last;if(elapsed>=1000/30-1){
   last=now;const start=performance.now(),dt=Math.min(elapsed/1000,.07);clock+=dt;
   const impacting=card.classList.contains("is-glass-impact");
   if(dirty||impacting||impactWasActive)updateLens();impactWasActive=impacting;
   if(clock>=next&&w>32&&h>32){
    if(signals.filter(s=>!s.contact).length<(w<700?2:3)&&room("ambient")>=Math.min(12,Math.ceil(budget*.16))){startSignal();next=clock+rnd(1.35,2.4);}
    else next=clock+rnd(.25,.5);
   }
   advance(dt);updateTopology(dt);draw();
   stats.draws++;stats.cost+=performance.now()-start;
  }
  if(now-stats.start>=2400&&stats.draws>0){
   const fps=stats.draws*1000/(now-stats.start),cost=stats.cost/stats.draws,rafMs=stats.raf/Math.max(1,stats.rafCount);
   budget=meshBudgetStep(budget,minBudget(),maxBudget(),fps,cost,rafMs);
   // Readable telemetry in DevTools; no polling/network logging.
   canvas.dataset.meshBudget=String(budget);canvas.dataset.meshNodes=String(nodes.length);canvas.dataset.meshFps=fps.toFixed(1);canvas.dataset.meshFrameMs=cost.toFixed(1);
   resetStats(now);
  }
  frame=requestAnimationFrame(tick);
 }
 window.addEventListener("pointermove",e=>{
  if(e.pointerType==="touch"||!active())return;
  const now=performance.now();mouse.x=e.clientX;mouse.y=e.clientY;mouse.active=true;
  const dx=pointerReady?mouse.x-lastX:0,dy=pointerReady?mouse.y-lastY:0;
  if(now-lastSpawn>=160&&(!pointerReady||Math.hypot(dx,dy)>=24)){
   spawnAt(mouse.x,mouse.y,dx,dy);lastSpawn=now;lastX=mouse.x;lastY=mouse.y;pointerReady=true;
  }
 },{passive:true});
 const leave=()=>{mouse.active=false;pointerReady=false;};
 document.documentElement.addEventListener("pointerleave",leave);window.addEventListener("blur",leave);window.addEventListener("pointercancel",leave);
 function logoTick(){logoFrame=0;if(!active())return;advanceLogo();logoFrame=requestAnimationFrame(logoTick);}
 function sync(){cancelAnimationFrame(frame);cancelAnimationFrame(logoFrame);frame=0;logoFrame=0;last=0;leave();resetStats();if(active()){resize();frame=requestAnimationFrame(tick);logoFrame=requestAnimationFrame(logoTick);}else{clearLogo();portrait.querySelector(".hero-logo-port").classList.remove("is-sending");logoNext=performance.now()+rnd(1500,3500);signals=signals.filter(s=>!s.logo&&!s.contact);contacts=[];nodes=nodes.filter(n=>!n.contact);ctx.clearRect(0,0,w,h);}}
 window.addEventListener("resize",()=>{if(active())resize();},{passive:true});window.addEventListener("scroll",()=>{dirty=true;},{passive:true});
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{dirty=true;}).observe(card);
 document.addEventListener("visibilitychange",sync);motionReduced.addEventListener("change",sync);flowLensReduced.addEventListener("change",sync);sync();
}
// Measure the natural height of every platform at the actual desktop panel width.
function initStableCatalogPanel(){
 const panel=$("panel"),consoleEl=panel.parentElement,desktop=matchMedia("(min-width: 701px)");
 const template=panel.cloneNode(true);let lastWidth=0,frame=0;
 function measure(){
  frame=0;if(!desktop.matches){lastWidth=0;consoleEl.style.removeProperty("--catalog-panel-height");return;}
  const width=panel.getBoundingClientRect().width;if(width<=0)return;
  lastWidth=width;let max=0;
  // Measure only inert, transient clones, never mutate the live selection or fetch data.
  for(const platform of Object.keys(configs)){
   const probe=template.cloneNode(true);probe.classList.add("catalog-panel-probe");probe.dataset.activePlatform=platform;
   probe.style.width=width+"px";probe.inert=true;probe.setAttribute("aria-hidden","true");
   probe.querySelector("#windows-manager").hidden=!isDesktopCollection(platform);
   probe.querySelector("#obtainium-manager").hidden=platform!=="android";
   probe.querySelector("#ios-managers").hidden=platform!=="ios";
   probe.querySelector("#desktop-manager-platform").textContent=configs[platform].label;
   setPlatformNote(probe.querySelector("#note"),platform);
   probe.querySelector(".collection-trigger-label").textContent=platform==="ios"?"Explore collection":"Customize collection";
   const actions=probe.querySelector(".actions");actions.replaceChildren();
   for(const [label,href,kind] of actionSpecs(platform,root+"sources/"+configs[platform].file+".json",null)){
    const el=document.createElement(href===null?"button":"a");el.className=kind||"secondary";actionContent(el,label,platform);actions.append(el);
   }
   for(const node of probe.querySelectorAll("[id]"))node.removeAttribute("id");
   probe.removeAttribute("id");consoleEl.append(probe);
   max=Math.max(max,probe.getBoundingClientRect().height);
   if(platform==="android"){
    const primary=actions.firstElementChild;primary.replaceChildren();actionContent(primary,"Download import file",platform);
    for(const node of primary.querySelectorAll("[id]"))node.removeAttribute("id");
    max=Math.max(max,probe.getBoundingClientRect().height);
   }
   probe.remove();
  }
  if(max>0)consoleEl.style.setProperty("--catalog-panel-height",Math.ceil(max)+"px");
 }
 function schedule(force=false){if(!force&&Math.abs(panel.getBoundingClientRect().width-lastWidth)<.5)return;if(!frame)frame=requestAnimationFrame(measure);}
 measure();
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>schedule()).observe(consoleEl);
 window.addEventListener("resize",()=>schedule(true),{passive:true});
 desktop.addEventListener("change",()=>schedule(true));
 document.fonts?.ready.then(()=>schedule(true));
}

/* Empty console glass: a bounded, staged fracture with independent growth and healing.
   Geometry is in the console's local CSS pixels, never in viewport coordinates. */
function buildConsoleCrackPattern(x,y,width,height,random=Math.random){
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n)),rnd=(a,b)=>a+random()*(b-a);
 const inset=1,w=Math.max(2,width),h=Math.max(2,height);
 const point=(px,py)=>({x:clamp(px,inset,w-inset),y:clamp(py,inset,h-inset)});
 const origin=point(x,y),size=Math.min(w,h),edge=Math.min(origin.x,w-origin.x,origin.y,h-origin.y);
 const nearEdge=edge<Math.min(48,size*.18),scale=clamp(size/340,.42,1.12);
 const limits=[76,132,205].map(n=>n*scale),paths=[],chips=[],roots=[];
 function distance(p,angle,radius){
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const a=dx>0?(w-inset-p.x)/dx:dx<0?(inset-p.x)/dx:Infinity;
  const b=dy>0?(h-inset-p.y)/dy:dy<0?(inset-p.y)/dy:Infinity;
  const ox=p.x-origin.x,oy=p.y-origin.y,projection=ox*dx+oy*dy;
  const circle=-projection+Math.sqrt(Math.max(0,projection*projection+radius*radius-ox*ox-oy*oy));
  return Math.max(0,Math.min(a,b,circle));
 }
 function route(p,angle,length,stage){
  const points=[p],steps=Math.max(3,Math.min(11,Math.ceil(length/rnd(7,12))));
  let used=0,direction=angle;
  for(let i=0;i<steps;i++){
   const prev=points.at(-1);
   if(i>0)direction=angle+rnd(-.19,.19)+(random()<.5?-1:1)*rnd(.26,random()<.25?.94:.72);
   const step=Math.min(length-used,length/steps*rnd(.60,1.45),distance(prev,direction,limits[stage])*.96);
   if(step<2.8)break;
   used+=step;points.push(point(prev.x+Math.cos(direction)*step,prev.y+Math.sin(direction)*step));
  }
  return points;
 }
 function add(points,stage,kind,delay=0){
  if(points.length<2)return false;
  const length=points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p.x-points[i].x,p.y-points[i].y),0);
  if(length<5)return false;
  paths.push({points,length,stage,kind,delay:delay+rnd(0,kind==="main"?48:65),period:rnd(620,1300),opacity:kind==="main"?rnd(.73,1):kind==="facet"?rnd(.27,.53):rnd(.45,.79)});
  return true;
 }
 function heading(points,i=points.length-1){
  const a=points[i-1],b=points[i];return Math.atan2(b.y-a.y,b.x-a.x);
 }
 function branch(points,stage,delay){
  if(points.length<3)return;
  const i=1+Math.floor(random()*(points.length-2)),p=points[i],angle=heading(points,i)+(random()<.5?-1:1)*rnd(.68,1.57);
  const fork=route(p,angle,rnd(13,stage===0?29:stage===1?42:54)*scale,stage);
  if(add(fork,stage,"branch",delay)&&fork.length>=3&&random()<.38){
   const j=fork.length-2,dir=heading(fork,j)+(random()<.5?-1:1)*rnd(.65,1.25);
   add(route(fork[j],dir,rnd(8,19)*scale,stage),stage,"branch",delay+50);
  }
 }
 const count=3+Math.floor(random()*8),rotation=rnd(0,Math.PI*2),candidates=[];
 // Sample the whole usable circle, not a cone pointing toward the panel center.
 const samples=96,minRoom=Math.min(17,limits[0]*.5);
 const angularGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 for(let i=0;i<samples;i++){
  const angle=rotation+i/samples*Math.PI*2,room=distance(origin,angle,limits[0]);
  if(room>minRoom)candidates.push({angle,room,jitter:rnd(0,.12)});
 }
 const selected=[];
 function reserve(angle){
  const pool=candidates.filter(c=>angularGap(c.angle,angle)<.45&&c.room>=Math.min(limits[0]*.58,42)&&selected.every(s=>angularGap(s.angle,c.angle)>.34));
  if(!pool.length)return;
  // Favor the interior side of an edge, but keep the sector's direction.
  pool.sort((a,b)=>b.room-a.room);
  const c=pool[Math.floor(random()*Math.max(1,Math.ceil(pool.length*.65)))];
  selected.push({...c,reserved:angle});
 }
 const clearance=Math.min(limits[0]*.58,42);
 const horizontal=origin.x-inset>=clearance&&w-inset-origin.x>=clearance;
 const vertical=origin.y-inset>=clearance&&h-inset-origin.y>=clearance;
 if(horizontal){reserve(0);reserve(Math.PI);}
 if(vertical&&selected.length+2<=count){reserve(Math.PI/2);reserve(-Math.PI/2);}
 // Fill remaining roots by angular separation, not proximity to the card center.
 while(selected.length<count){
  let best=null,score=-Infinity;
  for(const candidate of candidates){
   const gap=selected.length?Math.min(...selected.map(s=>angularGap(s.angle,candidate.angle))):Math.PI;
   if(gap<.24)continue;
   const value=gap*(.77+.23*candidate.room/limits[0])+candidate.jitter;
   if(value>score){best=candidate;score=value;}
  }
  if(!best)break;selected.push(best);
 }
 for(const {angle,room,reserved} of selected){
  const length=Math.min(room*.95,rnd(reserved===undefined?28:40,66)*scale);
  let points=route(origin,angle,length,0);
  if(reserved!==undefined){
   const projection=p=>(p.x-origin.x)*Math.cos(reserved)+(p.y-origin.y)*Math.sin(reserved);
   const target=Math.min(16*scale,room*.42);
   // A serration near a boundary may terminate prematurely. Retry the
   // same sector with fresh kinks, then continue from a short safe segment.
   for(let retry=0;retry<5&&Math.max(...points.map(projection))<target;retry++)points=route(origin,angle,length,0);
   if(Math.max(...points.map(projection))<target){
    const step=Math.min(room*.75,24*scale),tip=point(origin.x+Math.cos(angle)*step,origin.y+Math.sin(angle)*step);
    points=[origin,...route(tip,angle,Math.max(8*scale,length-step),0)];
   }
  }
  if(!add(points,0,"main"))continue;
  roots.push({angle,points});
  branch(points,0,55);if(random()<.63)branch(points,0,92);
  if(chips.length<10){
   const p=points[1],s=rnd(1.2,3.3),turn=rnd(-1,1),cx=Math.cos(angle),cy=Math.sin(angle);
   chips.push({x:p.x,y:p.y,size:s,angle,dx:cx*rnd(2,7)-cy*turn*2,dy:cy*rnd(2,7)+cx*turn*2,stage:0,delay:rnd(45,150)});
  }
 }
 // Small irregular connecting facets break up the star-shaped silhouette.
 const sorted=[...roots].sort((a,b)=>Math.atan2(Math.sin(a.angle),Math.cos(a.angle))-Math.atan2(Math.sin(b.angle),Math.cos(b.angle)));
 for(let i=0;i<sorted.length;i++){
  if(random()>.56)continue;
  const a=sorted[i],b=sorted[(i+1)%sorted.length];
  if(a===b||a.points.length<3||b.points.length<3)continue;
  const p=a.points[Math.min(a.points.length-1,2+Math.floor(random()*2))],q=b.points[Math.min(b.points.length-1,2+Math.floor(random()*2))];
  const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);
  if(len<5||len>38*scale)continue;
  const mid=point((p.x+q.x)/2-dy*rnd(-.20,.20),(p.y+q.y)/2+dx*rnd(-.20,.20));
  if(Math.hypot(mid.x-origin.x,mid.y-origin.y)<=limits[0])add([p,mid,q],0,"facet",108);
 }
 // Extend existing tips on hold, with a separate hard radius for each stage.
 for(const root of roots){
  let points=root.points;
  for(let stage=1;stage<=2;stage++){
   const tip=points.at(-1),angle=Math.atan2(tip.y-origin.y,tip.x-origin.x)+rnd(-.28,.28);
   const length=rnd(stage===1?42:55,stage===1?66:92)*scale;
   let extension=route(tip,angle,length,stage);
   if(extension.length<2)extension=route(tip,Math.atan2(h/2-tip.y,w/2-tip.x),length*.8,stage);
   if(add(extension,stage,"main",stage===1?0:30)){
    branch(extension,stage,70);if(random()<.7)branch(extension,stage,105);
    points=extension;
   }else branch(points,stage,30);
  }
 }
 return {origin,nearEdge,paths,chips,limits};
}
function consoleCrackStage(holdMs,pressure=0){
 return holdMs>=720||pressure>.85?2:holdMs>=250||pressure>.65?1:0;
}
function consoleImpactProfile(stage){
 return stage>=2?{strength:1,duration:480}:stage===1?{strength:.45,duration:365}:{strength:.24,duration:285};
}
function initConsoleFractures(){
 const card=document.querySelector(".catalog-page .console");if(!card)return;
 const ns="http://www.w3.org/2000/svg",layers=new Set();let held=null,serial=0,impact=null;
 function kickGlass(state,profile){
  const {strength,duration}=profile;
  const from=getComputedStyle(card).transform;if(impact)impact.cancel();
  const x=(state.pattern.origin.x/card.clientWidth-.5)*2,y=(state.pattern.origin.y/card.clientHeight-.5)*2,sign=x<0?-1:1,m=n=>Number((n*strength).toFixed(3));
  card.classList.add("is-glass-impact");
  const motion=card.animate([
   {transform:from==="none"?"none":from,offset:0},
   {transform:"translate("+m(-x*2.7)+"px,"+m(2.7-y*1.1)+"px) rotate("+m(-sign*.36)+"deg) scale("+(1-.014*strength)+","+(1-.019*strength)+")",offset:.095},
   {transform:"translate("+m(sign*2.4)+"px,"+m(-1.5)+"px) rotate("+m(sign*.27)+"deg) scale("+(1+.006*strength)+","+(1+.008*strength)+")",offset:.26},
   {transform:"translate("+m(-sign*1.25)+"px,"+m(.85)+"px) rotate("+m(-sign*.15)+"deg) scale("+(1-.004*strength)+")",offset:.44},
   {transform:"translate("+m(sign*.55)+"px,"+m(-.4)+"px) rotate("+m(sign*.07)+"deg)",offset:.65},
   {transform:"none",offset:1}
  ],{duration,easing:"linear"});
  impact=motion;
  const done=()=>{if(impact===motion){impact=null;card.classList.remove("is-glass-impact");}};
  motion.onfinish=done;motion.oncancel=done;
  state.flash.classList.remove("is-impacting");void state.flash.offsetWidth;state.flash.classList.add("is-impacting");
 }
 const interactive="button,a,input,select,textarea,label,summary,[role=button],[role=link],[role=tab],[contenteditable]:not([contenteditable=false]),[tabindex]:not([tabindex='-1']),.note,.panel-heading,.source-row,.catalog-panel-probe,dialog";
 function updateFractureMasks(state,surfaces){
  const rect=(lens,fill)=>svg("rect",{x:lens.x,y:lens.y,width:lens.w,height:lens.h,rx:lens.radius,fill});
  const full=fill=>svg("rect",{x:0,y:0,width:state.width,height:state.height,fill});
  const ordinary=surfaces.filter(s=>s.depth===0),nested=surfaces.filter(s=>s.depth===1);
  // Mutually exclusive masks: the same animated network is sampled exactly once.
  state.masks[0].replaceChildren(full("white"),...surfaces.map(s=>rect(s,"black")));
  state.masks[1].replaceChildren(full("black"),...ordinary.map(s=>rect(s,"white")),...nested.map(s=>rect(s,"black")));
  state.masks[2].replaceChildren(full("black"),...nested.map(s=>rect(s,"white")));
 }
 function project(state){
  const surfaces=catalogOptics.surfaces;
  updateFractureMasks(state,surfaces);
  for(const item of state.artwork)item.el.setAttribute("d",catalogOpticalPath(item.points,surfaces,item.closed));
  const p=catalogGlassPoint(state.pattern.origin.x,state.pattern.origin.y,surfaces);
  state.layer.style.setProperty("--impact-x",p.x+"px");state.layer.style.setProperty("--impact-y",p.y+"px");
 }
 catalogOptics.subscribe(()=>{for(const state of layers)project(state);});
 function svg(tag,attrs={}){
  const el=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));
  return el;
 }
 function eligible(target){return target instanceof Element&&card.contains(target)&&!target.closest(interactive);}
 function dispose(state){
  if(!layers.has(state))return;
  for(const timer of state.timers)clearTimeout(timer);
  state.layer.remove();layers.delete(state);if(held===state)held=null;
 }
 function later(state,fn,ms){
  const id=setTimeout(()=>{state.timers.delete(id);if(layers.has(state))fn();},ms);
  state.timers.add(id);
 }
 function showStage(state,stage){
  if(state.healing||stage<=state.stage)return;
  state.lastGrowth=performance.now();
   for(const line of state.pattern.paths){
   if(line.stage<=state.stage||line.stage>stage)continue;
   const d=catalogOpticalPath(line.points,catalogOptics.surfaces);
   const path=svg("path",{d,pathLength:1,class:"console-fracture-line "+line.kind});
   state.artwork.push({el:path,points:line.points,closed:false});
   path.style.setProperty("--crack-lag",line.delay.toFixed(0)+"ms");
   path.style.setProperty("--crack-grow",Math.round(115+Math.min(155,line.length*1.65))+"ms");
   path.style.setProperty("--crack-period",line.period.toFixed(0)+"ms");
   path.style.setProperty("--crack-light",line.opacity.toFixed(2));
   path.style.setProperty("--crack-heal-lag",Math.round(Math.min(190,(2-line.stage)*45+(line.kind==="main"?65:0)+line.delay*.16))+"ms");
   state.network.append(path);
  }
  for(const chip of state.pattern.chips){
   if(chip.stage<=state.stage||chip.stage>stage)continue;
   const {x,y,size:s,angle}=chip,c=Math.cos(angle),v=Math.sin(angle);
   const points=[{x,y},{x:x+c*s-v*s*.6,y:y+v*s+c*s*.6},{x:x+c*s*1.7,y:y+v*s*1.7}];
   const shard=svg("path",{d:catalogOpticalPath(points,catalogOptics.surfaces,true),class:"console-fracture-chip"});
   state.artwork.push({el:shard,points,closed:true});
   shard.style.setProperty("--chip-x",chip.dx.toFixed(2)+"px");shard.style.setProperty("--chip-y",chip.dy.toFixed(2)+"px");
   shard.style.setProperty("--chip-lag",chip.delay.toFixed(0)+"ms");
   shard.style.setProperty("--crack-period",Math.round(770+chip.delay*2)+"ms");
   state.network.append(shard);
  }
  state.stage=stage;
  kickGlass(state,consoleImpactProfile(stage));
 }
 function heal(state){
  if(state.healing)return;state.healing=true;
  const duration=560+state.stage*145;
  state.layer.style.setProperty("--heal-duration",duration+"ms");
  // Read every current frame before changing any animation state.
  const parts=[...state.network.children].map(el=>{
   const style=getComputedStyle(el);return {el,offset:style.strokeDashoffset,opacity:style.opacity,transform:style.transform};
  });
  for(const {el,offset,opacity,transform} of parts){
   el.style.setProperty("--heal-from",offset);
   el.style.setProperty("--heal-opacity",opacity);
   el.style.setProperty("--heal-transform",transform==="none"?"translate(0,0)":transform);
  }
  state.layer.classList.add("is-healing");
  later(state,()=>dispose(state),duration+230);
 }
 function release(state,cancelled=false){
  if(held!==state)return;held=null;
  for(const timer of state.timers)clearTimeout(timer);state.timers.clear();
  if(!cancelled)showStage(state,consoleCrackStage(performance.now()-state.started,state.pressure));
  const remaining=cancelled?0:Math.max(0,480-(performance.now()-state.lastGrowth));
  later(state,()=>heal(state),remaining);
 }
 card.addEventListener("pointerdown",e=>{
  if(e.button!==0||!e.isPrimary||held||motionReduced.matches||flowLensReduced.matches||!eligible(e.target))return;
  const rect=card.getBoundingClientRect(),width=card.clientWidth,height=card.clientHeight;
  if(width<32||height<32)return;
  const x=(e.clientX-rect.left)*card.offsetWidth/rect.width-card.clientLeft,y=(e.clientY-rect.top)*card.offsetHeight/rect.height-card.clientTop;
  const pattern=buildConsoleCrackPattern(x,y,width,height);
  if(!pattern.paths.length)return;
  if(layers.size>=3)dispose(layers.values().next().value);
  const layer=document.createElement("span");layer.className="console-fracture-layer";layer.setAttribute("aria-hidden","true");
  layer.style.setProperty("--impact-x",pattern.origin.x+"px");layer.style.setProperty("--impact-y",pattern.origin.y+"px");
  const art=svg("svg",{viewBox:"0 0 "+width+" "+height,preserveAspectRatio:"none",focusable:"false"});
  const defs=svg("defs"),id="console-fracture-light-"+(++serial);
  const gradient=svg("radialGradient",{id,gradientUnits:"userSpaceOnUse",cx:pattern.origin.x,cy:pattern.origin.y,r:Math.max(120,Math.min(300,Math.min(width,height)*.8))});
  for(const [offset,color,opacity] of [[0,"#f1f6ff",.95],[.34,"#c6d9ed",.82],[1,"#91a9c3",.34]])gradient.append(svg("stop",{offset,"stop-color":color,"stop-opacity":opacity}));
  defs.append(gradient);art.append(defs);
  const network=svg("g",{id:id+"-network",stroke:"url(#"+id+")"});defs.append(network);
  const masks=[];
  for(let tier=0;tier<3;tier++){
   const maskId=id+"-mask-"+tier,mask=svg("mask",{id:maskId,maskUnits:"userSpaceOnUse",maskContentUnits:"userSpaceOnUse",x:0,y:0,width,height,"mask-type":"luminance"});
   defs.append(mask);masks.push(mask);
   const use=svg("use",{href:"#"+id+"-network"});
   const view=svg("g",{mask:"url(#"+maskId+")"});
   if(tier){
    const filterId=id+"-blur-"+tier,filter=svg("filter",{id:filterId,filterUnits:"userSpaceOnUse",x:-8,y:-8,width:width+16,height:height+16,"color-interpolation-filters":"sRGB"});
    filter.append(svg("feGaussianBlur",{stdDeviation:catalogGlassBlur[tier-1]}));
    // Preserve the luminous core without adding a second sharp ghost.
    const transfer=svg("feComponentTransfer");transfer.append(svg("feFuncA",{type:"linear",slope:tier===1?1.32:1.55}));filter.append(transfer);defs.append(filter);
    use.setAttribute("filter","url(#"+filterId+")");
   }
   view.append(use);art.append(view);
  }
  const flash=document.createElement("span");flash.className="console-fracture-flash";
  layer.append(flash,art);card.append(layer);
  const state={layer,network,pattern,flash,masks,width,height,artwork:[],timers:new Set(),stage:-1,started:performance.now(),lastGrowth:0,pressure:e.pointerType==="pen"?e.pressure:0,pointerId:e.pointerId,x:e.clientX,y:e.clientY,healing:false};
  layers.add(state);held=state;
  catalogOptics.refresh();project(state);
  showStage(state,consoleCrackStage(0,state.pressure));
  later(state,()=>{if(held===state)showStage(state,1);},250);
  later(state,()=>{if(held===state)showStage(state,2);},720);
 },{passive:true});
 document.addEventListener("pointermove",e=>{
  if(held?.pointerId!==e.pointerId)return;
  if(Math.hypot(e.clientX-held.x,e.clientY-held.y)>13){release(held,true);return;}
  if(e.pointerType==="pen"){held.pressure=Math.max(held.pressure,e.pressure);showStage(held,consoleCrackStage(performance.now()-held.started,held.pressure));}
 },{passive:true});
 document.addEventListener("pointerup",e=>{if(held?.pointerId===e.pointerId)release(held,!eligible(e.target));},{capture:true,passive:true});
 document.addEventListener("pointercancel",e=>{if(held?.pointerId===e.pointerId)release(held,true);},{passive:true});
 window.addEventListener("blur",()=>{if(held)release(held,true);});
 function clear(){for(const state of [...layers])dispose(state);if(impact){impact.cancel();impact=null;}card.classList.remove("is-glass-impact");}
 document.addEventListener("visibilitychange",()=>{if(document.hidden)clear();});
 motionReduced.addEventListener("change",()=>{if(motionReduced.matches)clear();});
 flowLensReduced.addEventListener("change",()=>{if(flowLensReduced.matches)clear();});
 if(typeof ResizeObserver!=="undefined"){
  let width=card.clientWidth,height=card.clientHeight;
  new ResizeObserver(()=>{if(card.clientWidth!==width||card.clientHeight!==height){width=card.clientWidth;height=card.clientHeight;clear();}}).observe(card);
 }
}

initStableCatalogPanel();
initConsoleFractures();
initAmbientMesh();
select(currentHash()||detect());
