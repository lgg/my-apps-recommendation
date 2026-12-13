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
 const edges=[],degree=new Uint8Array(nodes.length),rr=radius*radius;
 // The Boloto Space approach: connect nearby moving vertices, not predetermined routes.
 for(let i=0;i<nodes.length;i++){
  const a=nodes[i],candidates=[];
  for(let j=i+1;j<nodes.length;j++){
   const b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
   if(d2<rr&&d2>9)candidates.push({i,j,d2});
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
 // A convex glass bevel bends the transmitted background. Interior is gently magnified.
 let nx=0,ny=0;
 if(length>0){nx=ox/length*Math.sign(ax);ny=oy/length*Math.sign(ay);}
 else if(qx>=qy)nx=Math.sign(ax);else ny=Math.sign(ay);
 const t=Math.max(0,Math.min(1,distance/r.bevel));
 const bend=distance>=0&&distance<r.bevel?Math.sin(Math.PI*t)*21:0;
 return {x:x+ax*.035-nx*bend,y:y+ay*.035-ny*bend};
}

function initAmbientMesh(){
 const canvas=$("ambient-mesh"),ctx=canvas.getContext("2d");if(!ctx)return;
 const card=document.querySelector(".catalog-page .console");
 const palette=["176,193,215","154,189,190","179,173,207","193,202,214"];
 let w=0,h=0,frame=0,last=0,clock=0,next=0,nodes=[],lens=null,dirty=true;
 let lastSpawn=-Infinity,lastX=0,lastY=0,pointerReady=false;
 const mouse={x:0,y:0,active:false};
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const limit=()=>w<700?48:78, radius=()=>Math.min(190,Math.max(108,Math.min(w,h)*.21));
 function active(){return !document.hidden&&!motionReduced.matches&&!flowLensReduced.matches;}
 function pushNode(n){if(nodes.length>=limit()){const oldest=nodes.findIndex(v=>v.kind==="pointer");if(oldest<0)return;nodes.splice(oldest,1);}nodes.push(n);}
 function edge(side){return side===0?{x:-90,y:rnd(h*.15,h*.85)}:side===1?{x:w+90,y:rnd(h*.15,h*.85)}:side===2?{x:rnd(w*.15,w*.85),y:-90}:{x:rnd(w*.15,w*.85),y:h+90};}
 function autonomous(initial=false){
  const side=Math.floor(rnd(0,4)),endSide=(side+Math.floor(rnd(1,4)))%4,a=edge(side),b=edge(endSide);
  // Guide some clusters across the actual glass instead of hugging the screen perimeter.
  const target=lens&&Math.random()<.78?{x:lens.x+lens.w*rnd(.2,.8),y:lens.y+lens.h*rnd(.2,.8)}:{x:w*rnd(.25,.75),y:h*rnd(.25,.75)};
  const color=pick(palette),duration=rnd(13,20),size=Math.min(radius()*.92,140),count=w<700?12:19;
  const guide={a,b,target,duration,age:initial?duration*.37:0};
  for(let i=0;i<count;i++){
   const angle=rnd(0,Math.PI*2),spread=Math.sqrt(Math.random())*size;
   const node={kind:"ambient",guide,ox:Math.cos(angle)*spread,oy:Math.sin(angle)*spread,phase:rnd(0,Math.PI*2),age:guide.age,life:duration,color,r:rnd(.65,1.65),strength:rnd(.7,1.2),x:a.x,y:a.y};
   pushNode(node);
  }
 }
 function spawnAt(x,y,dx,dy){
  const count=w<700?3:5,color=pick(palette),direction=Math.atan2(dy,dx);
  for(let i=0;i<count;i++){
   const angle=direction+i/count*Math.PI*2+rnd(-.35,.35),spread=rnd(8,40),speed=rnd(20,62);
   pushNode({kind:"pointer",x:x+Math.cos(angle)*spread,y:y+Math.sin(angle)*spread,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,age:0,life:rnd(3.2,5.5),phase:rnd(0,Math.PI*2),color,r:rnd(.6,1.5),strength:rnd(.85,1.2)});
  }
 }
 function advance(dt){
  const guides=new Set();
  for(const n of nodes)if(n.guide)guides.add(n.guide);
  for(const g of guides)g.age+=dt;
  for(const n of nodes){
   n.age+=dt;
   if(n.guide){
    const g=n.guide,t=clamp(g.age/g.duration,0,1),u=1-t;
    // Quadratic guide through the intended middle region; individual vertices undulate independently.
    const control={x:2*g.target.x-(g.a.x+g.b.x)/2,y:2*g.target.y-(g.a.y+g.b.y)/2};
    const cx=u*u*g.a.x+2*u*t*control.x+t*t*g.b.x,cy=u*u*g.a.y+2*u*t*control.y+t*t*g.b.y;
    n.x=cx+n.ox+Math.sin(clock*.7+n.phase)*17;
    n.y=cy+n.oy+Math.cos(clock*.59+n.phase)*20;
   }else{
    if(mouse.active){const dx=n.x-mouse.x,dy=n.y-mouse.y,d=Math.hypot(dx,dy);if(d>1&&d<105){const f=(1-d/105)*30*dt;n.vx+=dx/d*f;n.vy+=dy/d*f;}}
    const drag=Math.exp(-dt*.26);n.vx*=drag;n.vy*=drag;n.x+=n.vx*dt;n.y+=n.vy*dt;
   }
   const t=clamp(n.age/n.life,0,1);
   n.alpha=Math.min(1,t*9)*(1-t)**.8*n.strength;
  }
  nodes=nodes.filter(n=>n.age<n.life);
 }
 function updateLens(){
  dirty=false;const r=card.getBoundingClientRect();
  lens=r.width>0&&r.height>0?{x:r.left,y:r.top,w:r.width,h:r.height,radius:Math.min(parseFloat(getComputedStyle(card).borderTopLeftRadius)||35,r.width/2,r.height/2),bevel:Math.min(40,r.width/4,r.height/4)}:null;
 }
 function point(x,y,glass){return glass?meshRefractPoint(x,y,lens):{x,y};}
 function rgba(c,a){return "rgba("+c+","+Math.min(1,a)+")";}
 function drawScene(edges,glass){
  const boost=glass?1.22:1,R=radius(),rr=R*R;
  for(const e of edges){
   const a=nodes[e.i],b=nodes[e.j],k=(1-Math.sqrt(e.d2/rr))*Math.min(a.alpha||0,b.alpha||0);
   if(k<.014)continue;
   // Same bowed neighbor links as Boloto Space; interpolate before applying the glass lens.
   const mx=(a.x+b.x)/2+Math.sin(clock*.48+a.phase)*12*k,my=(a.y+b.y)/2+Math.cos(clock*.48+b.phase)*12*k;
   ctx.beginPath();
   if(!glass){ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(mx,my,b.x,b.y);}
   else{
    const steps=Math.max(2,Math.ceil(Math.sqrt(e.d2)/8));
    for(let i=0;i<=steps;i++){const t=i/steps,u=1-t,p=point(u*u*a.x+2*u*t*mx+t*t*b.x,u*u*a.y+2*u*t*my+t*t*b.y,true);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
   }
   ctx.strokeStyle=rgba(a.color,k*.34*boost);ctx.lineWidth=.55+k*.58;ctx.stroke();
  }
  for(const n of nodes){
   const alpha=(n.alpha||0)*boost;if(alpha<.014)continue;
   const p=point(n.x,n.y,glass);ctx.beginPath();ctx.arc(p.x,p.y,n.r,0,Math.PI*2);ctx.fillStyle=rgba(n.color,alpha*.53);ctx.fill();
  }
 }
 function roundedPath(r){
  const {x,y,w,h,radius:q}=r;
  ctx.beginPath();ctx.moveTo(x+q,y);ctx.lineTo(x+w-q,y);ctx.quadraticCurveTo(x+w,y,x+w,y+q);ctx.lineTo(x+w,y+h-q);ctx.quadraticCurveTo(x+w,y+h,x+w-q,y+h);ctx.lineTo(x+q,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-q);ctx.lineTo(x,y+q);ctx.quadraticCurveTo(x,y,x+q,y);ctx.closePath();
 }
 function draw(){
  if(dirty)updateLens();
  const edges=meshConnections(nodes,radius(),4);
  ctx.clearRect(0,0,w,h);ctx.lineCap="round";ctx.lineJoin="round";
  drawScene(edges,false);
  if(!lens||lens.x>=w||lens.y>=h||lens.x+lens.w<=0||lens.y+lens.h<=0)return;
  ctx.save();roundedPath(lens);ctx.clip();ctx.clearRect(lens.x-1,lens.y-1,lens.w+2,lens.h+2);drawScene(edges,true);ctx.restore();
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,1.25,Math.sqrt(1500000/(w*h)));
  canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  nodes=[];dirty=true;updateLens();next=clock+rnd(5,8);if(w>32&&h>32){autonomous(true);advance(0);}draw();
 }
 function tick(now){
  frame=0;if(!active())return;if(!last)last=now;
  const elapsed=now-last;if(elapsed>=1000/30-1){
   last=now;const dt=Math.min(elapsed/1000,.07);clock+=dt;
   if(clock>=next&&w>32&&h>32){const guides=new Set(nodes.filter(n=>n.guide).map(n=>n.guide));if(guides.size<(w<700?2:3))autonomous();next=clock+rnd(5,8);}
   advance(dt);draw();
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
 function sync(){cancelAnimationFrame(frame);frame=0;last=0;leave();if(active()){resize();frame=requestAnimationFrame(tick);}else ctx.clearRect(0,0,w,h);}
 window.addEventListener("resize",()=>{if(active())resize();},{passive:true});window.addEventListener("scroll",()=>{dirty=true;},{passive:true});
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{dirty=true;}).observe(card);
 document.addEventListener("visibilitychange",sync);motionReduced.addEventListener("change",sync);flowLensReduced.addEventListener("change",sync);sync();
}
initAmbientMesh();
select(currentHash()||detect());
