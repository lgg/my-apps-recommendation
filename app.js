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

// Sparse, randomized edge-to-edge network signals; no static central glow or repeated SVG shapes.
function initAmbientMesh(){
 const canvas=$("ambient-mesh"),ctx=canvas.getContext("2d");if(!ctx)return;
 const colors=["139,168,200","161,155,196","115,177,177","191,196,211"];
 let w=0,h=0,frame=0,last=0,clock=0,next=0,routes=[];
 const rnd=(min,max)=>min+Math.random()*(max-min);
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
 function edge(side){
  if(side===0)return {x:-24,y:rnd(h*.08,h*.92)};
  if(side===1)return {x:w+24,y:rnd(h*.08,h*.92)};
  if(side===2)return {x:rnd(w*.08,w*.92),y:-24};
  return {x:rnd(w*.08,w*.92),y:h+24};
 }
 function route(){
  const side=Math.floor(Math.random()*4),endSide=pick([0,1,2,3].filter(n=>n!==side));
  const start=edge(side),end=edge(endSide),points=[start];
  const count=Math.floor(rnd(4,7)),step=36;
  for(let i=1;i<count;i++){
   const t=i/count,prev=points[points.length-1],target={x:clamp(Math.round((start.x+(end.x-start.x)*t+rnd(-w*.1,w*.1))/step)*step,16,w-16),y:clamp(Math.round((start.y+(end.y-start.y)*t+rnd(-h*.1,h*.1))/step)*step,16,h-16)};
   // Orthogonal network routes with occasional diagonal connectors.
   if(Math.random()<.7){const horizontal=Math.abs(target.x-prev.x)>Math.abs(target.y-prev.y);const corner=horizontal?{x:target.x,y:prev.y}:{x:prev.x,y:target.y};if(Math.hypot(corner.x-prev.x,corner.y-prev.y)>5)points.push(corner);}
   if(Math.hypot(target.x-points[points.length-1].x,target.y-points[points.length-1].y)>5)points.push(target);
  }
  const prev=points[points.length-1];points.push(endSide<2?{x:prev.x,y:end.y}:{x:end.x,y:prev.y},end);
  const segments=[];let total=0;
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],len=Math.hypot(b.x-a.x,b.y-a.y);if(len<1)continue;segments.push({a,b,len,from:total});total+=len;}
  const branches=[];
  for(const s of segments.slice(1,-1)){if(Math.random()>.43||branches.length>=5)continue;const a=s.b;if(a.x<16||a.x>w-16||a.y<16||a.y>h-16)continue;
   const horizontal=Math.abs(s.b.x-s.a.x)>=Math.abs(s.b.y-s.a.y),sign=Math.random()<.5?-1:1,span=rnd(28,92),b={x:clamp(a.x+(horizontal?0:span*sign),8,w-8),y:clamp(a.y+(horizontal?span*sign:0),8,h-8)},c={x:clamp(b.x+(horizontal?rnd(20,65)*sign:0),8,w-8),y:clamp(b.y+(horizontal?0:rnd(20,65)*sign),8,h-8)};
   branches.push({a,b,c,at:s.from+s.len});
  }
  return {segments,branches,total,speed:rnd(85,145),head:0,color:pick(colors),trail:rnd(170,300)};
 }
 function dot(x,y,r,c,a){ctx.fillStyle="rgba("+c+","+a+")";ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
 function line(a,b,c,alpha,width=1){ctx.strokeStyle="rgba("+c+","+alpha+")";ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
 function pos(s,d){const t=clamp((d-s.from)/s.len,0,1);return {x:s.a.x+(s.b.x-s.a.x)*t,y:s.a.y+(s.b.y-s.a.y)*t};}
 function draw(){
  ctx.clearRect(0,0,w,h);ctx.lineCap="round";ctx.lineJoin="round";
  for(const r of routes){
   const head=r.head,tail=head-r.trail;
   for(const s of r.segments){
    const from=Math.max(s.from,tail),to=Math.min(s.from+s.len,head);if(to<=from)continue;
    const a=pos(s,from),b=pos(s,to),opacity=clamp((to-tail)/r.trail,0,1);
    line(a,b,r.color,.10+opacity*.16,3);line(a,b,r.color,.16+opacity*.39,.85);
    if(head>=s.from&&head<s.from+s.len){dot(b.x,b.y,4,r.color,.12);dot(b.x,b.y,1.9,r.color,.88);}
    if(to===s.from+s.len)dot(b.x,b.y,1.4,r.color,opacity*.55);
   }
   for(const branch of r.branches){const age=head-branch.at;if(age<0||age>r.trail)continue;const fade=(1-age/r.trail)*Math.min(1,age/22);
    line(branch.a,branch.b,r.color,.22*fade);line(branch.b,branch.c,r.color,.16*fade);dot(branch.a.x,branch.a.y,1.8,r.color,.6*fade);dot(branch.c.x,branch.c.y,1.3,r.color,.45*fade);
   }
  }
 }
 function resize(){w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,1.25,Math.sqrt(1500000/(w*h)));canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);routes=[];next=0;if(w>32&&h>32){const first=route();first.head=first.total*.28;routes.push(first);}draw();}
 const active=()=>!document.hidden&&!motionReduced.matches&&!flowLensReduced.matches;
 function tick(now){frame=0;if(!active())return;if(!last)last=now;const elapsed=now-last;if(elapsed>=1000/30-1){last=now;const dt=Math.min(elapsed/1000,.07);clock+=dt;
   if(clock>=next&&routes.length<(w<700?2:3)&&w>32&&h>32){routes.push(route());next=clock+rnd(2.6,5.4);}
   for(const r of routes)r.head+=r.speed*dt;routes=routes.filter(r=>r.head<r.total+r.trail);draw();
  }frame=requestAnimationFrame(tick);}
 function sync(){cancelAnimationFrame(frame);frame=0;last=0;if(active()){resize();frame=requestAnimationFrame(tick);}else ctx.clearRect(0,0,w,h);}
 window.addEventListener("resize",()=>{if(active())resize();},{passive:true});
 document.addEventListener("visibilitychange",sync);motionReduced.addEventListener("change",sync);flowLensReduced.addEventListener("change",sync);sync();
}
initAmbientMesh();
select(currentHash()||detect());
