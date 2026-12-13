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
