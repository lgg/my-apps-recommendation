"use strict";
const base="https://lgg.github.io/my-apps-recommendation/";
const configs={
 windows:{name:"Updainium",platform:"windows",file:"updainium",prefix:"updainium://action/subscribe-catalog?url="},
 macos:{name:"Updainium",platform:"macos",file:"updainium",prefix:"updainium://action/subscribe-catalog?url="},
 livecontainer:{name:"LiveContainer",platform:"ios",file:"altstore",prefix:"livecontainer://source?url="},
 altstore:{name:"AltStore Classic",platform:"ios",file:"altstore",prefix:"altstore-classic://source?url="},
 sidestore:{name:"SideStore",platform:"ios",file:"altstore",prefix:"sidestore://source?url="},
 feather:{name:"Feather",platform:"ios",file:"altstore",prefix:"feather://source/",rawUrl:true},
 altload:{name:"AltLoad",platform:"ios",file:"altstore",prefix:"altload://source?url="},
 obtainium:{name:"Obtainium",platform:"android",file:"obtainium"}
};
const $=id=>document.getElementById(id);
async function start(){
 const id=new URLSearchParams(location.search).get("app");
 if(!Object.hasOwn(configs,id)){$("status").textContent="Choose a platform in the catalog.";return;}
 const c=configs[id],url=base+"sources/"+c.file+".json";
 $("heading").textContent="Open in "+c.name;$("back").href="./#"+c.platform;$("json").href=url;$("json").hidden=false;
 if(new URLSearchParams(location.search).get("copy")==="1"){
   $("heading").textContent="Copy source URL";$("hint").textContent="If automatic copying is blocked, click the copy button or select the URL manually.";
   const field=$("copy-url");field.value=url;$("copy-panel").hidden=false;
   async function copy(){try{await navigator.clipboard.writeText(url);$("status").textContent="Source URL copied.";}catch{field.focus();field.select();$("status").textContent="Copy the selected URL or use the copy button.";}}
   $("copy-source").addEventListener("click",copy);await copy();return;
 }
 let uri;
 if(c.prefix)uri=c.prefix+(c.rawUrl?url:encodeURIComponent(url));
 else{
   try{const response=await fetch(url,{cache:"no-cache"});if(!response.ok)throw Error("Unavailable");const data=await response.json();if(!Array.isArray(data.apps))throw Error("Invalid source");
    if(!data.apps.length){$("status").textContent="No apps yet. The Obtainium collection is being curated.";return;}
    uri="obtainium://apps/"+encodeURIComponent(JSON.stringify(data.apps));
    if(uri.length>7500){$("status").textContent="This collection is too large for a deep link. Download the JSON and import it in Obtainium."; $("json").download="";$("json").textContent="Download JSON";return;}
   }catch{$("status").textContent="Could not read the app source. Open the JSON or try again.";return;}
 }
 const link=$("launch");link.href=uri;link.textContent="Open "+c.name;link.hidden=false;$("status").textContent="Review the source in "+c.name+".";
 // Browser policies may require the explicit click offered above.
 try{location.href=uri;}catch{}
}
start();
