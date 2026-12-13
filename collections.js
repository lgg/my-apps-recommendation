"use strict";
(() => {
  const keys={ios:"altstore",android:"obtainium",windows:"updainium",macos:"updainium"};
  const labels={ios:"iOS",android:"Android",windows:"Windows",macos:"macOS"};
  const iosManagers=[["LiveContainer","livecontainer://source?url="],["AltStore Classic","altstore-classic://source?url="],["SideStore","sidestore://source?url="],["Feather","feather://source/"],["AltLoad","altload://source?url="]];
  const variants=(a,p)=>(a.variants||[]).filter(v=>(v.platform===p||v.platform==="any")&&v.provider!=="metadata");
  function rowsFor(data,platform,meta={}){
    const rows=data.apps.filter(a=>platform==="ios"||platform==="android"||variants(a,platform).length)
      .map(app=>({app,key:platform==="ios"?app.bundleIdentifier:app.id,alternative:false}));
    if(platform==="android")for(const app of meta.alternatives||[])rows.push({app,key:"alternative:"+app.id+":"+app.name,alternative:true});
    return rows;
  }
  function selectKeys(rows,current,key,checked){
    const next=new Set(current), row=rows.find(r=>r.key===key);
    if(!row)return next;
    if(checked){
      for(const r of rows)if(r.key!==key&&r.app.id&&r.app.id===row.app.id)next.delete(r.key);
      next.add(key);
    }else next.delete(key);
    return next;
  }
  function filtered(data,platform,rows,selected){
    if(platform==="ios")return data;
    const apps=rows.filter(r=>selected.has(r.key)).map(r=>r.app);
    if(platform==="android")return {apps,settings:null};
    const ids=new Set(apps.map(a=>a.id));
    return {...data,apps:apps.map(a=>({...a,variants:variants(a,platform)})),
      collections:(data.collections||[]).map(c=>({...c,apps:(c.apps||[]).filter(id=>ids.has(id))}))};
  }
  function decodePick(value,rows){
    if(value===null)return null;
    const wanted=new Set(value.split(",").filter(Boolean));
    let out=new Set();
    for(const row of rows)if(wanted.has(row.key))out=selectKeys(rows,out,row.key,true);
    return out;
  }
  const pickString=(rows,selected)=>rows.filter(r=>selected.has(r.key)).map(r=>r.key).join(",");
  const androidUri=apps=>"obtainium://apps/"+encodeURIComponent(JSON.stringify(apps));

  // Presentation metadata is independent of the refreshed, manager-compatible source.
  const iosCardData={
    "com.google.ios.youtube":["video","Enhanced YouTube client with extra playback and interface controls."],
    "com.google.ios.youtubelatest":["video","Modified YouTube client based on the latest supported build."],
    "com.google.ios.youtubeios16":["video","Modified YouTube client for iOS 16 and later."],
    "com.google.ios.youtubeios15":["video","Modified YouTube client for iOS 15 and later."],
    "com.google.ios.youtubemusiclatest":["music","Modified YouTube Music client based on the latest supported build."],
    "com.google.ios.youtubemusicnolastfm":["music","Modified YouTube Music client without Last.fm scrobbling."],
    "io.github.lgg.youtubetranscript.ios":["transcript","Retrieve, read and copy YouTube captions; supports Shortcuts."],
    "com.kdt.livecontainer":["container","Run guest iOS apps inside a container without separate installation."],
    "Lolendor.LBox":["library","Browse app sources and manage IPAs for LiveContainer."],
    "org.ipawatch.app":["watch","Track IPA releases on GitHub and open them in your installer."],
    "com.twindesk.ios":["desk","Connect your phone and computers into a shared workspace."],
    "com.stik.stikdebug":["debug","On-device debugger, pairing-file manager and JIT enabler."],
    "com.xitrix.iTorrent2":["torrent","Native torrent client with magnet links and Files integration."],
    "thewonderofyou.Feather":["feather","Sign and install IPA files directly on your iPhone."],
    "com.utmapp.UTM":["vm","Run virtual machines and other operating systems on iOS."],
    "thebaselab.VS-Code":["editor","VS Code-style editor with Git, terminal and language runtimes."],
    "app.ish.iSH":["terminal","Alpine Linux shell with local command-line tools on iOS."],
    "com.fredrikburmester.streamyfin":["stream","Stream movies and TV from your Jellyfin server."],
    "dev.cobalt.ios":["cobalt","Save permitted online media using a native iOS utility."],
    "com.sidekick.app":["sign","Experimental SideStore-derived app signing and management."],
    "Finamp":["headphones","Music player for your personal Jellyfin library.","App Store / TestFlight · no publisher IPA"],
    "Swiftfin":["film","Native Jellyfin video player for iPhone and iPad.","App Store / TestFlight · old IPA only"],
    "a-Shell":["shell","Local Unix-style terminal with Shortcuts integration.","App Store · no current release IPA"],
    "Enchanted":["ai","Native chat interface for local language models.","No published IPA · successor: Jaz"],
    "KDE Connect":["connect","Share files and links between your phone and computer.","App Store / TestFlight · no GitHub IPA"],
    "Moonlight":["moon","Stream games from your PC to your iPhone or iPad.","App Store · no modern publisher IPA"]
  };
  // Each artwork shares the glass tile geometry, but has its own semantic glyph.
  const iosGlyphs={
    video:["#b87979",'<rect x="5" y="7" width="22" height="18" rx="6"/><path d="m13 12 7 4-7 4z" fill="currentColor" stroke="none"/>'],
    music:["#be8e9e",'<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="6" opacity=".55"/><path d="m14 12 6 4-6 4z" fill="currentColor" stroke="none"/>'],
    transcript:["#c2a58e",'<rect x="6" y="5" width="20" height="22" rx="4"/><path d="M10 10h12M10 22h12M10 18h3l2-5 3 6 2-3h2"/>'],
    container:["#a5b9e2",'<rect x="5" y="5" width="22" height="22" rx="6"/><rect x="10" y="10" width="5" height="5" rx="1.5"/><rect x="17" y="10" width="5" height="5" rx="1.5"/><rect x="10" y="17" width="5" height="5" rx="1.5"/><path d="M20 17v6m-3-3h6"/>'],
    library:["#b9a7df",'<path d="M5 10 16 5l11 5-11 5zM5 10v12l11 5 11-5V10M16 15v12M10 7.5l11 5"/>'],
    watch:["#a4c5d6",'<circle cx="15" cy="15" r="9"/><path d="M15 10v5l4 2M21.5 21.5 27 27M24 7v5m-2.5-2.5h5"/>'],
    desk:["#a1c0d8",'<rect x="4" y="6" width="18" height="14" rx="2.5"/><path d="M13 20v5m-5 0h9"/><rect x="23" y="13" width="6" height="13" rx="2"/><path d="M25 23h2"/>'],
    debug:["#b6cba8",'<rect x="10" y="10" width="12" height="15" rx="6"/><path d="m12 6 3 4m5-4-3 4M5 13h5m12 0h5M5 19h5m12 0h5M7 25l4-3m14 3-4-3M16 14v7"/>'],
    torrent:["#a3c6b5",'<path d="M16 5v15m-5-5 5 5 5-5M6 22v5h20v-5"/><path d="m7 7 3 3m15-3-3 3"/>'],
    feather:["#bfaee2",'<path d="M7 25 22 9M9 23C6 13 15 5 27 5c0 12-8 21-18 18ZM13 19h7m-3-4v-5"/>'],
    vm:["#adacd9",'<path d="m16 4 11 6v12l-11 6-11-6V10zM5 10l11 6 11-6M16 16v12"/><path d="m10 8 11 6"/>'],
    editor:["#a5b8df",'<rect x="4" y="6" width="24" height="20" rx="4"/><path d="M4 11h24M11 15l-4 4 4 4m10-8 4 4-4 4m-3-9-4 10"/>'],
    terminal:["#b2c4ac",'<rect x="4" y="7" width="24" height="18" rx="4"/><path d="m9 12 5 5-5 5m8-1h6"/>'],
    stream:["#b0a9e3",'<path d="M16 5 28 26H4z"/><path d="m13 13 8 5-8 5z" fill="currentColor" stroke="none"/>'],
    cobalt:["#91b6e0",'<path d="m16 4 11 6v12l-11 6-11-6V10zM16 9v12m-5-5 5 5 5-5"/>'],
    sign:["#b5b6df",'<rect x="7" y="5" width="18" height="22" rx="4"/><path d="M11 10h10M11 15h6m-6 7 4 2 7-7"/>'],
    headphones:["#c6a9c5",'<path d="M6 18v-3a10 10 0 0 1 20 0v3"/><rect x="5" y="16" width="6" height="10" rx="3"/><rect x="21" y="16" width="6" height="10" rx="3"/>'],
    film:["#b8a9e0",'<rect x="5" y="6" width="22" height="20" rx="4"/><path d="M10 6v20M22 6v20M5 12h5m-5 8h5m12-8h5m-5 8h5"/><path d="m14 12 6 4-6 4z" fill="currentColor" stroke="none"/>'],
    shell:["#adc9b5",'<rect x="4" y="6" width="24" height="20" rx="4"/><path d="m9 12 5 4-5 4m8 0h6M8 9h1"/>'],
    ai:["#b8abd9",'<path d="M6 7h20v15H15l-6 5v-5H6zM11 14h10m-5-4v8"/><path d="m25 3 1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="currentColor" stroke="none"/>'],
    connect:["#a3c5db",'<rect x="4" y="6" width="15" height="12" rx="2"/><path d="M11 18v5m-4 0h8"/><rect x="21" y="14" width="7" height="13" rx="2"/><path d="m15 11 5 3m-6 7 5-3"/>'],
    moon:["#b3c9df",'<path d="M23 7a10 10 0 1 0 3 15A11 11 0 0 1 23 7Z"/><path d="m24 3 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" stroke="none"/>'],
    apps:["#b5bbd0",'<rect x="5" y="5" width="22" height="22" rx="5"/><path d="M11 11h3v3h-3zM18 11h3v3h-3zM11 18h3v3h-3zM18 18h3v3h-3z"/>']
  };
  function iosCardInfo(app,unavailable=false){
    const custom=iosCardData[app.bundleIdentifier]||iosCardData[app.name];
    const raw=[app.subtitle,app.localizedDescription,app.description].find(value=>typeof value==="string"&&value.trim()&&value.trim()!==app.name);
    const plain=(raw||"").replace(/\s+/g," ").trim();
    const concise=plain.length<=118?plain:plain.slice(0,115).replace(/\s+\S*$/,"")+"…";
    const version=app.versions?.[0]?.version||app.version||"";
    const glyph=custom?.[0]||"apps";
    return {glyph,color:iosGlyphs[glyph][0],art:iosGlyphs[glyph][1],description:custom?.[1]||concise||"Explore the upstream project for details.",
      status:unavailable?(custom?.[2]||app.reason||"Not in installable source"):(version?"v"+String(version).replace(/^v/i,""):"")};
  }
  function iosCardSearch(app,category,unavailable=false){
    const info=iosCardInfo(app,unavailable);
    return [app.name,category,app.bundleIdentifier,info.description,info.status,app.reason].filter(Boolean).join(" ").toLowerCase();
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={rowsFor,selectKeys,filtered,decodePick,pickString,androidUri,iosCardInfo,iosCardSearch};
  if(typeof document==="undefined")return;
  const $=id=>document.getElementById(id);
  const dialog=$("collection-dialog"),trigger=$("collection-customize");
  if(!dialog||!trigger)return;
  const list=$("collection-list"),search=$("collection-search"),footer=$("collection-footer");
  let platform="android",data=null,rows=[],selected=new Set(),pending=[],groupsOpen=new Set(),notes={},objectUrl=null,revision=0;
  let metaPromise,iosView=null;
  const getMeta=()=>metaPromise||=(fetch("sources/availability.json",{cache:"no-cache"}).then(r=>r.ok?r.json():{}).catch(()=>({})));
  function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
  const strokes={
    install:'<path d="M5 8h14v11H5zM8 5h8l3 3H5zM12 10v6m-2-2 2 2 2-2"/>',
    network:'<path d="M12 3 20 6v5c0 5-3 8-8 10-5-2-8-5-8-10V6z"/><path d="m9 12 2 2 4-4"/>',
    display:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4m-4 0h8M7 10h10"/>',
    devices:'<rect x="3" y="5" width="12" height="10" rx="2"/><rect x="16" y="9" width="5" height="11" rx="1.5"/><path d="M7 19h5m-2-4v4"/>',
    media:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/>',
    auto:'<path d="m5 10 2-5h10l2 5M4 10h16v7H4zM6 17v2m12-2v2M7 13h2m6 0h2"/>',
    code:'<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-15-2 18"/>',
    apps:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
    link:'<path d="m10 14 4-4m-6 6-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 1 1-1a4 4 0 1 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/>',
    copy:'<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V5a1 1 0 0 0-1-1H6a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h3"/>',
    add:'<rect x="4" y="4" width="16" height="16" rx="5"/><path d="M12 8v8m-4-4h8"/>',
    json:'<path d="m8 6-5 6 5 6m8-12 5 6-5 6m-3-14-2 16"/>',
    chevron:'<path d="m7 10 5 5 5-5"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8v.1"/>'
  };
  function svg(kind,cls=""){const el=document.createElementNS("http://www.w3.org/2000/svg","svg");el.setAttribute("viewBox","0 0 24 24");el.setAttribute("aria-hidden","true");if(cls)el.setAttribute("class",cls);el.innerHTML=strokes[kind]||strokes.apps;return el;}
  function kindFor(name){if(/installation|sideload|utilit/i.test(name))return "install";if(/vpn|network/i.test(name))return "network";if(/display|remote/i.test(name))return "display";if(/device|terminal/i.test(name))return "devices";if(/media|photo|video|entertainment/i.test(name))return "media";if(/auto/i.test(name))return "auto";if(/development|LGG/i.test(name))return "code";return "apps";}
  function decorate(el,label,kind){el.replaceChildren(svg(kind,"collection-action-icon"),create("span","collection-action-label",label));if(typeof flowGlassAction==="function")flowGlassAction(el);return el;}
  function action(label,fn,primary=false){const el=create("button",primary?"collection-button collection-primary":"collection-button");el.type="button";decorate(el,label,/copy source/i.test(label)?"copy":/copy collection/i.test(label)?"link":/download/i.test(label)?"down":"apps");el.addEventListener("click",fn);return el;}
  function category(row){
    const a=row.app;
    if(platform==="ios"){
      if(/youtube|uyou|maxtube|maxmusic|streamyfin/i.test(a.name))return "Media";
      if(/livecontainer|stikdebug|feather|lbox|ipa watch/i.test(a.name))return "Sideloading & utilities";
      if(/code app|ish|utm/i.test(a.name))return "Development";
      if(/twindesk/i.test(a.name))return "Devices & terminals";
    }
    return a.categories?.[0]||a.category?.replace(/[-_]/g," ")||a.tags?.[0]||"Recommended";
  }
  const defaults=()=>new Set(rows.filter(r=>!r.alternative).map(r=>r.key));
  const storageKey=()=>"lgg-collection:v1:"+platform;
  function save(){if(platform==="ios")return;const value=pickString(rows,selected);try{localStorage.setItem(storageKey(),value);}catch{}const u=new URL(location.href);if(u.searchParams.get("v")==="1"&&u.hash==="#"+platform){u.searchParams.set("pick",value);history.replaceState(null,"",u.href);}}
  function personalUrl(){const u=new URL(location.href);u.search="";u.hash=platform;u.searchParams.set("v","1");u.searchParams.set("pick",pickString(rows,selected));return u.href;}
  function output(){return filtered(data,platform,rows,selected);}
  function download(){
    if(objectUrl)URL.revokeObjectURL(objectUrl);
    objectUrl=URL.createObjectURL(new Blob([JSON.stringify(output(),null,2)+"\n"],{type:"application/json"}));
    const a=create("a");a.href=objectUrl;a.download=keys[platform]+"-custom.json";document.body.append(a);a.click();a.remove();
    setTimeout(()=>{if(objectUrl===a.href){URL.revokeObjectURL(objectUrl);objectUrl=null;}},30000);
  }
  async function copy(value){
    try{await navigator.clipboard.writeText(value);$("collection-message").textContent="Link copied";}
    catch{const input=$("collection-share");input.hidden=false;input.value=value;input.focus();input.select();$("collection-message").textContent="Select and copy the link";}
  }
  function refreshFooter(){
    const readOnly=platform==="ios",count=selected.size;
    $("collection-count").textContent=readOnly?rows.length+" apps available":count+" of "+rows.length+" selected";
    $("collection-meter").style.width=(rows.length?Math.min(100,count/rows.length*100):0)+"%";
    $("collection-select-all").hidden=readOnly;
    $("collection-clear").hidden=readOnly;
    $("collection-select-all").disabled=!rows.length;
    $("collection-clear").disabled=!rows.length;
    footer.replaceChildren();
    footer.dataset.platform=platform;
    if(readOnly){
      const url=new URL("sources/altstore.json",location.href).href;
      for(const [name,prefix] of iosManagers){
        const a=create("a","collection-button");actionContent(a,"Add to "+name);flowGlassAction(a);
        a.href=prefix+(name==="Feather"?url:encodeURIComponent(url));footer.append(a);
      }
      const copyButton=create("button","collection-button ios-copy-action");copyButton.type="button";
      const copyArt=$("copy").querySelector(".art-copy")?.cloneNode(true);
      if(copyArt){namespaceArt(copyArt,"ios-modal-copy-");copyButton.append(copyArt);}else copyButton.append(svg("copy"));
      copyButton.append(create("span","collection-action-label","Copy source URL"));flowGlassAction(copyButton);
      copyButton.addEventListener("click",()=>copy(url));footer.append(copyButton);
    }else{
      const share=action("Copy collection link",()=>copy(personalUrl()));
      const dl=action("Download JSON",download);
      if(platform==="android"){
        const uri=androidUri(output().apps);
        if(uri.length<=7500){
          const a=create("a","collection-button collection-primary");decorate(a,"Import into Obtainium","add");
          a.href=count?uri:"#";if(!count){a.setAttribute("aria-disabled","true");a.tabIndex=-1;a.addEventListener("click",e=>e.preventDefault());}
          footer.append(a);
        }else footer.append(action("Download import file",download,true));
      }else{
        const a=create("a","collection-button collection-primary");decorate(a,"Review in Updainium","apps");
        const url=new URL("sources/updainium.json",location.href).href;
        a.href="updainium://action/catalog?url="+encodeURIComponent(url);footer.append(a);
      }
      dl.disabled=!count;share.disabled=!count;footer.append(share);if(platform!=="android"||androidUri(output().apps).length<=7500)footer.append(dl);
    }
    $("collection-message").textContent=readOnly?"":platform==="android"?"Import only the selected apps. For large selections, import the downloaded file in Obtainium.":"Share or export your selection. Current Updainium builds open the full source; review the desired apps in the manager.";
  }
  function focusRestore(key){
    if(key)for(const e of list.querySelectorAll("[data-focus-key]"))if(e.dataset.focusKey===key){e.focus({preventScroll:true});break;}
  }
  // iOS is a read-only catalog: build the list once, then filter the existing nodes.
  const iosArt={
    media:`<g class="cat-base"><rect x="7" y="5" width="25" height="22" rx="6" fill="#604c48" stroke="#9e8178"/><rect x="3.5" y="10" width="28" height="22" rx="6" fill="url(#face)" stroke="#d3b9ab"/><path d="M7 25h21" stroke="#d6b7a4" opacity=".45"/></g><g class="cat-detail"><path d="M13 14.5 22 20l-9 5.5z" fill="#ebd5c6" stroke="none"/><path d="M8 28h7m3 0h8" stroke="#e2c6b6" opacity=".65"/></g><g class="cat-active"><path d="M7 26h3l2-4 3 6 3-8 3 6 2-3h5" stroke="#ffdfc8" stroke-width="1.45" fill="none" pathLength="1" class="cat-trace"/><circle cx="30" cy="8" r="2" fill="#f3d9b8" stroke="none" class="cat-spark"/></g>`,
    install:`<g class="cat-base"><path d="m18 13 13 6v11l-13 6-13-6V19z" fill="url(#face)" stroke="#bfa9df"/><path d="m5 19 13 6 13-6M18 25v11" stroke="#d3bfea" opacity=".7"/><path d="m5 19 6-6 7 3 7-3 6 6-13 6z" fill="#77708f" stroke="#c7b7e4"/></g><g class="cat-detail cat-insert"><rect x="13" y="3" width="10" height="12" rx="3" fill="#d5c5ee" stroke="#f0e5ff"/><path d="M18 5.5v6m-2.5-2.5L18 11.5 20.5 9" stroke="#655781" stroke-width="1.5"/></g><g class="cat-active"><path d="M8 26v3l7 3m13-6v3l-7 3" stroke="#efe1ff" pathLength="1" class="cat-trace"/><path d="m30 7 1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="#e1d1fb" stroke="none" class="cat-spark"/></g>`,
    devices:`<g class="cat-base"><rect x="2.5" y="5" width="25" height="20" rx="4" fill="url(#face)" stroke="#a9c5e1"/><path d="M3 9h24M15 25v5m-6 0h12" stroke="#bdd5e9"/><path d="m7 13 4 3-4 3m7 0h5" stroke="#e0eaf4" stroke-width="1.5"/></g><g class="cat-detail cat-phone"><rect x="23" y="12" width="11" height="22" rx="3.6" fill="#34485c" stroke="#c6dcec"/><rect x="25" y="15" width="7" height="14" rx="1.6" fill="#8eaec6" fill-opacity=".26" stroke="none"/><path d="M27 31h3" stroke="#d8e6f4"/></g><g class="cat-active"><path d="M15 23c2-5 5-7 9-7" stroke="#d3efff" pathLength="1" class="cat-trace"/><circle cx="29" cy="20" r="2.1" fill="#d1eaff" stroke="none" class="cat-spark"/></g>`,
    utilities:`<g class="cat-base"><rect x="4" y="4" width="28" height="28" rx="8" fill="url(#face)" stroke="#a9c1b4"/><path d="M9 11h18M9 18h18M9 25h18" stroke="#b4cabb" stroke-width="1.6" opacity=".68"/></g><g class="cat-detail" stroke="#e0e9df"><rect class="cat-knob cat-knob-one" x="11" y="8" width="7" height="6" rx="2.6" fill="#a2b9a9"/><rect class="cat-knob cat-knob-two" x="20" y="15" width="7" height="6" rx="2.6" fill="#c1d0c0"/><rect class="cat-knob cat-knob-three" x="13" y="22" width="7" height="6" rx="2.6" fill="#a2b9a9"/></g><g class="cat-active"><path d="m30 4 1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#e1eddd" stroke="none" class="cat-spark"/></g>`,
    code:`<g class="cat-base"><rect x="4" y="5" width="28" height="26" rx="5.5" fill="url(#face)" stroke="#bfb3e4"/><path d="M4 11h28" stroke="#b5a6d7" opacity=".65"/><g stroke="none"><circle cx="8" cy="8" r="1" fill="#d3b5c6"/><circle cx="11.5" cy="8" r="1" fill="#dec8ac"/><circle cx="15" cy="8" r="1" fill="#b9c9b9"/></g></g><g class="cat-detail cat-code" stroke="#e2d9fa" stroke-width="1.6"><path d="m12 15-5 5 5 5m12-10 5 5-5 5m-5-11-3 12"/></g><g class="cat-active"><path d="M9 28h5m2 0h7m2 0h3" stroke="#d5c1ff" pathLength="1" class="cat-trace"/><path d="M28 13v4" stroke="#f1deff" class="cat-spark"/></g>`,
    info:`<g class="cat-base"><rect x="5" y="5" width="26" height="26" rx="8" fill="url(#face)" stroke="#a3a9ba" stroke-dasharray="3 2"/><circle cx="18" cy="18" r="9" fill="#8c96ae" fill-opacity=".12" stroke="#c6cddd"/></g><g class="cat-detail"><circle cx="18" cy="13" r="1.45" fill="#d9e0ed" stroke="none"/><path d="M18 17v6" stroke="#e3e7f1" stroke-width="2.3" stroke-linecap="round"/></g><g class="cat-active"><path d="M7 11 4 11V4h7m18 21h3v7h-7" stroke="#d8deee" pathLength="1" class="cat-trace"/><circle cx="30" cy="7" r="1.5" fill="#e0e4ee" stroke="none" class="cat-spark"/></g>`
  };
  function iosCategoryKind(name){return /^utilities$/i.test(name)?"utilities":kindFor(name);}
  function iosIcon(kind){
    const el=svg(kind,"ios-category-art");if(!iosArt[kind])return el;
    const palette={media:["#594645","#2e282c"],install:["#4c405e","#272633"],devices:["#394f61","#232d39"],utilities:["#405549","#282e30"],code:["#48415e","#272637"],info:["#434958","#292c35"]}[kind];
    el.setAttribute("viewBox","0 0 36 36");
    el.innerHTML='<defs><linearGradient id="face" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+palette[0]+'"/><stop offset="1" stop-color="'+palette[1]+'"/></linearGradient></defs>'+iosArt[kind];
    namespaceArt(el,"ios-cat-"+kind+"-");return el;
  }
  function namespaceArt(art,prefix){
    for(const node of art.querySelectorAll("[id]")){
      const old=node.id,nodeId=prefix+old;node.id=nodeId;
      for(const ref of art.querySelectorAll("[fill],[stroke],[clip-path],[mask],[filter]"))for(const attr of ["fill","stroke","clip-path","mask","filter"])if(ref.getAttribute(attr)==="url(#"+old+")")ref.setAttribute(attr,"url(#"+nodeId+")");
    }
  }
  function iosEmblem(){
    const emblem=$("collection-emblem"),art=trigger.querySelector(".collection-art")?.cloneNode(true);
    if(!art)return;
    namespaceArt(art,"ios-modal-");
    art.querySelectorAll(".collection-art-adjust,.collection-art-frame,.collection-art-idle").forEach(e=>e.remove());
    emblem.replaceChildren(art);
  }
  const closeButton=$("collection-close"),originalClose=closeButton.firstElementChild.cloneNode(true);
  function iosCloseArt(){
    const art=svg("apps","ios-close-art");art.setAttribute("viewBox","0 0 36 36");
    art.innerHTML='<defs><linearGradient id="ios-close-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2f5fc"/><stop offset=".5" stop-color="#b9c9dd"/><stop offset="1" stop-color="#78889e"/></linearGradient></defs><g class="ios-close-orbit"><circle cx="18" cy="18" r="13" pathLength="1" fill="none" stroke="#adbed7" stroke-width=".8" stroke-dasharray=".19 .81" stroke-linecap="round"/><circle cx="18" cy="18" r="10.8" pathLength="1" fill="none" stroke="#d7e5f7" stroke-width=".6" stroke-dasharray=".12 .88" stroke-dashoffset="-.5"/></g><g class="ios-close-pressure" fill="none" stroke="#cddff8" stroke-linecap="round"><circle cx="18" cy="18" r="8.5" stroke-width=".8" pathLength="1" stroke-dasharray=".16 .09 .12 .13 .16 .09 .12 .13"/><circle cx="18" cy="18" r="12" stroke-width=".55" opacity=".5"/></g><g class="ios-close-cross" fill="none" stroke-linecap="round"><path class="ios-close-arm arm-a" d="M11 11 25 25" stroke="#526072" stroke-width="4.3"/><path class="ios-close-arm arm-b" d="M25 11 11 25" stroke="#526072" stroke-width="4.3"/><path class="ios-close-arm arm-a" d="M11 10.7 25 24.7" stroke="url(#ios-close-metal)" stroke-width="2.55"/><path class="ios-close-arm arm-b" d="M25 10.7 11 24.7" stroke="url(#ios-close-metal)" stroke-width="2.55"/></g><g class="ios-close-flare" fill="#dbe9fc" stroke="none"><path d="m28 6 .8 2.2L31 9l-2.2.8L28 12l-.8-2.2L25 9l2.2-.8z"/><circle cx="7" cy="26" r="1"/></g><g class="ios-close-fragments" fill="#dce8f8" stroke="none"><rect x="10.15" y="10.57" width="2.9" height="1.8" rx=".45" transform="rotate(45 11.4 11.4)" fill="#f5f9ff" style="--dx:-16.0px;--dy:-32.8px;--lag:0ms"/><rect x="11.80" y="12.22" width="2.45" height="1.55" rx=".45" transform="rotate(45 13.05 13.05)" fill="#c5d7ee" style="--dx:-27.6px;--dy:-15.0px;--lag:8ms"/><rect x="13.45" y="13.87" width="2.45" height="1.55" rx=".45" transform="rotate(45 14.7 14.7)" fill="#91a9c5" style="--dx:-20.3px;--dy:-16.1px;--lag:16ms"/><rect x="15.10" y="15.52" width="2.9" height="1.8" rx=".45" transform="rotate(45 16.35 16.35)" fill="#f5f9ff" style="--dx:-13.0px;--dy:-17.2px;--lag:0ms"/><rect x="16.75" y="17.17" width="2.45" height="1.55" rx=".45" transform="rotate(45 18 18)" fill="#c5d7ee" style="--dx:18.3px;--dy:5.7px;--lag:8ms"/><rect x="18.40" y="18.82" width="2.45" height="1.55" rx=".45" transform="rotate(45 19.65 19.65)" fill="#91a9c5" style="--dx:6.7px;--dy:23.5px;--lag:16ms"/><rect x="20.05" y="20.47" width="2.9" height="1.8" rx=".45" transform="rotate(45 21.3 21.3)" fill="#f5f9ff" style="--dx:14.0px;--dy:22.4px;--lag:0ms"/><rect x="21.70" y="22.12" width="2.45" height="1.55" rx=".45" transform="rotate(45 22.95 22.95)" fill="#c5d7ee" style="--dx:21.3px;--dy:21.3px;--lag:8ms"/><rect x="23.35" y="23.77" width="2.45" height="1.55" rx=".45" transform="rotate(45 24.6 24.6)" fill="#91a9c5" style="--dx:28.6px;--dy:20.2px;--lag:16ms"/><rect x="10.15" y="23.77" width="2.9" height="1.8" rx=".45" transform="rotate(-45 11.4 24.6)" fill="#f5f9ff" style="--dx:-26.5px;--dy:22.3px;--lag:0ms"/><rect x="11.80" y="22.12" width="2.45" height="1.55" rx=".45" transform="rotate(-45 13.05 22.95)" fill="#c5d7ee" style="--dx:-27.6px;--dy:15.0px;--lag:8ms"/><rect x="13.45" y="20.47" width="2.45" height="1.55" rx=".45" transform="rotate(-45 14.7 21.3)" fill="#91a9c5" style="--dx:-9.8px;--dy:26.6px;--lag:16ms"/><rect x="15.10" y="18.82" width="2.9" height="1.8" rx=".45" transform="rotate(-45 16.35 19.65)" fill="#f5f9ff" style="--dx:-10.9px;--dy:19.3px;--lag:0ms"/><rect x="16.75" y="17.17" width="2.45" height="1.55" rx=".45" transform="rotate(-45 18 18)" fill="#c5d7ee" style="--dx:12.0px;--dy:-12.0px;--lag:8ms"/><rect x="18.40" y="15.52" width="2.45" height="1.55" rx=".45" transform="rotate(-45 19.65 16.35)" fill="#91a9c5" style="--dx:10.9px;--dy:-19.3px;--lag:16ms"/><rect x="20.05" y="13.87" width="2.9" height="1.8" rx=".45" transform="rotate(-45 21.3 14.7)" fill="#f5f9ff" style="--dx:9.8px;--dy:-26.6px;--lag:0ms"/><rect x="21.70" y="12.22" width="2.45" height="1.55" rx=".45" transform="rotate(-45 22.95 13.05)" fill="#c5d7ee" style="--dx:27.6px;--dy:-15.0px;--lag:8ms"/><rect x="23.35" y="10.57" width="2.45" height="1.55" rx=".45" transform="rotate(-45 24.6 11.4)" fill="#91a9c5" style="--dx:26.5px;--dy:-22.3px;--lag:16ms"/><circle cx="21.00" cy="18.00" r="1.1" fill="#e1edff" style="--dx:18.0px;--dy:0.0px;--lag:0ms"/><circle cx="20.60" cy="19.50" r="0.65" fill="#e1edff" style="--dx:19.1px;--dy:11.0px;--lag:6ms"/><circle cx="19.50" cy="20.60" r="0.65" fill="#e1edff" style="--dx:13.0px;--dy:22.5px;--lag:12ms"/><circle cx="18.00" cy="21.00" r="1.1" fill="#e1edff" style="--dx:0.0px;--dy:30.0px;--lag:18ms"/><circle cx="16.50" cy="20.60" r="0.65" fill="#e1edff" style="--dx:-9.0px;--dy:15.6px;--lag:0ms"/><circle cx="15.40" cy="19.50" r="0.65" fill="#e1edff" style="--dx:-19.1px;--dy:11.0px;--lag:6ms"/><circle cx="15.00" cy="18.00" r="1.1" fill="#e1edff" style="--dx:-26.0px;--dy:0.0px;--lag:12ms"/><circle cx="15.40" cy="16.50" r="0.65" fill="#e1edff" style="--dx:-26.0px;--dy:-15.0px;--lag:18ms"/><circle cx="16.50" cy="15.40" r="0.65" fill="#e1edff" style="--dx:-9.0px;--dy:-15.6px;--lag:0ms"/><circle cx="18.00" cy="15.00" r="1.1" fill="#e1edff" style="--dx:-0.0px;--dy:-22.0px;--lag:6ms"/><circle cx="19.50" cy="15.40" r="0.65" fill="#e1edff" style="--dx:13.0px;--dy:-22.5px;--lag:12ms"/><circle cx="20.60" cy="16.50" r="0.65" fill="#e1edff" style="--dx:26.0px;--dy:-15.0px;--lag:18ms"/></g>';
    const fracture=document.createElementNS("http://www.w3.org/2000/svg","svg");
    fracture.setAttribute("class","ios-glass-fracture");
    fracture.setAttribute("viewBox","-300 -88 390 388");
    fracture.setAttribute("aria-hidden","true");fracture.setAttribute("focusable","false");
    // All coordinates originate at the close button's optical center, in CSS pixels.
    const cracks=[
      ["M0 0 -12 -9 -24 -8 -34 -19 -48 -23 -58 -36",0],
      ["M0 0 -15 5 -25 2 -40 13 -57 10 -76 24 -99 20 -120 34",.025],
      ["M0 0 -8 16 -18 25 -15 37 -31 55 -34 75 -48 88",.045],
      ["M0 0 7 15 3 27 15 39 11 55 24 76",.065],
      ["M0 0 12 -5 22 -17 34 -20 43 -33",.035],
      ["M0 0 -3 -12 3 -23 -4 -36",.05]
    ];
    const branches=[
      ["M-34 -19 -39 -9 -53 -4",.15],
      ["M-40 13 -46 28 -65 37 -71 49",.14],
      ["M-76 24 -85 13 -99 7",.19],
      ["M-31 55 -49 58 -62 69",.18],
      ["M-15 37 -5 43 -7 57",.16],
      ["M15 39 29 44 35 58",.18],
      ["M-24 -8 -31 0",.12]
    ];
    const impact=[
      ["M-120 34 -142 22 -165 37 -190 29 -218 46 -252 40 -290 60",0],
      ["M-48 88 -60 113 -55 140 -76 168 -69 199 -96 237 -109 278",.015],
      ["M-71 49 -88 63 -107 60 -126 82 -155 87 -181 107",.025],
      ["M24 76 17 104 32 131 25 163 43 198",.02],
      ["M-58 -36 -87 -39 -108 -57 -140 -55",.03],
      ["M-165 37 -172 12 -196 1",.045],
      ["M-76 168 -110 163 -130 184 -157 177",.045]
    ];
    const lines=(items,kind)=>items.map(([d,delay],i)=>'<path class="glass-crack '+kind+'" d="'+d+'" pathLength="1" style="--lag:'+delay+'s;--stress-phase:'+(i*.23).toFixed(2)+'s;--stress-period:'+(2.1+(i%4)*.37).toFixed(2)+'s"/>').join("");
    fracture.innerHTML='<defs><radialGradient id="ios-fracture-light" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="155"><stop stop-color="#f2f7ff" stop-opacity=".85"/><stop offset=".45" stop-color="#cad9ed" stop-opacity=".65"/><stop offset="1" stop-color="#91a9c8" stop-opacity=".14"/></radialGradient><radialGradient id="ios-fracture-impact" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="295"><stop stop-color="#e6efff" stop-opacity=".78"/><stop offset=".55" stop-color="#b5c8e1" stop-opacity=".45"/><stop offset="1" stop-color="#a7bddb" stop-opacity=".06"/></radialGradient></defs>'+
      '<g class="glass-crack-network" stroke="url(#ios-fracture-light)">'+lines(cracks,"crack-main")+lines(branches,"crack-branch")+'</g>'+
      '<g class="glass-crack-impact" stroke="url(#ios-fracture-impact)">'+lines(impact,"crack-impact")+'</g>'+
      '<g class="glass-hover-chips" fill="#dbe8f9"></g>';
    closeButton.classList.remove("ios-close-striking","ios-close-healing");
    closeButton.replaceChildren(fracture,art);
  }
  // Randomize only the small hover chips, not the crack network or the click fragments.
  function scatterHoverChips(){
    const group=closeButton.querySelector(".glass-hover-chips");
    if(!group)return;
    const ns="http://www.w3.org/2000/svg",random=(min,max)=>min+Math.random()*(max-min);
    const count=8+Math.floor(Math.random()*4),phase=random(-.18,.18),chips=[];
    for(let i=0;i<count;i++){
      // Spread over the visible glass below and to the left of the corner.
      const angle=.24+phase+(i+.5)*3.65/count+random(-.16,.16);
      const ux=Math.cos(angle),uy=Math.sin(angle),radius=random(12,23),size=random(1.4,3.8);
      const x=ux*radius,y=uy*radius,travel=random(9,24),side=random(-5,5);
      const chip=document.createElementNS(ns,i%4===0?"circle":"path");
      if(i%4===0){
        chip.setAttribute("cx",x.toFixed(2));chip.setAttribute("cy",y.toFixed(2));chip.setAttribute("r",(size*.32).toFixed(2));
      }else{
        const a=angle+random(-1.1,1.1),vx=Math.cos(a)*size,vy=Math.sin(a)*size;
        chip.setAttribute("d","M"+x.toFixed(2)+" "+y.toFixed(2)+"l"+vx.toFixed(2)+" "+vy.toFixed(2)+" "+(-vx*.62-vy*.58).toFixed(2)+" "+(-vy*.62+vx*.58).toFixed(2)+"z");
      }
      chip.setAttribute("fill",["#e9f2ff","#c5d8ef","#dce8f9"][i%3]);
      chip.style.setProperty("--dx",(ux*travel-uy*side).toFixed(2)+"px");
      chip.style.setProperty("--dy",(uy*travel+ux*side).toFixed(2)+"px");
      chip.style.setProperty("--lag",random(.32,.43).toFixed(3)+"s");
      chip.style.setProperty("--chip-opacity",random(.48,.83).toFixed(2));
      chip.style.setProperty("--tremor-x",random(-2.2,2.2).toFixed(2)+"px");
      chip.style.setProperty("--tremor-y",random(-2.2,2.2).toFixed(2)+"px");
      chip.style.setProperty("--tremor-turn",random(-13,13).toFixed(2)+"deg");
      chip.style.setProperty("--stress-phase",random(0,.65).toFixed(2)+"s");
      chip.style.setProperty("--stress-period",random(1.7,3.2).toFixed(2)+"s");
      chips.push(chip);
    }
    group.replaceChildren(...chips);
    // Materialize the hidden state before the hover class triggers the outward transition.
    if(chips.length)getComputedStyle(chips[0]).transform;
  }
  // Capture animated values before switching state, including the held-hover loop.
  function closeCrackPaths(){return Array.from(closeButton.querySelectorAll(".crack-main,.crack-branch"));}
  function freezeCloseCracks(){
    const paths=closeCrackPaths(),frames=paths.map(path=>{const s=getComputedStyle(path);return [s.strokeDashoffset,s.strokeOpacity];});
    paths.forEach((path,i)=>{path.style.strokeDashoffset=frames[i][0];path.style.strokeOpacity=frames[i][1];});
    return paths;
  }
  function releaseCloseCracks(paths){
    if(paths.length)getComputedStyle(paths[0]).strokeDashoffset;
    paths.forEach(path=>{path.style.removeProperty("stroke-dashoffset");path.style.removeProperty("stroke-opacity");});
  }
  function captureCloseFrame(prefix){
    const cross=closeButton.querySelector(".ios-close-cross"),pressure=closeButton.querySelector(".ios-close-pressure");
    if(cross){const s=getComputedStyle(cross);cross.style.setProperty("--"+prefix+"-from",s.transform);cross.style.setProperty("--"+prefix+"-filter",s.filter);}
    if(pressure){const s=getComputedStyle(pressure);pressure.style.setProperty("--"+prefix+"-pressure-from",s.transform);pressure.style.setProperty("--"+prefix+"-pressure-opacity",s.opacity);}
  }
  function freezeCloseChips(){
    const chips=Array.from(closeButton.querySelectorAll(".glass-hover-chips>*"));
    const frames=chips.map(chip=>{const s=getComputedStyle(chip);return [s.transform,s.opacity];});
    chips.forEach((chip,i)=>{
      chip.style.transform=frames[i][0];chip.style.opacity=frames[i][1];
      chip.style.setProperty("--chip-burst-from",frames[i][0]);chip.style.setProperty("--chip-burst-opacity",frames[i][1]);
    });
    return chips;
  }
  function releaseCloseChips(chips){
    if(chips.length)getComputedStyle(chips[0]).transform;
    chips.forEach(chip=>{chip.style.removeProperty("transform");chip.style.removeProperty("opacity");});
  }
  // Start the two strikes once per pointer entry; CSS continues the stress loop after them.
  closeButton.addEventListener("pointerenter",e=>{
    if(platform!=="ios"||e.pointerType==="touch"||reduceMotion.matches||dialog.classList.contains("ios-closing"))return;
    if(closeButton.classList.contains("ios-close-striking"))return;
    const recovering=closeButton.classList.contains("ios-close-healing");
    captureCloseFrame("strike");
    const paths=closeCrackPaths();
    paths.forEach(path=>path.style.setProperty("--crack-from",getComputedStyle(path).strokeDashoffset));
    closeButton.classList.remove("ios-close-healing");
    if(!recovering)scatterHoverChips();
    closeButton.classList.add("ios-close-striking");
  });
  function healCloseGlass(){
    if(!closeButton.classList.contains("ios-close-striking"))return;
    captureCloseFrame("heal");
    const paths=freezeCloseCracks(),chips=freezeCloseChips();
    closeButton.classList.remove("ios-close-striking");
    if(dialog.open&&!dialog.classList.contains("ios-closing")&&!reduceMotion.matches)closeButton.classList.add("ios-close-healing");
    releaseCloseCracks(paths);releaseCloseChips(chips);
  }
  closeButton.addEventListener("pointerleave",healCloseGlass);
  closeButton.addEventListener("pointercancel",healCloseGlass);
  closeButton.addEventListener("animationend",e=>{
    if(e.animationName==="ios-cross-heal")closeButton.classList.remove("ios-close-healing");
  });
  const searchWrap=search.parentElement,searchLight=create("span","ios-search-light");
  searchLight.setAttribute("aria-hidden","true");searchWrap.prepend(searchLight);
  let searchLightFrame=0,searchLightPoint=null;
  function resetSearchLight(){cancelAnimationFrame(searchLightFrame);searchLightFrame=0;searchLightPoint=null;searchWrap.classList.remove("ios-search-lit");}
  searchWrap.addEventListener("pointermove",e=>{
    if(platform!=="ios"||e.pointerType==="touch"||reduceMotion.matches||reduceTransparency.matches)return;
    searchLightPoint={x:e.clientX,y:e.clientY};if(searchLightFrame)return;
    searchLightFrame=requestAnimationFrame(()=>{searchLightFrame=0;if(!searchLightPoint||!dialog.open)return;const r=searchWrap.getBoundingClientRect();searchLight.style.transform="translate3d("+Math.round(searchLightPoint.x-r.left-115)+"px,"+Math.round(searchLightPoint.y-r.top-48)+"px,0)";searchWrap.classList.add("ios-search-lit");});
  },{passive:true});
  for(const name of ["pointerleave","pointercancel"])searchWrap.addEventListener(name,resetSearchLight);
  dialog.addEventListener("close",resetSearchLight);
  const clearSearch=create("button","ios-search-clear");
  clearSearch.type="button";clearSearch.hidden=true;clearSearch.setAttribute("aria-label","Clear search");
  const clearGlyph=svg("apps");clearGlyph.innerHTML='<path d="m7 7 10 10M17 7 7 17"/>';clearSearch.append(clearGlyph);search.after(clearSearch);
  clearSearch.addEventListener("click",()=>{search.value="";if(data)render();search.focus({preventScroll:true});});
  search.addEventListener("keydown",e=>{if(platform==="ios"&&e.key==="Escape"&&search.value){e.preventDefault();e.stopPropagation();clearSearch.click();}});
  search.setAttribute("autocomplete","off");
  const mask=create("div","console-light-mask ios-dialog-light");mask.setAttribute("aria-hidden","true");const light=create("div","console-light");mask.append(light);dialog.prepend(mask);
  const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)"),reduceTransparency=matchMedia("(prefers-reduced-transparency: reduce)");
  let lightFrame=0,lightPoint=null,lightBounds=null;
  function resetIosLight(){cancelAnimationFrame(lightFrame);lightFrame=0;lightPoint=null;lightBounds=null;dialog.classList.remove("is-lit");}
  dialog.addEventListener("pointermove",e=>{
    if(platform!=="ios"||e.pointerType==="touch"||reduceMotion.matches||reduceTransparency.matches)return;
    lightPoint={x:e.clientX,y:e.clientY};if(lightFrame)return;
    lightFrame=requestAnimationFrame(()=>{lightFrame=0;if(!lightPoint||!dialog.open)return;const r=lightBounds||(lightBounds=dialog.getBoundingClientRect());light.style.transform="translate3d("+Math.round(lightPoint.x-r.left-220)+"px,"+Math.round(lightPoint.y-r.top-180)+"px,0)";dialog.classList.add("is-lit");});
  },{passive:true});
  for(const name of ["pointerleave","pointercancel","close"])dialog.addEventListener(name,resetIosLight);
  window.addEventListener("resize",resetIosLight);window.addEventListener("blur",resetIosLight);
  if(typeof ResizeObserver!=="undefined")new ResizeObserver(resetIosLight).observe(dialog);
  for(const media of [reduceMotion,reduceTransparency])media.addEventListener("change",resetIosLight);
  reduceMotion.addEventListener("change",()=>{if(reduceMotion.matches)closeButton.classList.remove("ios-close-striking","ios-close-healing");});
  function iosApp(a,unavailable=false){
    const info=iosCardInfo(a,unavailable),item=create("div","collection-app ios-app-card"),label=create("div","collection-app-label");
    const icon=create("span","collection-app-icon ios-app-tile");icon.style.setProperty("--app-accent",info.color);
    const art=svg("apps","ios-app-glyph");art.setAttribute("viewBox","0 0 32 32");
    art.innerHTML='<g class="ios-app-glyph-main">'+info.art+'</g><path class="ios-app-glint" d="M5 12V8a3 3 0 0 1 3-3h5"/>';
    icon.append(art);
    const content=create("span","collection-app-text");
    const title=create(unavailable?"a":"strong","ios-app-name",a.name);
    if(unavailable){title.href=a.url;title.target="_blank";title.rel="noopener noreferrer";const arrow=svg("link","ios-app-external");title.append(arrow);}
    content.append(title,create("small","ios-app-description",info.description));
    if(info.status){const status=create("small","ios-app-status",info.status);if(unavailable&&a.reason)status.title=a.reason;content.append(status);}
    label.append(icon,content);item.append(label);
    return item;
  }
  let iosAlignmentRevision=0;
  function cancelIosAlignment(){iosAlignmentRevision++;}
  function alignIosCategory(entry){
    cancelIosAlignment();
    const ticket=iosAlignmentRevision,view=iosView;
    // Flush the changed accordion layout and wait for actual grid transitions, not a wall-clock guess.
    getComputedStyle(entry.panel).gridTemplateRows;
    const transitions=list.getAnimations({subtree:true}).filter(animation=>animation.transitionProperty==="grid-template-rows");
    Promise.allSettled(transitions.map(animation=>animation.finished)).then(()=>{
      if(ticket!==iosAlignmentRevision||!dialog.open||platform!=="ios"||iosView!==view||entry.section.hidden||entry.toggle.getAttribute("aria-expanded")!=="true")return;
      const bounds=list.getBoundingClientRect(),origin=bounds.top+list.clientTop;
      const top=Math.max(0,Math.round(list.scrollTop+entry.section.getBoundingClientRect().top-origin-2));
      const tail=view.scrollTail;
      const contentEnd=list.scrollTop+tail.getBoundingClientRect().top-origin+parseFloat(getComputedStyle(list).paddingBottom);
      // A short final category otherwise cannot reach the top because the scroll range ends.
      tail.style.height=Math.max(0,Math.ceil(top+list.clientHeight-contentEnd))+"px";
      list.scrollTo({top,behavior:reduceMotion.matches?"instant":"smooth"});
    });
  }
  // Manual scrolling or a new operation takes precedence over a queued alignment.
  for(const name of ["wheel","touchstart"])list.addEventListener(name,cancelIosAlignment,{passive:true});
  dialog.addEventListener("close",cancelIosAlignment);
  function buildIosView(){
    cancelIosAlignment();
    list.replaceChildren();const groups=new Map(),entries=[];
    for(const row of rows){const raw=category(row),name=raw.charAt(0).toUpperCase()+raw.slice(1);if(!groups.has(name))groups.set(name,[]);groups.get(name).push(row);}
    if(pending.length)groups.set("Not in installable source",pending);
    for(const [name,items] of groups){
      const unavailable=name==="Not in installable source",kind=unavailable?"info":iosCategoryKind(name);
      const section=create("section","collection-group ios-accordion"+(unavailable?" collection-unavailable":""));section.dataset.kind=kind;
      const head=create("div","collection-group-head"),toggle=create("button","collection-group-toggle");toggle.type="button";
      const mark=create("span","collection-category-icon");mark.append(iosIcon(kind));
      const count=create("span","collection-group-count",String(items.length));
      const panel=create("div","ios-accordion-panel");panel.id="ios-category-"+entries.length;panel.inert=true;
      const inner=create("div","ios-accordion-inner");panel.append(inner);toggle.setAttribute("aria-controls",panel.id);toggle.setAttribute("aria-expanded","false");
      toggle.append(mark,create("span","collection-group-title",name),count,svg("chevron","collection-caret"));head.append(toggle);section.append(head,panel);
      const records=items.map(row=>{
        const a=unavailable?row:row.app,item=iosApp(a,unavailable);
        inner.append(item);return {item,key:iosCardSearch(a,name,unavailable)};
      });
      const entry={name,section,toggle,count,panel,records,unavailable};entries.push(entry);list.append(section);
      toggle.addEventListener("click",()=>{
        cancelIosAlignment();
        const set=iosView.query?iosView.searchClosed:groupsOpen;
        if(set.has(name))set.delete(name);else set.add(name);
        updateIosView();
        if(toggle.getAttribute("aria-expanded")==="true")alignIosCategory(entry);
        else iosView.scrollTail.style.height="0px";
      });
    }
    const empty=create("p","collection-empty","No matching apps.");empty.hidden=true;list.append(empty);
    const scrollTail=create("div","ios-scroll-tail");scrollTail.setAttribute("aria-hidden","true");scrollTail.style.height="0px";list.append(scrollTail);
    iosView={entries,empty,scrollTail,query:"",searchClosed:new Set()};
    refreshFooter();
  }
  function updateIosView(){
    const q=search.value.trim().toLowerCase(),changed=q!==iosView.query;
    if(changed){cancelIosAlignment();iosView.scrollTail.style.height="0px";iosView.query=q;iosView.searchClosed.clear();list.scrollTop=0;}
    clearSearch.hidden=!search.value;
    let installed=0,unavailable=0;
    for(const entry of iosView.entries){
      let visible=0;for(const record of entry.records){const match=!q||q.split(/\s+/).every(token=>record.key.includes(token));record.item.hidden=!match;if(match)visible++;}
      entry.section.hidden=!visible;entry.count.textContent=String(visible);
      const expanded=!!visible&&(q?!iosView.searchClosed.has(entry.name):groupsOpen.has(entry.name));
      entry.toggle.setAttribute("aria-expanded",String(expanded));entry.panel.inert=!expanded;
      if(entry.unavailable)unavailable+=visible;else installed+=visible;
    }
    iosView.empty.hidden=installed+unavailable>0;iosView.empty.textContent=q?"No matching apps.":"This collection has no published apps yet.";
    const status=$("collection-count");
    let bar=status.querySelector(".ios-storage-bar");
    if(!bar){
      bar=create("span","ios-storage-bar");const fill=create("span","ios-storage-fill"),text=create("span","ios-storage-text");
      fill.setAttribute("aria-hidden","true");bar.append(fill,text);status.replaceChildren(bar);
    }
    const ratio=rows.length?100*installed/rows.length:0;
    bar.querySelector(".ios-storage-fill").style.width=ratio+"%";
    const text=bar.querySelector(".ios-storage-text");
    text.textContent=(q?installed+" of "+rows.length+" apps":rows.length+" apps available")+(q&&unavailable?" · "+unavailable+" unavailable":"");
    $("collection-meter").style.width=ratio+"%";
    dialog.classList.toggle("ios-is-filtered",!!q);
  }
  function render(focusKey){
    if(platform==="ios"){if(!iosView)buildIosView();updateIosView();return;}
    const position=list.scrollTop;
    list.replaceChildren();
    const q=search.value.trim().toLowerCase(),readOnly=platform==="ios";
    const groups=new Map();
    for(const row of rows){const key=category(row);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(row);}
    for(const [name,items] of groups){
      const visible=items.filter(r=>!q||(r.app.name+" "+name).toLowerCase().includes(q));
      if(!visible.length)continue;
      const section=create("section","collection-group");section.dataset.kind=kindFor(name);
      const head=create("div","collection-group-head");
      const toggle=create("button","collection-group-toggle");toggle.type="button";toggle.dataset.focusKey="group:"+name;
      const expanded=q!==""||groupsOpen.has(name);
      toggle.setAttribute("aria-expanded",String(expanded));
      const n=items.filter(r=>selected.has(r.key)).length;
      const regular=items.filter(r=>!r.alternative);
      const allSelected=regular.every(r=>selected.has(r.key)||items.some(a=>a.alternative&&a.app.id===r.app.id&&selected.has(a.key)));
      const mark=create("span","collection-category-icon");mark.append(svg(kindFor(name)));
      toggle.append(mark,create("span","collection-group-title",name),create("span","collection-group-count",readOnly?String(items.length):n+" / "+items.length),svg("chevron","collection-caret"));
      toggle.addEventListener("click",()=>{if(groupsOpen.has(name))groupsOpen.delete(name);else groupsOpen.add(name);render(toggle.dataset.focusKey);});
      if(!readOnly){
        const cb=create("input","collection-check");cb.type="checkbox";cb.checked=allSelected;cb.indeterminate=n>0&&!allSelected;cb.setAttribute("aria-label","Select "+name);cb.dataset.focusKey="check:"+name;
        cb.addEventListener("change",()=>{for(const r of items){if(cb.checked&&r.alternative)continue;selected=selectKeys(rows,selected,r.key,cb.checked);}save();render(cb.dataset.focusKey);});
        head.append(cb);
      }
      head.append(toggle);section.append(head);
      if(expanded)for(const row of visible){
        const a=row.app,item=create("div","collection-app");
        const label=create("label","collection-app-label");
        if(!readOnly){const cb=create("input","collection-check");cb.type="checkbox";cb.checked=selected.has(row.key);cb.dataset.focusKey="app:"+row.key;cb.setAttribute("aria-label",a.name);cb.addEventListener("change",()=>{selected=selectKeys(rows,selected,row.key,cb.checked);save();render(cb.dataset.focusKey);});label.append(cb);}
        const icon=create("span","collection-app-icon",a.name.trim().slice(0,1).toUpperCase());
        if(a.iconURL&&a.iconURL.startsWith("https://")){const image=create("img");image.alt="";image.loading="lazy";image.referrerPolicy="no-referrer";image.src=a.iconURL;image.addEventListener("error",()=>image.remove());icon.append(image);}
        const text=create("span","collection-app-text");text.append(create("strong","",a.name));
        const note=notes[a.name]||{};
        let track=false;try{track=platform==="android"&&JSON.parse(a.additionalSettings||"{}").trackOnly;}catch{}
        let sub=readOnly?(a.versions?.[0]?.version||a.version||""):(row.alternative?"Alternative · replaces Termux":track?"Track only · install in Google Play":(a.author||a.description||""));
        if(note.note)sub=note.note;
        if(sub)text.append(create("small","",sub));
        label.append(icon,text);item.append(label);
        if(note.store){const link=create("a","collection-store","Play Store ↗");link.href=note.store;link.target="_blank";link.rel="noopener noreferrer";item.append(link);}
        section.append(item);
      }
      list.append(section);
    }
    const unavailable=pending.filter(a=>!q||a.name.toLowerCase().includes(q));
    if(unavailable.length){
      const details=create("details","collection-group collection-unavailable");details.dataset.kind="info";
      details.open=!!q;
      const summary=create("summary","collection-unavailable-title");const mark=create("span","collection-category-icon");mark.append(svg("info"));summary.append(mark,create("span","collection-group-title","Not in installable source"),create("span","collection-group-count",String(unavailable.length)),svg("chevron","collection-caret"));details.append(summary);
      for(const a of unavailable){const item=create("div","collection-app");const txt=create("span","collection-app-text");const name=create("a","",a.name+" ↗");name.href=a.url;name.target="_blank";name.rel="noopener noreferrer";txt.append(name,create("small","",a.reason));item.append(txt);details.append(item);}list.append(details);
    }
    if(!list.children.length)list.append(create("p","collection-empty",q?"No matching apps.":"This collection has no published apps yet."));
    refreshFooter();list.scrollTop=position;focusRestore(focusKey);
  }
  async function open(){
    const n=++revision;
    platform=$("panel").dataset.activePlatform;dialog.dataset.platform=platform;const emblem=$("collection-emblem");emblem.replaceChildren(svg(platform==="ios"?"apps":platform==="android"?"install":"display"));
    $("collection-title").textContent=platform==="ios"?"Explore iOS Collection":"Customize "+labels[platform]+" collection";
    $("collection-subtitle").textContent=platform==="ios"?"One curated source, ready for your app manager.":"Build a personal collection from the apps you need.";
    iosView=null;clearSearch.hidden=true;if(platform==="ios"){iosEmblem();iosCloseArt();}else closeButton.replaceChildren(originalClose.cloneNode(true));dialog.classList.remove("ios-is-filtered","ios-closing");data=null;rows=[];selected=new Set();pending=[];notes={};list.replaceChildren(create("p","collection-empty","Loading collection…"));footer.replaceChildren();
    search.value="";$("collection-share").hidden=true;$("collection-message").textContent="";$("collection-count").textContent="";$("collection-meter").style.width="0%";
    $("collection-select-all").hidden=true;$("collection-clear").hidden=true;
    if(!dialog.open)dialog.showModal();
    try{
      const [source,availability]=await Promise.all([fetch("sources/"+keys[platform]+".json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Collection unavailable");return r.json();}),getMeta()]);
      if(n!==revision||!dialog.open)return;
      if(!Array.isArray(source.apps))throw Error("Invalid collection");
      data=source;
      const meta=availability[platform]||{};
      rows=rowsFor(data,platform,meta);pending=meta.pending||[];notes=meta.notes||{};
      selected=defaults();
      if(platform!=="ios"){
        const params=new URLSearchParams(location.search);
        const shared=params.get("v")==="1"&&location.hash==="#"+platform?params.get("pick"):null;
        let stored=null;try{stored=localStorage.getItem(storageKey());}catch{}
        selected=decodePick(shared??stored,rows)??selected;
      }
      groupsOpen=new Set();
      render();
    }catch(error){if(n===revision){list.replaceChildren(create("p","collection-empty",error.message));}}
  }
  trigger.addEventListener("click",open);
  closeButton.addEventListener("click",()=>{
    if(platform!=="ios"||reduceMotion.matches){dialog.close();return;}
    if(dialog.classList.contains("ios-closing"))return;
    captureCloseFrame("burst");
    const paths=freezeCloseCracks(),chips=freezeCloseChips();
    closeButton.classList.remove("ios-close-striking","ios-close-healing");
    dialog.classList.add("ios-closing");releaseCloseCracks(paths);releaseCloseChips(chips);const n=revision;
    setTimeout(()=>{if(dialog.open&&n===revision)dialog.close();},340);
  });
  dialog.addEventListener("click",e=>{if(e.target!==dialog)return;if(platform!=="ios"){dialog.close();return;}const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener("close",()=>{dialog.classList.remove("ios-closing");closeButton.classList.remove("ios-close-striking","ios-close-healing");revision++;trigger.focus({preventScroll:true});});
  search.addEventListener("input",()=>{if(data)render();});
  $("collection-select-all").addEventListener("click",()=>{if(data){selected=defaults();save();render();}});
  $("collection-clear").addEventListener("click",()=>{if(data){selected=new Set();save();render();}});
  const updateTrigger=()=>{trigger.querySelector(".collection-trigger-label").textContent=$("panel").dataset.activePlatform==="ios"?"Explore collection":"Customize collection";};
  new MutationObserver(updateTrigger).observe($("panel"),{attributes:true,attributeFilter:["data-active-platform"]});
  updateTrigger();
  if(new URLSearchParams(location.search).get("v")==="1"&&new URLSearchParams(location.search).has("pick"))requestAnimationFrame(open);
})();
