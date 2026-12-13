const test=require("node:test");
const assert=require("node:assert/strict");
const {rowsFor,selectKeys,filtered,decodePick,pickString,androidUri}=require("../collections.js");
test("Android selection uses stable IDs and excludes incompatible alternatives",()=>{
 const data={apps:[{id:"com.termux",name:"Termux"},{id:"dev.other",name:"Other"}],settings:null};
 const rows=rowsFor(data,"android",{alternatives:[{id:"com.termux",name:"Termux Launcher"}]});
 const next=selectKeys(rows,new Set(["com.termux","dev.other"]),rows[2].key,true);
 assert.deepEqual(filtered(data,"android",rows,next).apps.map(a=>a.name),["Other","Termux Launcher"]);
 assert.deepEqual([...decodePick(pickString(rows,next),rows)],[...next]);
 assert.ok(androidUri(filtered(data,"android",rows,next).apps).startsWith("obtainium://apps/"));
});
test("iOS always exposes full source",()=>{
 const d={apps:[{bundleIdentifier:"com.example.app"}]};
 assert.equal(filtered(d,"ios",rowsFor(d,"ios"),new Set()),d);
});
test("desktop filters by platform and prunes app references",()=>{
 const d={apps:[{id:"a",variants:[{platform:"windows",provider:"github"},{platform:"macos",provider:"github"}]},{id:"b",variants:[{platform:"macos",provider:"github"}]}],collections:[{id:"group",apps:["a","b"],groups:[]}]};
 const rows=rowsFor(d,"windows");assert.equal(rows.length,1);
 const result=filtered(d,"windows",rows,new Set(["a"]));assert.deepEqual(result.collections[0].apps,["a"]);assert.equal(result.apps[0].variants.length,1);
});
test("unknown selection IDs are ignored, never select all",()=>{
 assert.equal(decodePick("bad",[{key:"a",app:{id:"a"}}]).size,0);
});

test("every published and unavailable iOS entry has curated card artwork and a concise description",()=>{
 const {iosCardInfo,iosCardSearch}=require("../collections.js");
 const source=require("../sources/altstore.json");
 const pending=require("../sources/availability.json").ios.pending;
 for(const [entries,unavailable] of [[source.apps,false],[pending,true]])for(const app of entries){
   const info=iosCardInfo(app,unavailable);
   assert.notEqual(info.glyph,"apps",app.name);
   assert.match(info.art,/<(?:path|rect|circle) /);
   assert.match(info.color,/^#[0-9a-f]{6}$/i);
   assert.ok(info.description.length>12&&info.description.length<=118,app.name);
   assert.ok(iosCardSearch(app,"Collection",unavailable).includes(info.description.toLowerCase()));
   if(unavailable)assert.ok(info.status,app.name);
 }
});
test("iOS descriptions are separate from version and unavailable status",()=>{
 const {iosCardInfo,iosCardSearch}=require("../collections.js");
 const code=iosCardInfo({bundleIdentifier:"thebaselab.VS-Code",name:"Code App",versions:[{version:"1.2.3"}]});
 assert.match(code.description,/editor.*Git.*terminal/);
 assert.equal(code.status,"v1.2.3");
 const shell=iosCardInfo({name:"iSH",bundleIdentifier:"app.ish.iSH"});
 assert.match(shell.description,/Linux shell/);
 const moon={name:"Moonlight",reason:"No modern publisher IPA"};
 assert.match(iosCardInfo(moon,true).description,/Stream games/);
 assert.match(iosCardSearch(moon,"Not in installable source",true),/publisher ipa/);
 const fallback=iosCardInfo({name:"Future App",subtitle:"A useful new application",version:"v2"});
 assert.equal(fallback.glyph,"apps");assert.equal(fallback.description,"A useful new application");assert.equal(fallback.status,"v2");
});

test("iOS close hover has delayed continuous stress animations and a captured recovery frame",()=>{
 const fs=require("node:fs"),path=require("node:path");
 const css=fs.readFileSync(path.join(__dirname,"../collections.css"),"utf8");
 const js=fs.readFileSync(path.join(__dirname,"../collections.js"),"utf8");
 assert.match(css,/ios-cross-strike 1\.56s ease-in-out both,ios-cross-stress 2\.85s ease-in-out 1\.56s infinite/);
 assert.match(css,/ios-crack-grow 1\.56s linear both,ios-crack-stress[^;]+infinite/);
 assert.match(css,/animation:ios-chip-stress[^;]+infinite/);
 assert.match(css,/transform:var\(--heal-from/);
 assert.match(js,/captureCloseFrame\("heal"\)/);
 assert.match(js,/captureCloseFrame\("burst"\)/);
 assert.match(js,/releaseCloseCracks\(paths\);releaseCloseChips\(chips\)/);
});

test("held close glyph uses visible lateral travel and a stronger pulse without changing crack timing",()=>{
 const fs=require("node:fs"),path=require("node:path");
 const css=fs.readFileSync(path.join(__dirname,"../collections.css"),"utf8");
 const stress=css.match(/@keyframes ios-cross-stress\{[\s\S]*?\n\}/)[0];
 assert.match(stress,/translate\(-2\.2px,-\.65px\) rotate\(-4\.5deg\) scale\(1\.23\)/);
 assert.match(stress,/translate\(2px,-\.35px\) rotate\(4deg\) scale\(1\.19\)/);
 assert.match(stress,/scale\(\.99\)/);
 assert.match(stress,/0%,100%\{transform:translate\(0,0\) rotate\(0\) scale\(1\.06\)\}/);
});

test("glass contact uses the actual pointer or keyboard center and a decaying traveling mesh front",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"../style.css"),"utf8");
 const context=vm.createContext({});
 for(const [name,next] of [["glassContactPoint","document.addEventListener"],["meshContactForce","function initAmbientMesh"]]){
  const start=js.indexOf("function "+name+"("),end=js.indexOf(next,start);
  vm.runInContext(js.slice(start,end),context);
 }
 const r={left:10,top:20,right:110,bottom:60,width:100,height:40};
 const point=context.glassContactPoint({detail:1,clientX:35,clientY:45},r);
 assert.equal(point.x,35);assert.equal(point.y,45);
 const center=context.glassContactPoint({detail:0,clientX:0,clientY:0},r);
 assert.equal(center.x,60);assert.equal(center.y,40);
 const wave={x:0,y:0,age:.2,life:1};
 assert.ok(context.meshContactForce(144,0,wave).x>50);
 assert.equal(context.meshContactForce(144,0,wave).y,0);
 assert.equal(context.meshContactForce(400,0,wave).light,0);
 assert.equal(context.meshContactForce(720,0,{...wave,age:1}).light,0);
 assert.match(js,/contacts.length>4/);
 assert.match(css,/animation:flow-contact-ring/);
});

test("contact tracks vary per activation and have real angular segments",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const start=js.indexOf("function meshContactTracks("),end=js.indexOf("function initAmbientMesh",start);
 const context=vm.createContext({});vm.runInContext(js.slice(start,end),context);
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 const a=context.meshContactTracks(500,350,1200,800,seeded(10)),b=context.meshContactTracks(500,350,1200,800,seeded(99));
 assert.notEqual(JSON.stringify(a),JSON.stringify(b));
 for(const track of [...a,...b]){
  assert.ok(track.segments.length>=3);
  assert.equal(track.segments[0].a.x,500);assert.equal(track.segments[0].a.y,350);
  const [p,q]=track.segments;
  const angle=s=>Math.atan2(s.b.y-s.a.y,s.b.x-s.a.x);
  assert.ok(Math.abs(Math.sin(angle(p)-angle(q)))>.2);
  assert.ok(track.total>0);
 }
});
test("desktop layout reserves the measured tallest platform without changing mobile sizing",()=>{
 const fs=require("node:fs"),path=require("node:path");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"../style.css"),"utf8");
 assert.match(js,/for\(const platform of Object.keys\(configs\)\)/);
 assert.match(js,/max=Math.max\(max,probe.getBoundingClientRect\(\).height\)/);
 assert.match(js,/probe.inert=true/);
 assert.match(js,/consoleEl.style.removeProperty\("--catalog-panel-height"\)/);
 assert.match(css,/@media\(min-width:701px\)\{\s*\.catalog-page \.console>\.panel:not\(\.catalog-panel-probe\)\{min-height:var\(--catalog-panel-height,0px\);align-content:center\}/);
});

test("Android reserves the same desktop note row without exposing its placeholder",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"../style.css"),"utf8");
 const context=vm.createContext({isDesktopCollection:p=>p==="windows"||p==="macos"});
 vm.runInContext(js.slice(js.indexOf("function setPlatformNote("),js.indexOf("async function select(")),context);
 const note=()=>({attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}});
 const win=note(),android=note(),ios=note();
 context.setPlatformNote(win,"windows");context.setPlatformNote(android,"android");context.setPlatformNote(ios,"ios");
 assert.equal(win.textContent,android.textContent);assert.equal(android.hidden,false);
 assert.equal(android.attrs["aria-hidden"],"true");assert.equal(ios.hidden,true);
 assert.match(css,/\.panel\[data-active-platform="android"\]\{\s*grid-template-areas:"manager manager" "qr info" "qr note";align-items:start/);
 assert.match(css,/\.panel\[data-active-platform="android"\] \.note\{visibility:hidden\}/);
});
test("contact trails are faster connected ambient strips, not isolated drawn beams",()=>{
 const fs=require("node:fs"),path=require("node:path");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 assert.match(js,/speed=rnd\(690,835\)/);
 assert.match(js,/trail:rnd\(230,410\),contact:true/);
 assert.match(js,/s.contact\?contactRoom\(\):room\("ambient"\)/);
 assert.match(js,/contact:!!s.contact/);
 assert.match(js,/const limit=w<700\?20:36/);
 assert.ok(!js.includes("for(const ray of wave.rays)"));
});

test("console fractures are varied, bounded, edge-aware and progressively deepen on hold",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const context=vm.createContext({});
 vm.runInContext(js.slice(js.indexOf("function buildConsoleCrackPattern("),js.indexOf("function initConsoleFractures(")),context);
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 const a=context.buildConsoleCrackPattern(400,200,800,400,seeded(10));
 const b=context.buildConsoleCrackPattern(400,200,800,400,seeded(99));
 const edge=context.buildConsoleCrackPattern(3,200,800,400,seeded(10));
 assert.notEqual(JSON.stringify(a),JSON.stringify(b));
 assert.equal(a.nearEdge,false);assert.equal(edge.nearEdge,true);
 assert.ok(a.paths.some(p=>p.stage===0&&p.kind==="main"));
 assert.ok(a.paths.some(p=>p.stage===1));assert.ok(a.paths.some(p=>p.stage===2));
 assert.ok(edge.paths.filter(p=>p.stage===0&&p.kind==="main").some(p=>p.points.at(-1).x>edge.origin.x+15));
 for(const pattern of [a,b,edge])for(const line of pattern.paths){
  assert.ok(line.length>=5);assert.ok(line.points.length>=2);
  assert.ok(line.points.every(p=>p.x>=1&&p.x<=799&&p.y>=1&&p.y<=399));
 }
 assert.equal(context.consoleCrackStage(50),0);assert.equal(context.consoleCrackStage(300),1);assert.equal(context.consoleCrackStage(800),2);
 assert.equal(context.consoleCrackStage(10,.9),2);
});
test("console fracture lifecycle excludes controls and heals from the live animation frame",()=>{
 const fs=require("node:fs"),path=require("node:path");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"../style.css"),"utf8");
 assert.match(js,/!target.closest\(interactive\)/);
 assert.match(js,/button,a,input,select,textarea/);
 assert.match(js,/layers.size>=3/);
 assert.match(js,/pointercancel/);
 assert.match(js,/style.strokeDashoffset,opacity:style.opacity,transform:style.transform/);
 assert.match(js,/state.layer.classList.add\("is-healing"\)/);
 assert.match(css,/stroke-dashoffset:var\(--heal-from,0\)/);
 assert.match(css,/console-crack-retract/);
 assert.match(css,/console-fracture-layer\{display:none!important\}/);
});

test("console impact has varied root counts, restrained tap reach and growing connected hold paths",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const context=vm.createContext({});
 vm.runInContext(js.slice(js.indexOf("function buildConsoleCrackPattern("),js.indexOf("function initConsoleFractures(")),context);
 const counts=new Set();
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 for(let i=1;i<=180;i++){
  const p=context.buildConsoleCrackPattern(400,200,800,400,seeded(i*7919));
  const roots=p.paths.filter(l=>l.kind==="main"&&l.stage===0);
  counts.add(roots.length);assert.ok(roots.length>=3&&roots.length<=10);
  const reach=stage=>Math.max(...p.paths.filter(l=>l.stage<=stage).flatMap(l=>l.points.map(q=>Math.hypot(q.x-p.origin.x,q.y-p.origin.y))));
  assert.ok(reach(0)<=p.limits[0]+.001);
  assert.ok(reach(1)>reach(0));assert.ok(reach(2)>reach(1));
  assert.ok(p.paths.filter(l=>l.stage===1&&l.kind==="main").every(l=>roots.some(r=>r.points.at(-1)===l.points[0])));
  assert.ok(roots.some(l=>l.points.length>=4));
 }
 assert.ok(counts.size>=6);
});
test("console impact moves the panel and synchronizes the moving glass lens",()=>{
 const fs=require("node:fs"),path=require("node:path");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 assert.match(js,/function kickGlass\(state,profile\)/);
 assert.match(js,/const motion=card.animate\(/);
 assert.match(js,/kickGlass\(state,consoleImpactProfile\(stage\)\)/);
 assert.match(js,/if\(dirty\|\|impacting\|\|impactWasActive\)updateLens\(\)/);
});

test("cracks cover both free sides along edges and recoil scales with hold stage",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const context=vm.createContext({});
 vm.runInContext(js.slice(js.indexOf("function buildConsoleCrackPattern("),js.indexOf("function initConsoleFractures(")),context);
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
 for(const [x,y] of [[100,5],[700,5],[100,395],[700,395],[400,200],[400,15],[400,385]]){
  for(let i=1;i<=100;i++){
   const p=context.buildConsoleCrackPattern(x,y,800,400,seeded(i*7919));
   const roots=p.paths.filter(l=>l.kind==="main"&&l.stage===0);
   assert.ok(roots.some(l=>l.points.some(q=>q.x<x-10)), "left "+x+","+y+" seed "+i);
   assert.ok(roots.some(l=>l.points.some(q=>q.x>x+10)), "right "+x+","+y+" seed "+i);
  }
 }
 for(const [x,y] of [[4,100],[796,100],[4,300],[796,300]]){
  for(let i=1;i<=100;i++){
   const p=context.buildConsoleCrackPattern(x,y,800,400,seeded(i*7919));
   const roots=p.paths.filter(l=>l.kind==="main"&&l.stage===0);
   assert.ok(roots.some(l=>l.points.some(q=>q.y<y-10)), "up "+x+","+y+" seed "+i);
   assert.ok(roots.some(l=>l.points.some(q=>q.y>y+10)), "down "+x+","+y+" seed "+i);
  }
 }
 const tap=context.consoleImpactProfile(0),medium=context.consoleImpactProfile(1),strong=context.consoleImpactProfile(2);
 assert.ok(tap.strength<.3&&tap.strength<medium.strength&&medium.strength<strong.strength);
 assert.equal(strong.strength,1);assert.ok(tap.duration<medium.duration&&medium.duration<strong.duration);
});

test("nested glass projection is continuous, rounded, ordered and covers each real glass surface",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const context=vm.createContext({});
 vm.runInContext(js.slice(js.indexOf("function catalogLensDistance("),js.indexOf("const catalogOptics=")),context);
 const rail={x:20,y:20,w:780,h:66,radius:33,bevel:18,strength:9,magnify:.045};
 const tab={x:610,y:26,w:184,h:54,radius:27,bevel:15,strength:13,magnify:.09};
 const p=context.catalogGlassPoint(650,34,[rail]),q=context.catalogGlassPoint(650,34,[rail,tab]);
 assert.notEqual(JSON.stringify(p),JSON.stringify(q));
 assert.notEqual(JSON.stringify(p),JSON.stringify({x:650,y:34}));
 const inactive=context.catalogGlassPoint(250,34,[rail,tab]);
 assert.equal(JSON.stringify(inactive),JSON.stringify(context.catalogGlassPoint(250,34,[rail])));
 const outside=context.catalogGlassPoint(810,10,[rail,tab]);
 assert.equal(outside.x,810);assert.equal(outside.y,10);
 const corner=context.catalogGlassPoint(20.1,20.1,[rail]);assert.equal(corner.x,20.1);assert.equal(corner.y,20.1);
 const crossing=context.catalogOpticalPath([{x:650,y:5},{x:650,y:100}],[rail,tab]);
 assert.ok(crossing.split("L").length>30);assert.ok(crossing!==context.catalogOpticalPath([{x:650,y:5},{x:650,y:100}],[]));
 assert.match(js,/selector:".tabs button\[aria-selected=true\]"/);
 assert.match(js,/selector:".source-row"/);
 assert.match(js,/\.windows-manager,\.ios-manager,\.manager-link,\.actions>\.secondary,\.collection-customize/);
 assert.match(js,/catalogOpticalPath\(line.points,catalogOptics.surfaces\)/);
 assert.match(js,/catalogGlassPoint\(\(p.x-lens.x\)\/sx-insetX/);
 assert.match(js,/catalogOptics.subscribe\(\(\)=>\{for\(const state of layers\)project\(state\);\}\)/);
 assert.ok(!js.includes("flowLensFilter("));
});

test("glass refraction is visibly stronger and blur is spatially layered",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const context=vm.createContext({});
 vm.runInContext(js.slice(js.indexOf("function catalogLensDistance("),js.indexOf("const catalogOptics=")),context);
 const rail={x:20,y:20,w:780,h:66,radius:33,bevel:26,strength:22,magnify:.12};
 const tab={x:610,y:26,w:184,h:54,radius:27,bevel:22,strength:30,magnify:.19};
 const movement=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 let max=0,extra=0;
 for(let y=21;y<85;y++)for(let x=635;x<770;x+=5){
  const p={x,y},a=context.catalogGlassPoint(x,y,[rail]),b=context.catalogGlassPoint(x,y,[rail,tab]);
  max=Math.max(max,movement(p,a));extra=Math.max(extra,movement(a,b));
  assert.ok(Number.isFinite(b.x)&&Number.isFinite(b.y));
 }
 assert.ok(max>=12);assert.ok(extra>=14);
 assert.equal(JSON.stringify(context.catalogGlassPoint(450,20,[rail])),JSON.stringify({x:450,y:20}));
 assert.match(js,/catalogGlassBlur=\[1.05,1.8\]/);
 const css=fs.readFileSync(path.join(__dirname,"../style.css"),"utf8");
 assert.match(js,/const planes=\[0,1\].map/);
 assert.match(js,/catalogGlassClip\(group.map/);
 assert.match(js,/card.insertBefore\(layer,catalogOptics.firstPlane\)/);
 assert.match(css,/backdrop-filter:blur\(var\(--optical-blur\)\)/);
 assert.ok(!js.includes("blurGlassMesh("));
 assert.ok(!js.includes('svg("feGaussianBlur"'));
 const clip=context.catalogGlassClip([rail,tab]);
 assert.equal(clip.split(" Z").length,3);
});

test("optical performance keeps one fracture network and no per-frame canvas copies",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const css=fs.readFileSync(path.join(__dirname,"../style.css"),"utf8");
 const context=vm.createContext({});
 vm.runInContext(js.slice(js.indexOf("function catalogLensDistance("),js.indexOf("const catalogOptics=")),context);
 assert.equal(context.catalogOpticalPath([{x:0,y:0},{x:200,y:0}],[]),"M0.00 0.00 L200.00 0.00");
 assert.ok(!js.includes("blurBuffer"));assert.ok(!js.includes('svg("mask"'));
 assert.ok(!js.includes('svg("use",{href:"#"+id+"-network"})'));
 assert.match(js,/card.insertBefore\(layer,catalogOptics.firstPlane\)/);
 assert.match(css,/\.console-fracture-network\{filter:drop-shadow/);
 assert.ok(!/\.console-fracture-line\{[^}]*filter:drop-shadow/.test(css));
});

test("optical hot path preserves rounded boundaries and culls only fully covered original art",()=>{
 const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
 const js=fs.readFileSync(path.join(__dirname,"../app.js"),"utf8");
 const context=vm.createContext({});
 vm.runInContext(js.slice(js.indexOf("function catalogLensDistance("),js.indexOf("const catalogOptics=")),context);
 for(const radius of [0,5,20,27]){
  const lens={x:20,y:10,w:184,h:54,radius};
  for(let y=8;y<=66;y+=.5)for(let x=18;x<=206;x+=.5){
   const expected=context.catalogLensDistance(x,y,lens).distance>=.15;
   assert.equal(context.catalogLensContains(x,y,lens),expected);
  }
 }
 assert.match(js,/prepareEdges\(\);drawScene\(false\)/);
 assert.match(js,/catalogLensContains\(mx,my,lens,4\)/);
 assert.match(js,/plane.style.width=\(right-left\)/);
});
