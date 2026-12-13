"use strict";
const root="https://lgg.github.io/my-apps-recommendation/";
const configs={
 ios:{label:"iOS",name:"Use your preferred app manager",file:"altstore",managers:[["LiveContainer","https://github.com/LiveContainer/LiveContainer"],["AltStore Classic","https://github.com/altstoreio/AltStore"],["SideStore","https://github.com/SideStore/SideStore"],["Feather","https://github.com/claration/feather"],["AltLoad","https://github.com/mirazbakis/AltLoad"]],description:"Add the same collection to any of these apps to receive updates.",note:"Use AltStore Classic, not AltStore PAL."},
 android:{label:"Android",name:"Use Obtainium",file:"obtainium",managers:[["Obtainium","https://github.com/ImranR98/Obtainium"]],description:"Import the collection into Obtainium to track updates from original publishers.",note:"Obtainium uses a one-time bulk import, not a remote subscription."},
 windows:{label:"Windows",name:"Use Updainium",file:"updainium",managers:[["Updainium","https://github.com/lgg/Updainium"]],description:"Subscribe to the collection in Updainium to discover and update Windows apps.",note:"If the portable app cannot open the link, copy the URL into Catalogs."},
 macos:{label:"macOS",name:"Use Updainium",file:"updainium",managers:[["Updainium","https://github.com/lgg/Updainium"]],description:"Subscribe to the collection in Updainium to discover and update macOS apps.",note:"Use a compatible build with Catalogs support. If the link cannot open, copy the URL into Catalogs."}
};
const $=id=>document.getElementById(id);
const tabs=[...document.querySelectorAll("[data-platform]")];
function detect(){const p=navigator.userAgentData?.platform||navigator.platform||"",u=navigator.userAgent||"";if(/Android/i.test(u+" "+p))return "android";if(/iPad|iPhone|iPod/i.test(u+" "+p)||(/Mac/i.test(p)&&navigator.maxTouchPoints>1))return "ios";if(/Mac/i.test(p+" "+u))return "macos";return "windows";}
function currentHash(){const k=location.hash.slice(1).toLowerCase();return Object.hasOwn(configs,k)?k:null;}
let revision=0,toastTimer;
const glyphs={subscribe:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',preview:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',json:'<path d="M9 4H7a2 2 0 0 0-2 2v3l-2 3 2 3v3a2 2 0 0 0 2 2h2m6-16h2a2 2 0 0 1 2 2v3l2 3-2 3v3a2 2 0 0 1-2 2h-2"/>',external:'<path d="M7 17 17 7M7 7h10v10"/>'};
function glyph(name){const el=document.createElementNS("http://www.w3.org/2000/svg","svg");el.setAttribute("viewBox","0 0 24 24");el.setAttribute("aria-hidden","true");el.innerHTML=glyphs[name];return el;}
function actionContent(el,label){el.append(glyph(/JSON/i.test(label)?"json":label==="Preview"?"preview":"subscribe"),document.createTextNode(label));}
function managerLinks(c){const heading=$("manager"),links=$("manager-links");heading.replaceChildren();links.replaceChildren();if(c.managers.length===1){const [label,href]=c.managers[0];const a=document.createElement("a");a.href=href;a.textContent=label;a.title="Open "+label+" on GitHub";heading.append(document.createTextNode("Use "),a);links.hidden=true;}else{heading.textContent=c.name;links.hidden=false;for(const [label,href] of c.managers){const a=document.createElement("a");a.className="manager-link";a.href=href;a.title="Open "+label+" on GitHub";a.append(document.createTextNode(label),glyph("external"));links.append(flowGlassAction(a));}}}
function action(label,href,kind="secondary",download=false){const a=document.createElement("a");a.className=kind;actionContent(a,label);a.href=href;if(download)a.download="";$("actions").append(flowGlassAction(a));}
function disabledAction(label){const b=document.createElement("button");b.className="primary";actionContent(b,label);b.disabled=true;$("actions").append(flowGlassAction(b));}
function actionsFor(platform,url,data){$("actions").replaceChildren();const encoded=encodeURIComponent(url);
 if(platform==="ios"){action("Add to LiveContainer","livecontainer://source?url="+encoded,"primary");action("Add to AltStore Classic","altstore-classic://source?url="+encoded);action("Add to SideStore","sidestore://source?url="+encoded);action("Add to Feather","feather://source/"+url);action("Add to AltLoad","altload://source?url="+encoded);action("Open JSON",url);}
 else if(platform==="android"){const apps=data?.apps;if(Array.isArray(apps)&&apps.length){const uri="obtainium://apps/"+encodeURIComponent(JSON.stringify(apps));if(uri.length<=7500)action("Import into Obtainium",uri,"primary");else action("Download import file",url,"primary",true);}else disabledAction("Import into Obtainium");action("Download JSON",url,"secondary",true);}
 else{action("Subscribe in Updainium","updainium://action/subscribe-catalog?url="+encoded,"primary");action("Preview","updainium://action/catalog?url="+encoded);action("Open JSON",url);}
}
const cache=new Map();
async function load(file){if(!cache.has(file)){const pending=fetch("sources/"+file+".json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json();}).then(data=>{if(!Array.isArray(data.apps))throw Error("Invalid source");return data;});cache.set(file,pending);pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file);});}return cache.get(file);}
async function select(platform,writeHash=false){const n=++revision,c=configs[platform],url=root+"sources/"+c.file+".json";
 if(writeHash&&location.hash!=="#"+platform)history.replaceState(null,"","#"+platform);
 tabs.forEach(b=>{const selected=b.dataset.platform===platform;b.setAttribute("aria-selected",String(selected));b.tabIndex=selected?0:-1;});
 $("panel").setAttribute("aria-labelledby","tab-"+platform);managerLinks(c);$("qr-link").href=url;$("description").textContent=c.description;$("source").value=url;$("note").textContent=c.note;$("qr-link").hidden=false;$("qr").src="assets/qr-"+c.file+".svg";$("qr").alt="QR code for the "+c.label+" source URL";$("count").textContent="Loading collection…";actionsFor(platform,url,null);
 try{const data=await load(c.file);if(n!==revision)return;const count=c.file==="updainium"?data.apps.filter(a=>Array.isArray(a.variants)&&a.variants.some(v=>(v.platform===platform||v.platform==="any")&&v.provider!=="metadata")).length:data.apps.length;
 $("count").textContent=count?count+" "+(count===1?"app":"apps")+" in this collection":"No apps in this collection yet";if(platform==="android")actionsFor(platform,url,data);
 }catch(e){if(n!==revision)return;$("count").textContent="Collection unavailable · try reloading";if(platform==="android")actionsFor(platform,url,null);}
}
tabs.forEach((b,i)=>{b.addEventListener("click",()=>select(b.dataset.platform,true));b.addEventListener("keydown",e=>{let j;if(e.key==="ArrowRight")j=(i+1)%tabs.length;else if(e.key==="ArrowLeft")j=(i+tabs.length-1)%tabs.length;else if(e.key==="Home")j=0;else if(e.key==="End")j=tabs.length-1;else return;e.preventDefault();tabs[j].focus();select(tabs[j].dataset.platform,true);});});
$("qr").addEventListener("error",()=>{$("qr-link").hidden=true;});
function toast(s){$("toast").textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").textContent="",2400);}
$("copy").addEventListener("click",async()=>{const el=$("source");try{await navigator.clipboard.writeText(el.value);toast("Source URL copied");}catch{el.focus();el.select();try{if(document.execCommand("copy"))toast("Source URL copied");else toast("Select and copy the URL");}catch{toast("Select and copy the URL");}}});
window.addEventListener("hashchange",()=>select(currentHash()||detect()));

// Pointer lighting from lgg.github.io's flowGlassAction; only a translated highlight is updated.
const motionReduced=matchMedia("(prefers-reduced-motion: reduce)");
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
for(const el of document.querySelectorAll(".catalog-hero .follow,.tabs button,.copy"))flowGlassAction(el);
const portrait=document.querySelector(".portrait"),portraitLight=portrait.querySelector(".portrait-reflection");
let portraitFrame=0,portraitBounds=null,portraitPoint=null;
function resetPortrait(){if(portraitFrame)cancelAnimationFrame(portraitFrame);portraitFrame=0;portraitBounds=null;portraitPoint=null;portrait.classList.remove("is-lit");portrait.style.setProperty("--tilt-x","0deg");portrait.style.setProperty("--tilt-y","0deg");}
portrait.addEventListener("pointermove",e=>{
 if(e.pointerType==="touch"||motionReduced.matches)return;
 portraitPoint={x:e.clientX,y:e.clientY};if(portraitFrame)return;
 portraitFrame=requestAnimationFrame(()=>{portraitFrame=0;if(!portraitPoint)return;
  const r=portraitBounds||(portraitBounds=portrait.getBoundingClientRect()),x=Math.max(0,Math.min(1,(portraitPoint.x-r.left)/r.width)),y=Math.max(0,Math.min(1,(portraitPoint.y-r.top)/r.height));
  portrait.style.setProperty("--tilt-x",(y-.5)*-10+"deg");portrait.style.setProperty("--tilt-y",(x-.5)*10+"deg");portraitLight.style.transform="translate3d("+Math.round(x*r.width-65)+"px,"+Math.round(y*r.height-65)+"px,0)";portrait.classList.add("is-lit");
 });
},{passive:true});
portrait.addEventListener("pointerleave",resetPortrait);portrait.addEventListener("pointercancel",resetPortrait);
window.addEventListener("resize",resetPortrait);
motionReduced.addEventListener("change",resetPortrait);

// Same rounded-lens displacement algorithm as the reference, constrained to one small tab.
function flowLensVector(x,y,w,h,r,bevel){
 const ax=x-w/2,ay=y-h/2,qx=Math.abs(ax)-(w/2-r),qy=Math.abs(ay)-(h/2-r);
 const ox=Math.max(qx,0),oy=Math.max(qy,0),length=Math.hypot(ox,oy);
 const distance=r-length-Math.min(Math.max(qx,qy),0);
 if(distance<0||distance>=bevel)return [0,0];
 let nx=0,ny=0;
 if(length>0){nx=ox/length*Math.sign(ax);ny=oy/length*Math.sign(ay)}
 else if(qx>=qy)nx=Math.sign(ax);else ny=Math.sign(ay);
 const t=distance/bevel,amount=16*Math.sin(Math.PI*t)*Math.pow(1-t,.55);
 return [-nx*amount,-ny*amount];
}
const flowLensSupported=/(?:Chrome|Chromium|Edg)\//.test(navigator.userAgent)&&!/(?:Firefox|FxiOS|CriOS|EdgiOS)\//.test(navigator.userAgent)&&CSS.supports("backdrop-filter",'url("#flow-lens-probe")');
const flowLensNs="http://www.w3.org/2000/svg";
const flowLensCache=new Map(),flowLensCacheLimit=12;
let flowLensSerial=0;
const flowLensReduced=matchMedia("(prefers-reduced-transparency: reduce)");
function flowLensPixels(data,pw,ph,w,h,r,bevel){
 const pixels=new Uint32Array(data.buffer,data.byteOffset,pw*ph);
 const little=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
 const pack=(dx,dy)=>{
  const red=Math.round(255*(.5+dx/40)),green=Math.round(255*(.5+dy/40));
  return little?(0xff000000|(128<<16)|(green<<8)|red):((red<<24)|(green<<16)|(128<<8)|255);
 };
 const margin=Math.max(r,bevel),edge=Math.min(pw,Math.ceil(margin*pw/w));
 const sample=(ix,y)=>{const [dx,dy]=flowLensVector((ix+.5)*w/pw,y,w,h,r,bevel);return pack(dx,dy)};
 const middle=new Uint32Array(pw);middle.fill(pack(0,0));
 for(let ix=0;ix<edge;ix++)middle[ix]=sample(ix,h/2);
 for(let ix=Math.max(edge,pw-edge);ix<pw;ix++)middle[ix]=sample(ix,h/2);
 for(let iy=0;iy<ph;iy++){
  const y=(iy+.5)*h/ph,offset=iy*pw;
  if(y>=margin&&y<=h-margin){pixels.set(middle,offset);continue}
  const [dx,dy]=flowLensVector(w/2,y,w,h,r,bevel);
  pixels.fill(pack(dx,dy),offset,offset+pw);
  for(let ix=0;ix<edge;ix++)pixels[offset+ix]=sample(ix,y);
  for(let ix=Math.max(edge,pw-edge);ix<pw;ix++)pixels[offset+ix]=sample(ix,y);
 }
}
function flowLensFilter(key,w,h,r,bevel){
 const hit=flowLensCache.get(key);
 if(hit){flowLensCache.delete(key);flowLensCache.set(key,hit);return hit}
 const canvas=document.createElement("canvas");
 canvas.width=Math.max(2,Math.ceil(w/2));canvas.height=Math.max(2,Math.ceil(h/2));
 const ctx=canvas.getContext("2d");if(!ctx)return null;
 const data=ctx.createImageData(canvas.width,canvas.height);
 flowLensPixels(data.data,canvas.width,canvas.height,w,h,r,bevel);
 ctx.putImageData(data,0,0);const url=canvas.toDataURL("image/png");
 const id="flow-panel-lens-"+(++flowLensSerial),filter=document.createElementNS(flowLensNs,"filter");
 for(const [k,v] of Object.entries({id,filterUnits:"userSpaceOnUse",primitiveUnits:"userSpaceOnUse",x:0,y:0,width:w,height:h,"color-interpolation-filters":"sRGB"}))filter.setAttribute(k,v);
 const map=document.createElementNS(flowLensNs,"feImage");for(const [k,v] of Object.entries({href:url,x:0,y:0,width:w,height:h,preserveAspectRatio:"none",result:"bevel"}))map.setAttribute(k,v);
 const bend=document.createElementNS(flowLensNs,"feDisplacementMap");for(const [k,v] of Object.entries({in:"SourceGraphic",in2:"bevel",scale:40,xChannelSelector:"R",yChannelSelector:"G"}))bend.setAttribute(k,v);
 filter.append(map,bend);$("flow-optics-defs").append(filter);
 const entry={id,filter};flowLensCache.set(key,entry);return entry;
}


function initCatalogOptics(){
 const desktop=matchMedia("(min-width:701px)"),bar=document.querySelector(".tabs");
 if(!flowLensSupported||typeof ResizeObserver==="undefined")return;
 let timer=0,frame=0,previous=null;
 function refresh(){clearTimeout(timer);cancelAnimationFrame(frame);timer=setTimeout(()=>{frame=requestAnimationFrame(()=>{
  const tab=bar.querySelector('[aria-selected="true"]');
  if(previous&&previous!==tab){previous.style.removeProperty("--flow-lens");previous.classList.remove("flow-refractive");}
  previous=tab;if(!tab)return;
  if(!desktop.matches||flowLensReduced.matches||motionReduced.matches||document.hidden){tab.style.removeProperty("--flow-lens");tab.classList.remove("flow-refractive");return;}
  const w=Math.round(tab.clientWidth),h=Math.round(tab.clientHeight);
  if(w<2||h<2||w>300||h>70)return;
  const radius=Math.min(parseFloat(getComputedStyle(tab).borderTopLeftRadius)||20,w/2,h/2),bevel=Math.min(12,w/3,h/3),key=[w,h,radius,bevel].join(":");
  const entry=flowLensFilter(key,w,h,radius,bevel);if(!entry)return;
  tab.style.setProperty("--flow-lens",'url("#'+entry.id+'")');tab.classList.add("flow-refractive");
  for(const [k,v] of flowLensCache){if(flowLensCache.size<=flowLensCacheLimit)break;if(k!==key){v.filter.remove();flowLensCache.delete(k);}}
 });},70);}
 new ResizeObserver(refresh).observe(bar);
 new MutationObserver(refresh).observe(bar,{subtree:true,attributes:true,attributeFilter:["aria-selected"]});
 desktop.addEventListener("change",refresh);flowLensReduced.addEventListener("change",refresh);motionReduced.addEventListener("change",refresh);document.addEventListener("visibilitychange",refresh);refresh();
}
initCatalogOptics();
function syncAmbient(){document.documentElement.classList.toggle("ambient-paused",document.hidden||motionReduced.matches);}
document.addEventListener("visibilitychange",syncAmbient);motionReduced.addEventListener("change",syncAmbient);syncAmbient();
select(currentHash()||detect());
