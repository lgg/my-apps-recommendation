"use strict";
const root="https://lgg.github.io/my-apps-recommendation/";
const configs={
 ios:{label:"iOS",name:"iOS app sources",file:"altstore",description:"One source for LiveContainer, AltStore Classic, SideStore, Feather and AltLoad. Add it once and refresh in your app.",note:"For AltStore Classic, not AltStore PAL. An empty source has no apps to install."},
 android:{label:"Android",name:"Obtainium",file:"obtainium",description:"Import the curated apps into Obtainium and track updates from their original publishers.",note:"This is a one-time bulk import, not a remote subscription."},
 windows:{label:"Windows",name:"Updainium",file:"updainium",description:"Subscribe to the desktop catalog and review Windows-compatible applications.",note:"If the portable app has no registered URI handler, paste the URL in Catalogs."},
 macos:{label:"macOS",name:"Updainium",file:"updainium",description:"Subscribe to the desktop catalog and review macOS-compatible applications.",note:"Use a compatible Updainium build with Catalogs support; paste the URL if the URI handler is unavailable."}
};
const $=id=>document.getElementById(id);
const tabs=[...document.querySelectorAll("[data-platform]")];
function detect(){const p=navigator.userAgentData?.platform||navigator.platform||"",u=navigator.userAgent||"";if(/Android/i.test(u+" "+p))return "android";if(/iPad|iPhone|iPod/i.test(u+" "+p)||(/Mac/i.test(p)&&navigator.maxTouchPoints>1))return "ios";if(/Mac/i.test(p+" "+u))return "macos";return "windows";}
function currentHash(){const k=location.hash.slice(1).toLowerCase();return Object.hasOwn(configs,k)?k:null;}
let revision=0,toastTimer;
function action(label,href,kind="secondary",download=false){const a=document.createElement("a");a.className=kind;a.textContent=label;a.href=href;if(download)a.download="";$("actions").append(a);}
function disabledAction(label){const b=document.createElement("button");b.className="primary";b.textContent=label;b.disabled=true;$("actions").append(b);}
function actionsFor(platform,url,data){$("actions").replaceChildren();const encoded=encodeURIComponent(url);
 if(platform==="ios"){action("Add to LiveContainer","livecontainer://source?url="+encoded,"primary");action("Add to AltStore Classic","altstore-classic://source?url="+encoded);action("Add to SideStore","sidestore://source?url="+encoded);action("Add to Feather","feather://source/"+url);action("Add to AltLoad","altload://source?url="+encoded);action("JSON",url);}
 else if(platform==="android"){const apps=data?.apps;if(Array.isArray(apps)&&apps.length){const uri="obtainium://apps/"+encodeURIComponent(JSON.stringify(apps));if(uri.length<=7500)action("Import into Obtainium",uri,"primary");else action("Download import file",url,"primary",true);}else disabledAction("Import into Obtainium");action("Download JSON",url,"secondary",true);}
 else{action("Subscribe in Updainium","updainium://action/subscribe-catalog?url="+encoded,"primary");action("Preview","updainium://action/catalog?url="+encoded);action("JSON",url);}
}
const cache=new Map();
async function load(file){if(!cache.has(file)){const pending=fetch("sources/"+file+".json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json();}).then(data=>{if(!Array.isArray(data.apps))throw Error("Invalid source");return data;});cache.set(file,pending);pending.catch(()=>{if(cache.get(file)===pending)cache.delete(file);});}return cache.get(file);}
async function select(platform,writeHash=false){const n=++revision,c=configs[platform],url=root+"sources/"+c.file+".json";
 if(writeHash&&location.hash!=="#"+platform)history.replaceState(null,"","#"+platform);
 tabs.forEach(b=>{const selected=b.dataset.platform===platform;b.setAttribute("aria-selected",String(selected));b.tabIndex=selected?0:-1;});
 $("panel").setAttribute("aria-labelledby","tab-"+platform);$("platform-label").textContent=c.label+" · "+(platform==="android"?"APP IMPORT":"APP SOURCE");$("manager").textContent=c.name;$("description").textContent=c.description;$("source").value=url;$("note").textContent=c.note;$("qr").hidden=false;$("qr").src="assets/qr-"+c.file+".svg";$("qr").alt="QR code for the "+c.label+" source URL";$("count").textContent="Loading source…";actionsFor(platform,url,null);
 try{const data=await load(c.file);if(n!==revision)return;const count=c.file==="updainium"?data.apps.filter(a=>Array.isArray(a.variants)&&a.variants.some(v=>(v.platform===platform||v.platform==="any")&&v.provider!=="metadata")).length:data.apps.length;
 $("count").textContent=count?count+" "+(count===1?"app":"apps")+" in this collection":"No apps yet · collection scaffold";actionsFor(platform,url,data);
 }catch(e){if(n!==revision)return;$("count").textContent="Source unavailable · try reloading";actionsFor(platform,url,null);}
}
tabs.forEach((b,i)=>{b.addEventListener("click",()=>select(b.dataset.platform,true));b.addEventListener("keydown",e=>{let j;if(e.key==="ArrowRight")j=(i+1)%tabs.length;else if(e.key==="ArrowLeft")j=(i+tabs.length-1)%tabs.length;else if(e.key==="Home")j=0;else if(e.key==="End")j=tabs.length-1;else return;e.preventDefault();tabs[j].focus();select(tabs[j].dataset.platform,true);});});
$("qr").addEventListener("error",()=>{$("qr").hidden=true;});
function toast(s){$("toast").textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").textContent="",2400);}
$("copy").addEventListener("click",async()=>{const el=$("source");try{await navigator.clipboard.writeText(el.value);toast("Source URL copied");}catch{el.focus();el.select();try{if(document.execCommand("copy"))toast("Source URL copied");else toast("Select and copy the URL");}catch{toast("Select and copy the URL");}}});
window.addEventListener("hashchange",()=>select(currentHash()||detect()));
select(currentHash()||detect());
