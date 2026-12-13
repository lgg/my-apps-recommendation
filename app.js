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


function meshRouteGeometry(w,h,random=Math.random){
 const step=Math.max(26,Math.min(48,Math.round(Math.min(w,h)/19)));
 const cols=Math.max(3,Math.floor(w/step)),rows=Math.max(3,Math.floor(h/step));
 const sx=w/cols,sy=h/rows;
 const rnd=(a,b)=>a+random()*(b-a),int=(a,b)=>Math.floor(rnd(a,b+1));
 const side=int(0,3),endSide=(side+int(1,3))%4;
 function gate(s){return s===0?[0,int(1,rows-1)]:s===1?[cols,int(1,rows-1)]:s===2?[int(1,cols-1),0]:[int(1,cols-1),rows];}
 const start=gate(side),end=gate(endSide);
 const point=([x,y])=>({x:x*sx,y:y*sy});
 const outside=(p,s)=>({x:p.x+(s===0?-32:s===1?32:0),y:p.y+(s===2?-32:s===3?32:0)});
 const cells=[start],seen=new Set([start.join(":")]);
 let current=start,previousAxis=-1,run=0;
 // Walk on a shared lattice. A weighted step prefers progress, but forces turns and avoids revisits.
 for(let k=0;k<cols+rows+18;k++){
  if(current[0]===end[0]&&current[1]===end[1])break;
  const before=Math.abs(current[0]-end[0])+Math.abs(current[1]-end[1]);
  const options=[];
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const cell=[current[0]+dx,current[1]+dy],axis=dx?0:1;
   if(cell[0]<0||cell[0]>cols||cell[1]<0||cell[1]>rows||seen.has(cell.join(":")))continue;
   const after=Math.abs(cell[0]-end[0])+Math.abs(cell[1]-end[1]);
   const boundary=cell[0]===0||cell[0]===cols||cell[1]===0||cell[1]===rows;
   if(boundary&&after!==0)continue;
   const weight=(after<before?5:1.35)*(axis===previousAxis?(run>=2?.10:.70):2.5);
   options.push({cell,axis,weight});
  }
  if(!options.length)break;
  let roll=random()*options.reduce((n,o)=>n+o.weight,0),chosen=options[options.length-1];
  for(const o of options){roll-=o.weight;if(roll<=0){chosen=o;break;}}
  run=chosen.axis===previousAxis?run+1:1;previousAxis=chosen.axis;
  current=chosen.cell;cells.push(current);seen.add(current.join(":"));
 }
 // Finish via lattice cells rather than a single diagonal jump.
 let axis=previousAxis===0?1:0;
 while(current[0]!==end[0]||current[1]!==end[1]){
  if(current[axis]===end[axis])axis=1-axis;
  const next=current.slice();next[axis]+=Math.sign(end[axis]-current[axis]);current=next;cells.push(current);axis=1-axis;
 }
 const points=[outside(point(start),side),...cells.map(point),outside(point(end),endSide)];
 const segments=[];let total=0;
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<.1)continue;segments.push({a,b,len,from:total});total+=len;}
 const branches=[];
 for(let i=2;i<cells.length-2&&branches.length<8;i++){
  if(random()>.42)continue;
  const a=cells[i],p=cells[i-1],axis=a[0]!==p[0]?1:0,sign=random()<.5?-1:1;
  const fork=[a.slice()];let b=a.slice();
  for(let k=0;k<int(2,4);k++){
   const next=b.slice(),direction=k===0?axis:random()<.65?1-axis:axis;
   next[direction]+=k===0?sign:random()<.5?-1:1;
   if(next[0]<=0||next[0]>=cols||next[1]<=0||next[1]>=rows||fork.some(v=>v[0]===next[0]&&v[1]===next[1]))break;
   fork.push(next);b=next;
  }
  if(fork.length<2)continue;
  const at=segments[i].from+segments[i].len;
  branches.push({points:fork.map(point),at});
 }
 return {segments,branches,total};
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
 const colors=["139,168,200","161,155,196","115,177,177","191,196,211"];
 let w=0,h=0,frame=0,last=0,clock=0,next=0,routes=[],sparks=[],lens=null,geometryDirty=true;
 const mouse={x:0,y:0,tx:0,ty:0,active:false,strength:0,kick:0};
 const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function route(){return {...meshRouteGeometry(w,h),speed:rnd(85,145),head:0,color:pick(colors),trail:rnd(280,430)};}
 function dot(x,y,r,c,a){ctx.fillStyle="rgba("+c+","+a+")";ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
 function pos(s,d){const t=clamp((d-s.from)/s.len,0,1);return {x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t};}
 function repel(x,y){
  if(mouse.strength<.005)return {x,y};
  const dx=x-mouse.x,dy=y-mouse.y,d=Math.hypot(dx,dy),radius=142;
  if(d>=radius||d<.01)return {x,y};
  const force=(1-d/radius)**2*(45+mouse.kick*24)*mouse.strength;
  return {x:x+dx/d*force,y:y+dy/d*force};
 }
 function mapPoint(x,y,glass){
  const p=repel(x,y);
  return glass?meshRefractPoint(p.x,p.y,lens):p;
 }
 // Subdivide every segment so lens edges and cursor displacement curve the actual lines.
 function stroke(a,b,color,alpha,width,glass){
  const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/7));
  ctx.beginPath();
  for(let i=0;i<=n;i++){const t=i/n,p=mapPoint(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,glass);if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);}
  ctx.strokeStyle="rgba("+color+","+alpha+")";ctx.lineWidth=width;ctx.stroke();
 }
 function drawScene(glass){
  const gain=glass?1.18:1;
  function node(p,r,c,a){const q=mapPoint(p.x,p.y,glass);dot(q.x,q.y,r,c,Math.min(1,a*gain));}
  function line(a,b,c,alpha,width=1){stroke(a,b,c,Math.min(1,alpha*gain),width,glass);}
  for(const r of routes){
   const head=r.head,tail=head-r.trail;
   for(const s of r.segments){
    const from=Math.max(s.from,tail),to=Math.min(s.from+s.len,head);if(to<=from)continue;
    const a=pos(s,from),b=pos(s,to),opacity=clamp((to-tail)/r.trail,0,1);
    line(a,b,r.color,.07+opacity*.14,3);line(a,b,r.color,.10+opacity*.52,.9);
    if(head>=s.from&&head<s.from+s.len){node(b,4,r.color,.14);node(b,1.9,r.color,.9);}
    if(to===s.from+s.len)node(b,1.4,r.color,opacity*.55);
   }
   for(const branch of r.branches){
    const age=head-branch.at;if(age<0||age>r.trail)continue;
    const fade=(1-age/r.trail)*Math.min(1,age/22);
    let remaining=age*1.25;
    for(let i=1;i<branch.points.length&&remaining>0;i++){
     const a=branch.points[i-1],b=branch.points[i],len=Math.hypot(b.x-a.x,b.y-a.y),t=Math.min(1,remaining/len),p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
     line(a,p,r.color,.34*fade,.85);node(p,1.3,r.color,.55*fade);remaining-=len;
    }
   }
  }
  for(const s of sparks){
   const a={x:s.x-s.vx*.12,y:s.y-s.vy*.12},b={x:s.x,y:s.y},alpha=clamp(s.life/s.max,0,1)*.52;
   line(a,b,s.color,alpha,1);node(b,1.6,s.color,alpha);
  }
 }
 function updateLens(){
  geometryDirty=false;const r=card.getBoundingClientRect();
  lens=r.width>0&&r.height>0?{x:r.left,y:r.top,w:r.width,h:r.height,radius:Math.min(parseFloat(getComputedStyle(card).borderTopLeftRadius)||35,r.width/2,r.height/2),bevel:Math.min(40,r.width/4,r.height/4)}:null;
 }
 function roundedPath(r){
  const {x,y,w,h,radius:q}=r;
  ctx.beginPath();ctx.moveTo(x+q,y);ctx.lineTo(x+w-q,y);ctx.quadraticCurveTo(x+w,y,x+w,y+q);ctx.lineTo(x+w,y+h-q);ctx.quadraticCurveTo(x+w,y+h,x+w-q,y+h);ctx.lineTo(x+q,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-q);ctx.lineTo(x,y+q);ctx.quadraticCurveTo(x,y,x+q,y);ctx.closePath();
 }
 function draw(){
  if(geometryDirty)updateLens();
  ctx.clearRect(0,0,w,h);ctx.lineCap="round";ctx.lineJoin="round";
  drawScene(false);
  if(!lens||lens.x>=w||lens.y>=h||lens.x+lens.w<=0||lens.y+lens.h<=0)return;
  // Replace (not overlay) the original backdrop inside the card with the bent scene.
  // Only the procedural background is rendered twice; no DOM/backdrop filter or pixel readback.
  ctx.save();roundedPath(lens);ctx.clip();ctx.clearRect(lens.x-1,lens.y-1,lens.w+2,lens.h+2);drawScene(true);ctx.restore();
 }
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,1.25,Math.sqrt(1500000/(w*h)));
  canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  routes=[];sparks=[];next=clock;geometryDirty=true;
  if(w>32&&h>32){const first=route();first.head=first.total*.28;routes.push(first);}
  draw();
 }
 const active=()=>!document.hidden&&!motionReduced.matches&&!flowLensReduced.matches;
 function tick(now){
  frame=0;if(!active())return;if(!last)last=now;
  const elapsed=now-last;if(elapsed>=1000/30-1){
   last=now;const dt=Math.min(elapsed/1000,.07);clock+=dt;
   const smooth=1-Math.exp(-dt*13);mouse.x+=(mouse.tx-mouse.x)*smooth;mouse.y+=(mouse.ty-mouse.y)*smooth;mouse.strength+=((mouse.active?1:0)-mouse.strength)*smooth;mouse.kick*=Math.exp(-dt*3);
   if(clock>=next&&routes.length<(w<700?2:3)&&w>32&&h>32){routes.push(route());next=clock+rnd(2.6,5.4);}
   for(const r of routes)r.head+=r.speed*dt;routes=routes.filter(r=>r.head<r.total+r.trail);
   for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt;}
   sparks=sparks.filter(s=>s.life>0&&s.x>-30&&s.x<w+30&&s.y>-30&&s.y<h+30);
   draw();
  }
  frame=requestAnimationFrame(tick);
 }
 let lastPointer=0,lastBurst=0;
 window.addEventListener("pointermove",e=>{
  if(e.pointerType==="touch"||!active())return;
  const now=performance.now(),distance=Math.hypot(e.clientX-mouse.tx,e.clientY-mouse.ty),dt=Math.max(8,now-lastPointer);
  if(!mouse.active){mouse.x=e.clientX;mouse.y=e.clientY;}
  const speed=distance/dt;mouse.active=true;mouse.tx=e.clientX;mouse.ty=e.clientY;lastPointer=now;mouse.kick=Math.max(mouse.kick,Math.min(1,speed*.65));
  // Scatter a few transient particles only when the cursor approaches an active signal.
  if(speed>.5&&now-lastBurst>240&&sparks.length<12){
   let nearby=null;
   for(const r of routes){for(const s of r.segments){if(r.head<s.from||r.head-r.trail>s.from+s.len)continue;const p=pos(s,clamp(r.head,s.from,s.from+s.len));if(Math.hypot(p.x-mouse.tx,p.y-mouse.ty)<85){nearby={p,color:r.color};break;}}if(nearby)break;}
   if(nearby){lastBurst=now;for(let i=0;i<3;i++){const angle=Math.atan2(nearby.p.y-mouse.ty,nearby.p.x-mouse.tx)+rnd(-.8,.8),v=rnd(55,125),life=rnd(.45,.9);sparks.push({x:nearby.p.x,y:nearby.p.y,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v,life,max:life,color:nearby.color});}}
  }
 },{passive:true});
 const leave=()=>{mouse.active=false;};
 document.documentElement.addEventListener("pointerleave",leave);window.addEventListener("blur",leave);window.addEventListener("pointercancel",leave);
 function sync(){cancelAnimationFrame(frame);frame=0;last=0;if(active()){resize();frame=requestAnimationFrame(tick);}else{leave();mouse.strength=0;ctx.clearRect(0,0,w,h);}}
 window.addEventListener("resize",()=>{if(active())resize();},{passive:true});
 window.addEventListener("scroll",()=>{geometryDirty=true;},{passive:true});
 if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{geometryDirty=true;}).observe(card);
 document.addEventListener("visibilitychange",sync);motionReduced.addEventListener("change",sync);flowLensReduced.addEventListener("change",sync);sync();
}
initAmbientMesh();
select(currentHash()||detect());
