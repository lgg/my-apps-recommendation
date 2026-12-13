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
