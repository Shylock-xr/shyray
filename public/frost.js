(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
  const load = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem("shyray." + key) ?? JSON.stringify(fallback)); }
    catch { return fallback; }
  };
  const save = (key, value) => {
    try { localStorage.setItem("shyray." + key, JSON.stringify(value)); return true; }
    catch { return false; }
  };
  let timer;
  function toast(text) {
    const notice = $(".sky-toast");
    if (!notice) return;
    clearTimeout(timer);
    notice.textContent = text;
    notice.classList.add("show");
    timer = setTimeout(() => notice.classList.remove("show"), 2100);
  }
  let effects = load("effects",true);
  function setEffects() {
    const enabled = effects && !pref.matches;
    document.documentElement.dataset.fx = enabled ? "on" : "off";
    $("button[data-fx]")?.setAttribute("aria-pressed",String(enabled));
  }
  setEffects();
  pref.addEventListener?.("change",setEffects);
  const fxOn=()=>document.documentElement.dataset.fx==="on";
  const reducedScroll=()=>fxOn()?"smooth":"instant";
  const goTop=()=>window.scrollTo({top:0,behavior:reducedScroll()});
  const nav = $("#main-nav"), menu=$("[data-menu]");
  function setMenu(open){
    nav?.classList.toggle("is-open",open);
    menu?.setAttribute("aria-expanded",String(open));
  }
  function move(){
    const height = document.documentElement.scrollHeight - innerHeight;
    const progress = Math.max(0, Math.min(1,scrollY/Math.max(1,height)));
    const enabled=!$(".journal-home") && height>100;
    $(".reading-line")?.style.setProperty("--read",String(enabled?progress:0));
    const up=$("[data-up]");
    if(up) up.hidden=scrollY<440;
  }
  let frame=0;
  function queueMove(){
    if(frame)return;
    frame=requestAnimationFrame(()=>{frame=0;move()});
  }
  window.addEventListener("scroll",queueMove,{passive:true});
  window.addEventListener("resize",queueMove);
  // Failures can occur before this deferred script starts. Handle both those
  // and later failures when a lazy card comes into view on another page.
  function recoverImage(img){
    if(!(img instanceof HTMLImageElement)||img.dataset.original||img.dataset.retrying)return;
    const url=img.currentSrc||img.src;
    if(!url||new URL(url).origin!==location.origin)return;
    const attempt=Number(img.dataset.attempt||0);
    const fallback=img.dataset.fallback;
    if(attempt>=2){
      img.hidden=true;
      const note=$(".image-message",img.parentElement);
      if(note)note.hidden=false;
      return;
    }
    img.dataset.attempt=String(attempt+1);
    img.dataset.retrying="true";
    setTimeout(()=>{
      delete img.dataset.retrying;
      if(!img.isConnected||img.naturalWidth)return;
      const next=new URL(attempt===1&&fallback?fallback:url,location.href);
      next.searchParams.set("retry",String(attempt+1));
      img.removeAttribute("srcset");
      img.src=next.href;
    },attempt===0?400:1500);
  }
  document.addEventListener("error",e=>recoverImage(e.target),true);
  for(const img of document.images)if(img.complete&&!img.naturalWidth)recoverImage(img);

  // Do not fetch the large, full-resolution figures in closed dialogs.
  // Keep a decoded preview on screen while the original is in flight.
  async function loadFigure(viewer,trigger){
    const img=$("[data-original]",viewer), note=$(".image-message",viewer);
    if(img.dataset.ready||img.dataset.pending)return;
    img.dataset.pending="true";
    const preview=$("img",trigger);
    if(preview?.naturalWidth){
      img.src=preview.currentSrc;
      img.hidden=false;
    }
    note.hidden=false;
    note.textContent="Loading full resolution…";
    for(const path of [img.dataset.original,img.dataset.original+"&retry=1",img.dataset.fallback]){
      const request=new Image();
      request.src=path;
      try{
        await request.decode();
        img.src=path;
        img.hidden=false;
        delete img.dataset.pending;
        if(path===img.dataset.fallback){
          note.textContent="Showing a preview. The original is available in the paper.";
        }else{
          img.dataset.ready="true";
          note.hidden=true;
        }
        return;
      }catch{ /* Try another source before falling back to the paper link. */ }
    }
    delete img.dataset.pending;
    note.textContent="Full image unavailable. Use “View in paper” below.";
  }
  function scaleFigure(viewer,zoom){
    viewer.classList.toggle("magnified",zoom);
    const control=$("[data-magnify]",viewer);
    control.setAttribute("aria-pressed",String(zoom));
    control.title=zoom?"Zoom out":"Zoom in";
    control.setAttribute("aria-label",control.title);
    $(".diagram-full",viewer).scrollTo(0,0);
  }
  document.addEventListener("click",e=>{
    const zoom=e.target.closest("[data-magnify],.diagram-full img");
    if(zoom){
      const viewer=zoom.closest(".diagram-viewer");
      scaleFigure(viewer,!viewer.classList.contains("magnified"));
      return;
    }
    const trigger=e.target.closest("[data-zoom-figure]");
    if(trigger){
      const viewer=trigger.closest(".paper-card,.prose")?.querySelector(".diagram-viewer");
      if(viewer&&!viewer.open){
        viewer.showModal();
        scaleFigure(viewer,false);
        loadFigure(viewer,trigger);
      }
      return;
    }
    if(e.target.matches("dialog.diagram-viewer")){e.target.close();return;}
    if(e.target.closest("[data-menu]")) setMenu(!nav?.classList.contains("is-open"));
    else setMenu(false);
    if(e.target.closest("[data-up]"))goTop();
    if(e.target.closest("button[data-fx]")){
      if(pref.matches){toast("Reduced motion is enabled on this device.");return;}
      effects=!effects;save("effects",effects);setEffects();
      toast(effects?"Visual effects on":"Visual effects off");
    }
  });
  document.addEventListener("pointerdown",e=>{
    if(!fxOn()||e.button!==0||!e.isPrimary||e.target.closest("input,select,textarea,dialog,pre,[contenteditable]")) return;
    const dot=document.createElement("div");
    dot.className="ice-burst";dot.setAttribute("aria-hidden","true");
    dot.style.left=e.clientX+"px";dot.style.top=e.clientY+"px";
    dot.append(document.createElement("b"));
    const pale=!!e.target.closest(".winter,.art-frame") || document.documentElement.dataset.theme==="dark";
    const palette=pale?["#fff","#acdfff","#ffdb8b"]:["#4c8fce","#91bce5","#dd983e"];
    for(let i=0;i<10;i++){
      const p=document.createElement("i"), a=i*Math.PI*.2+Math.random()*.33, r=24+Math.random()*40;
      p.style.setProperty("--dx",Math.cos(a)*r+"px");
      p.style.setProperty("--dy",Math.sin(a)*r-9+"px");
      p.style.setProperty("--sz",6+Math.random()*8+"px");
      p.style.color=palette[i%3];dot.append(p);
    }
    document.body.append(dot);setTimeout(()=>dot.remove(),820);
  },{passive:true});
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape")setMenu(false);
    if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.isComposing||
      e.target.closest("input,textarea,select,dialog,[contenteditable],pagefind-modal"))return;
    if(e.key==="/" && $("#local-find")){
      e.preventDefault();$("#local-find").focus();
    }
  });
  const stored=load("saved",[]);
  const saved = new Set(Array.isArray(stored)?stored:[]);
  let state={term:"",topic:"",day:"",onlySaved:false,month:null,page:0};
  const dtShort=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  const dateKey=d=>d.toISOString().slice(0,10);
  const dateFor=s=>new Date(s+"T00:00:00Z");
  function mount(){
    move();
    const home=$(".journal-home");
    if(!home || home.dataset.ready)return;
    home.dataset.ready="true";
    const input=$("#local-find",home);
    const cards=$$("[data-story]",home);
    const pager=$("[data-pager]",home);
    const pageSize=8;
    let matches=[];
    const dates=new Map();
    for(const c of cards)dates.set(c.dataset.day,(dates.get(c.dataset.day)||0)+1);
    const latest=cards[0]?.dataset.day;
    const now=new Date(), today=dateKey(new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())));
    const days=$(".month-days",home);
    const monthFor=day=>{const d=dateFor(day);return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1))};
    if(!state.month)state.month=monthFor(latest||today);
    input.value=state.term;
    const jump=()=>$("#articles",home).scrollIntoView({behavior:reducedScroll(),block:"start"});
    function drawCalendar(){
      const month=state.month;
      $("[data-month]",home).textContent=month.toLocaleString("en-US",{timeZone:"UTC",month:"long",year:"numeric"});
      days.replaceChildren();
      const offset=(month.getUTCDay()+6)%7;
      for(let i=0;i<offset;i++)days.append(document.createElement("span"));
      const d=new Date(month);
      while(d.getUTCMonth()===month.getUTCMonth()){
        const key=dateKey(d),count=dates.get(key);
        const el=document.createElement(count?"button":"span");
        el.textContent=String(d.getUTCDate());
        if(count){
          el.type="button";el.dataset.date=key;
          el.title=dtShort.format(d)+" · "+count+(count===1?" article":" articles");
          el.setAttribute("aria-label",el.title);
          el.setAttribute("aria-pressed",String(state.day===key));
        }
        if(today===key){el.classList.add("today");el.setAttribute("aria-current","date")}
        days.append(el);
        d.setUTCDate(d.getUTCDate()+1);
      }
    }
    function redraw(animate=false,keepPage=false){
      if(!keepPage)state.page=0;
      const words=state.term.toLowerCase().trim().split(/\s+/).filter(Boolean);
      matches=[];
      const filtered=words.length || state.topic || state.day || state.onlySaved;
      for(const card of cards){
        const data=card.dataset, bookmarked=saved.has(data.story);
        const b=$("[data-save]",card);
        b.setAttribute("aria-pressed",String(bookmarked));
        b.title=bookmarked?"Remove from saved":"Save article";
        b.setAttribute("aria-label",(bookmarked?"Unsave ":"Save ")+$("h3",card).textContent);
        const matched=(!state.onlySaved||bookmarked)&&(!state.day||data.day===state.day)&&
          (!state.topic||data.tags.split(" ").includes(state.topic))&&words.every(k=>data.query.includes(k));
        card.hidden=!matched;
        if(matched)matches.push(card);
      }
      const count=matches.length, pages=Math.ceil(count/pageSize);
      state.page=Math.max(0,Math.min(state.page,pages-1));
      const start=state.page*pageSize;
      matches.forEach((card,index)=>{
        card.hidden=index<start||index>=start+pageSize;
        const cover=$(".diagram-tile img",card);
        if(cover&&!card.hidden)cover.loading="eager";
        if(animate&&!card.hidden&&fxOn()&&card.animate)
          card.animate([{opacity:.25,transform:"translateY(8px)"},{opacity:1,transform:"translateY(0)"}],
            {duration:260,delay:Math.min((index-start)*35,175),easing:"ease-out"});
      });
      pager.hidden=pages<2;
      $("[data-page-info]",pager).textContent=(start+1)+"–"+Math.min(count,start+pageSize)+" of "+count;
      $('[data-step="-1"]',pager).disabled=!state.page;
      $('[data-step="1"]',pager).disabled=state.page>=pages-1;
      const total=cards.filter(c=>saved.has(c.dataset.story)).length;
      $("[data-count]",home).textContent=String(total);
      $("[data-saved-filter]",home).setAttribute("aria-pressed",String(state.onlySaved));
      $("[data-clear]",home).hidden=!input.value;
      for(const t of $$("[data-topic]",home))t.setAttribute("aria-pressed",String(t.dataset.topic===state.topic));
      for(const d of $$("[data-date]",home))d.setAttribute("aria-pressed",String(d.dataset.date===state.day));
      const info=$(".filter-note",home);
      info.hidden=!filtered;
      $("span",info).textContent=[count===1?"1 article":count+" articles",$('[data-topic][aria-pressed="true"]',home)?.textContent,state.day?dtShort.format(dateFor(state.day)):""].filter(Boolean).join(" · ");
      $("#feed-title",home).textContent=state.onlySaved?"Saved articles":filtered?"Articles":"Latest articles";
      const empty=$(".nothing",home);
      empty.hidden=count>0;
      const noneSaved=state.onlySaved&&!total;
      $("h3",empty).textContent=noneSaved?"Your reading list is empty":"No matching articles";
      $("p",empty).textContent=noneSaved?"Select the bookmark on an article to keep it in this browser.":"Try another keyword or clear the active filters.";
      queueMove();
    }
    const clear=()=>{state.topic="";state.day="";state.onlySaved=false;state.term="";input.value=""};
    input.addEventListener("input",()=>{state.term=input.value;redraw()});
    input.addEventListener("keydown",e=>{
      if(e.key==="Enter"){e.preventDefault();jump();$(".paper-card:not([hidden]) a",home)?.focus({preventScroll:true})}
    });
    home.addEventListener("click",e=>{
      const b=e.target.closest("button");if(!b)return;
      const v=b.dataset;
      if(v.step){
        state.page+=Number(v.step);
        redraw(true,true);
        jump();
        $(".paper-card:not([hidden]) .article-open",home)?.focus({preventScroll:true});
      }else if("shuffle" in v){
        const pool=matches.length?matches:cards;
        if(pool.length)$("a.article-open",pool[Math.floor(Math.random()*pool.length)]).click();
      }else if(v.save){
        const was=saved.has(v.save);
        if(was)saved.delete(v.save);else saved.add(v.save);
        const stored=save("saved",[...saved]);
        toast(was?"Removed from saved":stored?"Saved in this browser":"Saved for this session");
        redraw(false,true);
      }else if("savedFilter" in v){state.onlySaved=!state.onlySaved;redraw(true)}
      else if("clear" in v){state.term="";input.value="";redraw(true);input.focus()}
      else if("resetAll" in v){clear();redraw(true)}
      else if(v.topic){state.topic=state.topic===v.topic?"":v.topic;redraw(true);jump()}
      else if(v.monthShift){state.month.setUTCMonth(state.month.getUTCMonth()+Number(v.monthShift));drawCalendar()}
      else if(v.date){state.day=state.day===v.date?"":v.date;redraw(true);jump()}
      else if("recent" in v&&latest){clear();state.day=latest;state.month=monthFor(latest);drawCalendar();redraw(true);jump()}
    });
    drawCalendar();redraw(false,true);
    if (fxOn() && home.animate) {
      $$(".winter-copy,.finder,.bio,.feedtop,.paper-card:not([hidden]),sky-player",home).forEach((el,i)=>{
        if(!el.animate || el.getBoundingClientRect().top>innerHeight+100)return;
        el.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}],
          {duration:480,delay:Math.min(35*i,160),easing:"cubic-bezier(.19,.7,.27,1)",fill:"backwards"});
      });
    }
  }
  document.addEventListener("journal:page",mount);
  window.addEventListener("pageshow",move);
  mount();
})();
