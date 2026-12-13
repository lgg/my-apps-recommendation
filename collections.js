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
  if(typeof module!=="undefined"&&module.exports)module.exports={rowsFor,selectKeys,filtered,decodePick,pickString,androidUri};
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
    media:'<rect x="3" y="5" width="18" height="14" rx="4" fill="currentColor" fill-opacity=".09"/><path class="ios-art-motion" d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/><path d="M5 8h2m10 8h2" opacity=".55"/>',
    install:'<path d="M5 10 12 6l7 4v8l-7 4-7-4z" fill="currentColor" fill-opacity=".1"/><path d="m5 10 7 4 7-4M12 14v8" opacity=".55"/><path class="ios-art-motion" d="M12 2v8m-3-3 3 3 3-3" stroke-width="1.8"/>',
    devices:'<rect x="2.5" y="4" width="15" height="11" rx="2.3" fill="currentColor" fill-opacity=".09"/><path d="M7 19h6m-3-4v4"/><g class="ios-art-motion"><rect x="15" y="9" width="6.5" height="12" rx="2" fill="#222831"/><path d="M17.5 18.5h1.5"/></g>',
    utilities:'<path d="M4 6h16M4 12h16M4 18h16" opacity=".65"/><g class="ios-art-motion" fill="#25292d"><circle cx="9" cy="6" r="2.7"/><circle cx="15" cy="12" r="2.7"/><circle cx="8" cy="18" r="2.7"/></g>',
    code:'<rect x="2.5" y="4.5" width="19" height="15" rx="3.5" fill="currentColor" fill-opacity=".08"/><path d="M3 8h18" opacity=".5"/><g class="ios-art-motion"><path d="m8 11-2.5 2.5L8 16m8-5 2.5 2.5L16 16m-3-5.5-2 6" stroke-width="1.6"/></g>',
    info:'<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".06"/><g class="ios-art-motion"><path d="M12 11v5"/><circle cx="12" cy="7.5" r=".8" fill="currentColor" stroke="none"/></g>'
  };
  function iosCategoryKind(name){return /^utilities$/i.test(name)?"utilities":kindFor(name);}
  function iosIcon(kind){
    const el=svg(kind,"ios-category-art");if(iosArt[kind])el.innerHTML=iosArt[kind];return el;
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
    art.innerHTML='<defs><linearGradient id="ios-close-metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f2f5fc"/><stop offset=".5" stop-color="#b9c9dd"/><stop offset="1" stop-color="#78889e"/></linearGradient></defs><g class="ios-close-orbit"><circle cx="18" cy="18" r="13" pathLength="1" fill="none" stroke="#adbed7" stroke-width=".8" stroke-dasharray=".19 .81" stroke-linecap="round"/><circle cx="18" cy="18" r="10.8" pathLength="1" fill="none" stroke="#d7e5f7" stroke-width=".6" stroke-dasharray=".12 .88" stroke-dashoffset="-.5"/></g><g class="ios-close-cross" fill="none" stroke-linecap="round"><path class="ios-close-arm arm-a" d="M11 11 25 25" stroke="#526072" stroke-width="4.3"/><path class="ios-close-arm arm-b" d="M25 11 11 25" stroke="#526072" stroke-width="4.3"/><path class="ios-close-arm arm-a" d="M11 10.7 25 24.7" stroke="url(#ios-close-metal)" stroke-width="2.55"/><path class="ios-close-arm arm-b" d="M25 10.7 11 24.7" stroke="url(#ios-close-metal)" stroke-width="2.55"/></g><g class="ios-close-flare" fill="#dbe9fc" stroke="none"><path d="m28 6 .8 2.2L31 9l-2.2.8L28 12l-.8-2.2L25 9l2.2-.8z"/><circle cx="7" cy="26" r="1"/></g>';
    closeButton.replaceChildren(art);
  }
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
  function iosApp(row){
    const a=row.app,item=create("div","collection-app"),label=create("div","collection-app-label");
    const icon=create("span","collection-app-icon",a.name.trim().slice(0,1).toUpperCase());
    if(a.iconURL?.startsWith("https://")){const image=create("img");image.alt="";image.loading="lazy";image.referrerPolicy="no-referrer";image.src=a.iconURL;image.addEventListener("error",()=>image.remove());icon.append(image);}
    const content=create("span","collection-app-text");content.append(create("strong","",a.name));
    const note=notes[a.name]||{},sub=note.note||a.versions?.[0]?.version||a.version||"";
    if(sub)content.append(create("small","",sub));label.append(icon,content);item.append(label);
    if(note.store){const link=create("a","collection-store","Play Store ↗");link.href=note.store;link.target="_blank";link.rel="noopener noreferrer";item.append(link);}
    return item;
  }
  function buildIosView(){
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
        let item,a;if(unavailable){a=row;item=create("div","collection-app");const txt=create("span","collection-app-text"),link=create("a","",a.name+" ↗");link.href=a.url;link.target="_blank";link.rel="noopener noreferrer";txt.append(link,create("small","",a.reason));item.append(txt);}
        else{a=row.app;item=iosApp(row);}
        inner.append(item);return {item,key:[a.name,name,a.bundleIdentifier||""].join(" ").toLowerCase()};
      });
      const entry={name,section,toggle,count,panel,records,unavailable};entries.push(entry);list.append(section);
      toggle.addEventListener("click",()=>{const set=iosView.query?iosView.searchClosed:groupsOpen;if(set.has(name))set.delete(name);else set.add(name);updateIosView();});
    }
    const empty=create("p","collection-empty","No matching apps.");empty.hidden=true;list.append(empty);
    iosView={entries,empty,query:"",searchClosed:new Set()};
    refreshFooter();
  }
  function updateIosView(){
    const q=search.value.trim().toLowerCase(),changed=q!==iosView.query;
    if(changed){iosView.query=q;iosView.searchClosed.clear();list.scrollTop=0;}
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
    const status=$("collection-count"),number=create("strong","ios-match-number",String(installed)),label=create("span","ios-match-label",q?" of "+rows.length+" apps":" apps available");
    status.replaceChildren(number,label);
    if(q&&unavailable)status.append(create("span","ios-match-unavailable"," · "+unavailable+" unavailable"));
    $("collection-meter").style.width=(rows.length?100*installed/rows.length:0)+"%";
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
    dialog.classList.add("ios-closing");const n=revision;
    setTimeout(()=>{if(dialog.open&&n===revision)dialog.close();},185);
  });
  dialog.addEventListener("click",e=>{if(e.target!==dialog)return;if(platform!=="ios"){dialog.close();return;}const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
  dialog.addEventListener("close",()=>{dialog.classList.remove("ios-closing");revision++;trigger.focus({preventScroll:true});});
  search.addEventListener("input",()=>{if(data)render();});
  $("collection-select-all").addEventListener("click",()=>{if(data){selected=defaults();save();render();}});
  $("collection-clear").addEventListener("click",()=>{if(data){selected=new Set();save();render();}});
  const updateTrigger=()=>{trigger.querySelector(".collection-trigger-label").textContent=$("panel").dataset.activePlatform==="ios"?"Explore collection":"Customize collection";};
  new MutationObserver(updateTrigger).observe($("panel"),{attributes:true,attributeFilter:["data-active-platform"]});
  updateTrigger();
  if(new URLSearchParams(location.search).get("v")==="1"&&new URLSearchParams(location.search).has("pick"))requestAnimationFrame(open);
})();
