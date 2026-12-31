import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { Markdown } from '@tiptap/markdown'
import { TableKit } from '@tiptap/extension-table'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import TaskItem from '@tiptap/extension-task-item'
import TaskList from '@tiptap/extension-task-list'

const q = (sel, parent = document) => parent.querySelector(sel)
const qa = (sel, parent = document) => [...parent.querySelectorAll(sel)]
const node = (tag, cls = '', text = '') => {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  el.textContent = text
  return el
}
const icons = {
  edit:'M15 5l4 4M4 20l5-1 12-12-4-4L5 15z',
  add:'M12 5v14M5 12h14', back:'M20 12H4m7 7-7-7 7-7', close:'M6 6l12 12M18 6 6 18',
  library:'M4 4v16M8 4v16m5-15 4-1 4 15-4 1z', lock:'M6 10h12v11H6zM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  image:'M4 4h16v16H4zM4 17l5-5 4 4 3-3 4 4M14 9a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0',
  undo:'M4 11l5-5m-5 5 5 5m-5-5h10q6 0 6 7',redo:'M20 11l-5-5m5 5-5 5m5-5H10q-6 0-6 7',
  link:'M9 15l6-6m-4-2 3-3a4.3 4.3 0 1 1 6 6l-3 3m-4 4-3 3a4.3 4.3 0 1 1-6-6l3-3',
  quote:'M4 11h6v7H4v-7q0-4 5-5m5 5h6v7h-6v-7q0-4 5-5',
  bullet:'M4 6h.3M4 12h.3M4 18h.3M9 6h11M9 12h11M9 18h11',
  ordered:'M4 4h1v5M4 14a1.5 1.5 0 1 1 2.7 1L4 19h3M10 6h10M10 12h10M10 18h10',
  code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16', block:'M3 4h18v16H3zM7 9l3 3-3 3m6 0h4',
  table:'M3 4h18v16H3zM3 10h18M3 15h18M9 10v10m6-10v10',
  eye:'M2 12q10-15 20 0-10 15-20 0M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  done:'M4 12l5 5L20 6', note:'M5 3h14v14l-4 4H5zm10 18v-5h4M9 8h6m-6 4h4',
  projects:'M3 7V5h7l2 3h9v12H3z', logout:'M10 4H4v16h6M9 12h12m-5-5 5 5-5 5', publish:'M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4',
}
const icon = key => '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>'
const btn = (key,label,cls='')=> {
  const el = node('button','dw-btn '+cls)
  el.type = 'button'
  el.title=label
  el.setAttribute('aria-label',label)
  if (key) el.innerHTML = icon(key)
  if (!cls.includes('icon-only')) el.append(node('span','',label))
  return el
}
const modal = cls => {
  const d=node('dialog','dw '+cls)
  d.lang='zh-CN'
  document.body.append(d)
  return d
}
let toastTimer
const toast = (text,parent=document.body)=>{
  let t=q('#dw-toast')
  if (!t) { t=node('div'); t.id='dw-toast'; t.role='status' }
  parent.append(t); t.textContent=text
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>t.remove(),3600)
}
let token=q('meta[name="desk-token"]').content
const loginMessage='登录已失效。请在新标签页登录，再回到这里重试。'
async function api(route, id, payload, retry=true) {
  const url='/api/desk/'+route+(id?'?id='+encodeURIComponent(id):'')
  const headers={'X-Desk-Token':token}
  const request={headers,cache:'no-store',mode:'same-origin',redirect:'error'}
  if (payload !== undefined) {
    request.method='POST'
    const image=payload instanceof File
    headers['Content-Type']=image?payload.type:'application/json'
    request.body=image?payload:JSON.stringify(payload)
  }
  let response
  try {response=await fetch(url,request)}
  catch {throw new Error('网络连接失败，请检查网络后重试。')}
  if(response.status===401||response.status===403){
    // A second tab can log back in without losing edits in this one.
    if(retry){
      const session=await fetch('/api/desk/session',{cache:'no-store'}).then(r=>r.json()).catch(()=>null)
      if(session?.authenticated&&session.token&&session.token!==token){
        token=session.token
        return api(route,id,payload,false)
      }
    }
    throw Object.assign(new Error(loginMessage),{status:response.status})
  }
  if (!response.ok) {
    const problem=await response.json().catch(()=>({}))
    throw Object.assign(new Error(problem.error || '操作未完成，请重试。'),{status:response.status})
  }
  return route==='export'?response.text():response.json()
}

const kinds={posts:'文章',notes:'笔记',projects:'项目',profile:'个人简介'}
const path=location.pathname.replace(/^\/|\/(index\.html)?$/g,'')
const params=new URLSearchParams(location.search)
const here=path==='about'?'profile/about':/^(posts|notes|projects)\/[\w-]+$/.test(path)?path:null
const draftParam=params.get('draft')||''
const current=here||(!path&&/^(posts|notes|projects)\/local-[\da-f-]{36}$/.test(draftParam)?draftParam:null)
const kind=id=>id.split('/')[0]
const urlFor=(row,edit=false)=>{
  const u=new URL('/',location.origin)
  if(row.original) u.pathname=row.id==='profile/about'?'/about/':'/'+row.id+'/'
  else u.searchParams.set('draft',row.id)
  if(edit) u.searchParams.set('edit','1')
  return u.toString()
}
function navigate(url) {
  if (url===location.href) location.reload()
  else location.assign(url)
}
function localLink(s) {
  return /^(?:https?:\/\/|mailto:|\/(?!\/)|#)/i.test(s) && !/[\u0000-\u001f\\]/.test(s)
}
function editorOptions(element, content, editable) {
  return {
    element, content, contentType:'markdown', editable,
    extensions:[
      StarterKit.configure({trailingNode:false,underline:false,link:{
        openOnClick:!editable,autolink:false,linkOnPaste:false,isAllowedUri:localLink,
        HTMLAttributes:{target:'_blank',rel:'noopener noreferrer'}
      }}),
      Markdown.configure({markedOptions:{gfm:true}}),
      TableKit, TaskList, TaskItem.configure({nested:true}),
      Image.configure({inline:true,HTMLAttributes:{referrerpolicy:'no-referrer'}}),
      Placeholder.configure({placeholder:'写下想法，或粘贴一段文字…'}),
    ],
    editorProps:{attributes:{class:'dw-content', 'aria-label':'正文',role:'textbox','aria-multiline':'true',spellcheck:'false'}}
  }
}
const rail=node('div','dw dw-rail')
rail.lang='zh-CN'
rail.innerHTML='<div class="dw-strip"><span class="dw-access">'+icon('lock')+'<span>仅你可见</span></span></div>'
const strip=q('.dw-strip',rail)
q('#main').before(rail)
const libraryBtn=btn('library','写作台')
const composeBtn=btn('add','新建')
strip.append(libraryBtn,composeBtn)
const library=modal('dw-library')
library.setAttribute('aria-label','写作台')
library.innerHTML='<div class="dw-libhead"><h2>写作台</h2></div><p>草稿自动保存到云端，仅你可见。点「更新网站」并确认后才会公开。</p><div class="dw-new"></div><input type="search" class="dw-search" placeholder="搜索标题、标签，或粘贴博客文章链接" aria-label="搜索文稿"><div class="dw-tabs"></div><div class="dw-items"></div><div class="dw-foot"></div>'
const closeLib=btn('close','关闭写作台','icon-only')
q('.dw-libhead',library).append(closeLib)
closeLib.onclick=()=>library.close()
library.onclick=e=>{if(e.target===library && e.clientX < library.getBoundingClientRect().left)library.close()}
const libSearch=q('.dw-search',library)
let records=[], tab='all', activeDoc
function listView(){
  const list=q('.dw-items',library)
  list.replaceChildren()
  const query=libSearch.value.trim().toLowerCase()
  for (const button of qa('.dw-tabs button',library)) button.setAttribute('aria-pressed',String(tab===button.dataset.tab))
  for (const row of records) {
    if(tab==='draft'?!row.draft:tab!=='all'&&kind(row.id)!==tab) continue
    if(query && ![row.title,row.description,row.id,...row.labels].join(' ').toLowerCase().includes(query) &&
       !(query.startsWith('http')&&query.includes('/'+row.id+'/'))) continue
    const link=node('button','dw-item')
    const meta=node('span','dw-sub',kinds[kind(row.id)])
    if(row.draft){
      meta.prepend(node('b','','草稿'))
      meta.append(' · '+new Date(row.modified).toLocaleString('zh-CN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}))
    }
    link.append(meta,node('strong','',row.title||'无标题'+kinds[kind(row.id)]))
    link.onclick=()=>navigate(urlFor(row,true))
    list.append(link)
  }
  if(!list.childElementCount)list.append(node('p','dw-empty',tab==='draft'&&!query?'还没有私密草稿。试试新建一篇笔记。':'没有匹配的文稿。'))
}
for (const [key,label] of Object.entries({all:'全部',draft:'草稿',...kinds})){
  const b=btn('',label)
  b.dataset.tab=key;b.onclick=()=>{tab=key;listView()}
  q('.dw-tabs',library).append(b)
}
libSearch.oninput=listView
async function syncList(){
  records=await api('list')
  const n=records.filter(r=>r.draft).length
  q('span',libraryBtn).textContent=n?'写作台 · '+n:'写作台'
  q('[data-tab="draft"] span',library).textContent='草稿 '+n
}
const showLibrary=async()=>{
  libSearch.value='';tab='all';library.showModal();libSearch.focus()
  try{await syncList();listView()}catch(e){q('.dw-items',library).textContent=e.message}
}
libraryBtn.onclick=showLibrary
const logout=btn('logout','退出登录','dw-logout')
q('.dw-foot',library).append(logout)
function leaveDesk(){
  try{localStorage.removeItem('shyray.owner')}catch{}
  location.replace(location.pathname)
}
logout.onclick=async()=>{
  logout.disabled=true
  try{
    await api('logout',null,{})
    leaveDesk()
  }catch(e){
    if(e.status===401)leaveDesk()
    else{logout.disabled=false;toast(e.message,library)}
  }
}
function newDoc(group) {
  library.close()
  openEditor({id:group+'/local-'+crypto.randomUUID(),title:'',description:'',labels:[],body:'',revision:'',draft:false,original:false})
}
const createPopover=modal('dw-create')
createPopover.setAttribute('aria-label','新建文稿')
createPopover.innerHTML='<div class="dw-libhead"><h2>新建私密草稿</h2></div><div class="dw-new"></div>'
const closeCreate=btn('close','取消新建','icon-only')
q('.dw-libhead',createPopover).append(closeCreate)
closeCreate.onclick=()=>createPopover.close()
composeBtn.onclick=()=>createPopover.showModal()
for(const parent of [library,createPopover]){
  for (const [group,shape] of Object.entries({posts:'edit',notes:'note',projects:'projects'})){
    const b=btn(shape,(group==='projects'?'新':'写')+kinds[group])
    b.onclick=()=>{createPopover.close();newDoc(group)}
    q('.dw-new',parent).append(b)
  }
}

function mountDraft(doc) {
  const title=doc.title||'无标题'+kinds[kind(doc.id)]
  // Keep unpublished titles out of browser history and synced tabs.
  document.title='私密草稿 · '+kinds[kind(doc.id)]
  const main=q('#main')
  if(doc.id==='profile/about'){
    q('.identity h1',main).textContent=title
    q('.intro > p',main).textContent=doc.description
    return
  }
  if(!doc.original) {
    main.innerHTML='<article><div class="dw-newhead"><small></small><h1 class="title"></h1><p></p></div><div class="prose max-w-none"></div></article>'
    q('.dw-newhead small',main).textContent='私密草稿 / '+kinds[kind(doc.id)]
    q('.dw-newhead p',main).textContent=doc.description
  }
  q('h1',main).textContent=title
  const labelArea=q('#blog-hero [data-pagefind-filter]',main)?.closest('div')||q('.stack',main)
  if(labelArea)labelArea.textContent=doc.labels.join(' · ')
  if(q('article > p.my-5',main))q('article > p.my-5',main).textContent=doc.description
  const prose=q('article .prose',main)
  const keep=qa(':scope > .paper-note, :scope > .diagram-viewer',prose)
  const reader=node('div','dw-reading')
  try{new Editor(editorOptions(reader,doc.body,false))}
  catch{reader.textContent=doc.body;reader.style.whiteSpace='pre-wrap'}
  prose.replaceChildren(reader,...keep)
  const toc=q('details.toc',main)
  if(toc) {
    const headings=qa('h2,h3,h4',reader)
    if(!headings.length)toc.remove()
    else {
      const links=node('ol')
      headings.forEach((h,i)=>{
        h.id='draft-section-'+i
        const a=node('a','',h.textContent)
        a.href='#'+h.id
        const li=node('li');li.append(a);links.append(li)
      })
      q('nav',toc).replaceChildren(links)
    }
  }
}
function updateIndex(){
  for(const row of records.filter(r=>r.draft&&r.original)){
    for(const el of qa('main a[href="/'+row.id+'/"]')) {
      if(!el.matches('.article-open,.story-entry,.story,.cactus-link'))continue
      const title=q('h2,h3',el)||el
      title.textContent=row.title||'无标题'
      title.prepend(node('span','dw-badge','草稿'))
      const desc=q('p',el)
      if(desc)desc.textContent=row.description
      if(kind(row.id)==='notes'){
        const excerpt=el.closest('article')?.querySelector('.prose')
        if(excerpt)api('doc',row.id).then(d=>{excerpt.textContent=d.description||d.body.slice(0,380)}).catch(e=>toast(e.message))
      }
      const card=el.closest('[data-story]')
      if(card) card.dataset.query+=' '+[row.title,row.description,...row.labels].join(' ').toLowerCase()
    }
  }
  const author=records.find(r=>r.draft&&r.id==='profile/about')
  if(author&&q('.bio h2'))q('.bio h2').textContent=author.title
  const draftList=records.filter(r=>r.draft&&!r.original&&(!path||kind(r.id)===path))
  const target=path?q('main .sectionline'):q('.post-rail .feedtop')
  if(!target||!draftList.length)return
  const block=node('aside','dw dw-shelf')
  block.append(node('strong','','私密草稿'))
  for (const r of draftList.slice(0,4)){
    const a=node('a','',r.title||'无标题'+kinds[kind(r.id)])
    a.href=urlFor(r);block.append(a)
  }
  target.after(block)
}
async function boot() {
  await syncList()
  if(!current) {
    updateIndex()
    if(params.has('edit')){
      history.replaceState(null,'',location.pathname)
      await showLibrary()
    }
    return
  }
  activeDoc=await api('doc',current)
  if(!here&&activeDoc.original){
    location.replace(urlFor(activeDoc,params.has('edit')))
    return
  }
  const draft=activeDoc.draft
  const showOriginal=draft&&activeDoc.original&&params.has('original')
  if (draft&&!showOriginal)mountDraft(activeDoc)
  if(draft&&activeDoc.original){
    const compare=btn('',showOriginal?'查看草稿':'查看原文','dw-compare')
    compare.onclick=()=>navigate(urlFor(activeDoc)+(showOriginal?'':'?original=1'))
    strip.append(compare)
  }
  const editBtn=btn('edit',draft?'继续编辑':kind(current)==='profile'?'编辑简介':kind(current)==='posts'?'编辑本文':'编辑'+kinds[kind(current)],'dw-primary')
  strip.append(editBtn)
  q('.dw-access span',strip).textContent=showOriginal?'原文':draft?'私密草稿':'仅你可见'
  editBtn.onclick=async()=>{
    editBtn.disabled=true
    try{openEditor(await api('doc',current))}catch(e){toast(e.message)}
    finally{editBtn.disabled=false}
  }
  if(params.has('edit')){
    history.replaceState(null,'',urlFor(activeDoc))
    openEditor(activeDoc)
  }
}

function openEditor(doc){
  const group=kind(doc.id), profile=group==='profile'
  const panel=modal('dw-editor')
  panel.setAttribute('aria-label','编辑'+kinds[group])
  panel.innerHTML='<div class="dw-top"><div class="dw-left"></div><div class="dw-right"></div></div>'+
    '<div class="dw-scroll"><div class="dw-sheet">'+
    '<div class="dw-mode"></div><textarea class="dw-title" rows="1" maxlength="150"></textarea>'+
    '<textarea class="dw-desc" rows="1"></textarea><input class="dw-labels">'+
    '<div class="dw-controls"><div class="dw-tools"></div><div class="dw-table-actions" hidden></div></div>'+
    '<div class="dw-rich"></div><textarea class="dw-raw" spellcheck="false" aria-label="Markdown 正文" hidden></textarea>'+
    '<div class="dw-lower"></div></div></div><div class="dw-save-footer"><span></span><div></div></div>'
  const $=sel=>q(sel,panel)
  const title=$('.dw-title'),desc=$('.dw-desc'),labels=$('.dw-labels'),raw=$('.dw-raw'),rich=$('.dw-rich')
  const setup=(el,hint,value)=>{
    el.setAttribute('aria-label',hint)
    el.placeholder=hint
    el.value=value
  }
  setup(title,profile?'署名':'标题',doc.title)
  setup(desc,profile?'个人简介':'摘要（可选）',doc.description)
  desc.maxLength=profile?12000:2000
  setup(labels,group==='posts'?'标签，用逗号分隔':'技术栈，用逗号分隔',doc.labels.join(', '))
  labels.hidden=!['posts','projects'].includes(group)
  const back=btn('back','完成','dw-back'),count=node('span','dw-count')
  const state=node('span','dw-state')
  state.setAttribute('role','status')
  const save=btn('done','保存草稿','dw-save')
  const publish=btn('publish','更新网站','dw-primary dw-publish')
  const download=btn('download','导出 Markdown','icon-only')
  const preview=btn('eye','预览')
  const discard=btn('','删除草稿','dw-danger')
  const lock=node('span','dw-scope')
  lock.innerHTML=icon('lock')+'私密草稿 · 仅你可见'
  $('.dw-left').append(back,lock)
  $('.dw-right').append(download,preview,save,publish)
  const login=node('a','dw-source','重新登录 ↗')
  login.href='/?login=1'
  login.target='_blank'
  login.rel='noopener noreferrer'
  login.hidden=true
  $('.dw-save-footer span').replaceWith(state,login)
  $('.dw-save-footer div').append(count)
  const mode=$('.dw-mode')
  mode.append(node('span','dw-type',kinds[group]))
  const richBtn=btn('','富文本'),rawBtn=btn('','Markdown')
  if(!profile)mode.append(richBtn,rawBtn)
  $('.dw-lower').append(discard)
  if(doc.original){
    const source=node('a','dw-source','在新标签页对照原文 ↗')
    source.href=urlFor(doc)+'?original=1'
    source.target='_blank'
    source.rel='noopener noreferrer'
    $('.dw-lower').append(source)
  }
  if(profile){
    desc.classList.add('dw-bio')
    $('.dw-controls').hidden=rich.hidden=preview.hidden=true
  }
  const autosize=el=>{
    el.style.height='auto'
    el.style.height=el.scrollHeight+2+'px'
  }
  const size=()=>{for(const el of [title,desc,raw])if(!el.hidden)autosize(el)}
  let body=doc.body, generation=0, lastSaved=0, timer=0, busy=null, composing=false, uploads=0, closing=false
  let sourceMode=false, previewing=false, editor, originalBody=body
  const feedback=(text,error=false)=>{
    login.hidden=!text.startsWith(loginMessage)
    state.textContent=text
    state.classList.toggle('dw-error',error)
  }
  const numbers=()=>{
    const chars=body.replace(/\s/g,'').length
    count.textContent=profile?desc.value.length+' 字符':chars.toLocaleString('zh-CN')+' 字符'
  }
  const initial=doc.original&&!doc.draft?payload():null
  function updateActions(){
    const valid=title.value.trim()&&(profile?desc.value:body).trim()
    const untouched=initial&&initial.body===body&&initial.description===desc.value&&
      initial.title===title.value.replace(/\n/g,' ')&&JSON.stringify(initial.labels)===JSON.stringify(payload().labels)
    publish.disabled=!!(closing||uploads||composing||!valid||untouched)
    publish.title=!valid?'请先填写'+(profile?'署名和简介':'标题和正文'):untouched?'修改后即可更新网站':'确认后访客就能看到这份内容'
    save.disabled=!!(closing||uploads||composing||(!generation&&!doc.draft))
  }
  const saved=()=>{
    updateActions()
    discard.hidden=!doc.draft
    feedback(doc.draft?'云端已保存 · '+new Date(doc.modified).toLocaleTimeString('zh-CN',{hour12:false})+' · 仅你可见':'修改后自动保存为私密草稿')
  }
  function payload(){
    return {title:title.value.replace(/\n/g,' '),description:desc.value,labels:labels.value.split(/[,，]/).map(s=>s.trim()).filter(Boolean),body,revision:doc.revision}
  }
  function flush(){
    clearTimeout(timer)
    if(busy)return busy
    if(generation===lastSaved)return Promise.resolve(true)
    busy=(async()=>{
      try{
        while(generation!==lastSaved){
          const g=generation
          feedback('保存中…')
          doc=await api('doc',doc.id,payload())
          lastSaved=g
        }
        saved()
        return true
      }catch(e){feedback(e.message+' 可导出当前内容。',true);return false}
      finally{busy=null}
    })()
    return busy
  }
  function changed(){
    generation++
    updateActions()
    numbers()
    feedback('有未保存的修改')
    clearTimeout(timer)
    if(!composing)timer=setTimeout(flush,700)
  }
  function unload(e){
    if(generation!==lastSaved||uploads){e.preventDefault();e.returnValue=true}
  }
  window.addEventListener('beforeunload',unload)
  window.addEventListener('resize',size)
  panel.addEventListener('compositionstart',()=>{composing=true;updateActions();clearTimeout(timer)})
  panel.addEventListener('compositionend',()=>{composing=false;updateActions();if(lastSaved!==generation)timer=setTimeout(flush,600)})
  for(const el of [title,desc,labels])el.oninput=()=>{if(el!==labels)autosize(el);changed()}
  title.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();desc.focus()}
  }
  raw.oninput=()=>{body=raw.value;autosize(raw);changed()}
  function cleanup(){
    clearTimeout(timer)
    window.removeEventListener('beforeunload',unload)
    window.removeEventListener('resize',size)
    editor?.destroy()
    panel.close()
    panel.remove()
  }
  function lockActions(value){
    closing=value
    panel.inert=value
    updateActions()
  }
  async function finish(){
    if(closing||composing)return
    if(uploads)return toast('图片仍在保存，请稍候。',panel)
    lockActions(true)
    if(!await flush()){
      lockActions(false)
      if(!confirm('当前修改还没有保存。确定放弃未保存的部分并离开吗？'))return
      cleanup();location.reload();return
    }
    cleanup()
    if(doc.draft)navigate(urlFor(doc))
  }
  back.onclick=finish
  panel.oncancel=e=>{e.preventDefault();if(closing)return;if(previewing)togglePreview();else finish()}
  save.onclick=async()=>{
    if(await flush())toast('私密草稿已保存，访客看不到修改。',panel)
    else toast(state.textContent,panel)
  }
  publish.onclick=async()=>{
    updateActions()
    if(publish.disabled)return
    if(!confirm('将「'+title.value.trim()+'」更新到网站？确认后所有访客都能看到这份内容。'))return
    lockActions(true)
    try{
      if(!await flush())return
      if(!doc.draft||generation!==lastSaved)throw new Error('请先保存最新草稿。')
      feedback('正在更新网站…')
      const result=await api('publish',doc.id,{revision:doc.revision})
      if(!result.ok||result.id!==doc.id)throw new Error('未确认更新结果，请查看网站后重试。')
      cleanup()
      navigate(urlFor({id:result.id,original:true}))
    }catch(e){
      feedback(e.message,true)
    }finally{
      if(panel.isConnected)lockActions(false)
    }
  }
  discard.onclick=async()=>{
    if(closing||composing)return
    if(uploads||busy)return toast('正在保存，请稍后再试。',panel)
    if(!confirm('永久删除这份私密草稿及未保存的修改？公开网站不会改变。'))return
    clearTimeout(timer)
    lockActions(true)
    try{
      await api('discard',doc.id,{revision:doc.revision})
      cleanup()
      navigate(doc.original?urlFor(doc):'/')
    }catch(e){lockActions(false);feedback(e.message,true)}
  }
  download.onclick=async()=>{
    try{
      const complete=await flush()
      let text
      if(complete&&(doc.original||doc.draft)){
        try{text=await api('export',doc.id)}catch(e){feedback(e.message,true)}
      }
      if(text===undefined){
        const data=payload()
        if(group==='posts')data.tags=data.labels
        if(group==='projects')data.stack=data.labels
        if(profile){data.author=data.title;data.about=data.description;delete data.title;delete data.description}
        delete data.labels;delete data.body;delete data.revision
        text='---\n'+Object.entries(data).map(([k,v])=>k+': '+JSON.stringify(v)).join('\n')+'\n---\n\n'+body
      }
      const blob=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}))
      const a=node('a')
      a.href=blob
      a.download=(title.value.trim().replace(/[\\/:*?"<>|\u0000-\u001f]/g,'-').slice(0,85)||'未命名草稿')+'.md'
      panel.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(blob),15000)
      toast('已导出 Markdown，插图以链接形式保留。',panel)
    }catch(e){toast(e.message,panel)}
  }

  const tools=$('.dw-tools'),table=$('.dw-table-actions')
  const toolList=[]
  function cmd(key,label,run,active,caption=''){
    const b=btn(key,label,'icon-only')
    if(caption)b.textContent=caption
    b.onmousedown=e=>e.preventDefault()
    b.onclick=()=>{if(!previewing)run(editor.chain().focus())}
    tools.append(b);toolList.push([b,active])
  }
  const line=()=>tools.append(node('i'))
  function updateTools(){
    if(!editor||editor.isDestroyed)return
    for(const [el,active] of toolList)if(active)el.setAttribute('aria-pressed',String(active()))
    table.hidden=!editor.isActive('table')
  }
  async function insertImage(file){
    if(!file)return
    if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>1.5*1024*1024)return toast('请选择 1.5 MiB 以内的 PNG、JPG、WebP 或 GIF。',panel)
    uploads++
    updateActions()
    try{
      const {url}=await api('image',null,file)
      if(!/^\/api\/desk\/media\/[a-f0-9]{64}\.(png|jpe?g|webp|gif)$/.test(url))throw new Error('图片地址无效')
      editor.chain().focus().setImage({src:url,alt:'插图'}).run()
    }catch(e){
      if(e.status===401||e.status===403)feedback(e.message,true)
      toast(e.message,panel)
    }
    finally{uploads--;updateActions()}
  }
  const upload=node('input')
  upload.type='file';upload.hidden=true;upload.accept='image/png,image/jpeg,image/webp,image/gif'
  upload.onchange=()=>{insertImage(upload.files[0]);upload.value=''}
  panel.append(upload)
  function buildTools(){
    cmd('undo','撤销',c=>c.undo().run())
    cmd('redo','重做',c=>c.redo().run())
    line()
    for(const level of [2,3])cmd('',level===2?'二级标题':'三级标题',c=>c.toggleHeading({level}).run(),()=>editor.isActive('heading',{level}),'H'+level)
    cmd('','加粗',c=>c.toggleBold().run(),()=>editor.isActive('bold'),'B')
    cmd('','斜体',c=>c.toggleItalic().run(),()=>editor.isActive('italic'),'I')
    cmd('link','链接',()=>{
      const value=prompt('输入 https://、mailto: 或站内链接，留空可取消链接',editor.getAttributes('link').href||'https://')
      if(value===null)return
      const url=value.trim()
      if(url&&!localLink(url))return toast('请填写完整网址或站内路径。',panel)
      const chain=editor.chain().focus().extendMarkRange('link')
      if(!url)chain.unsetLink().run()
      else if(editor.state.selection.empty&&!editor.isActive('link'))chain.insertContent({type:'text',text:url,marks:[{type:'link',attrs:{href:url}}]}).run()
      else chain.setLink({href:url}).run()
    },()=>editor.isActive('link'))
    line()
    cmd('bullet','无序列表',c=>c.toggleBulletList().run(),()=>editor.isActive('bulletList'))
    cmd('ordered','有序列表',c=>c.toggleOrderedList().run(),()=>editor.isActive('orderedList'))
    cmd('quote','引用',c=>c.toggleBlockquote().run(),()=>editor.isActive('blockquote'))
    cmd('code','行内代码',c=>c.toggleCode().run(),()=>editor.isActive('code'))
    cmd('block','代码块',c=>c.toggleCodeBlock().run(),()=>editor.isActive('codeBlock'))
    cmd('table','插入表格',c=>c.insertTable({rows:3,cols:3,withHeaderRow:true}).run(),()=>editor.isActive('table'))
    cmd('image','插入图片',()=>upload.click())
    for(const [name,action] of [['加一行','addRowAfter'],['加一列','addColumnAfter'],['删行','deleteRow'],['删列','deleteColumn'],['删除表格','deleteTable']]){
      const b=btn('',name)
      b.onmousedown=e=>e.preventDefault()
      b.onclick=()=>editor.chain().focus()[action]().run()
      table.append(b)
    }
  }
  function makeEditor(){
    const options=editorOptions(rich,body,true)
    const paste=(_,event)=>{
      const file=event.clipboardData?.files?.[0]
      if(!file)return false
      insertImage(file);return true
    }
    editor=new Editor({...options,
      editorProps:{...options.editorProps,handlePaste:paste,handleDrop:(_,event)=>{
        const file=event.dataTransfer?.files?.[0]
        if(!file)return false
        insertImage(file);return true
      }},
      onUpdate:({editor:active})=>{
        if(previewing||sourceMode)return
        body=active.getMarkdown()
        originalBody=body;changed()
      },onSelectionUpdate:updateTools,onTransaction:updateTools
    })
    originalBody=body
  }
  function loadRich(){
    if(editor&&body===originalBody)return true
    try{editor?.destroy();makeEditor();return true}
    catch{toast('这段内容无法转换，可以继续使用 Markdown。',panel);return false}
  }
  function showMode(){
    const rawVisible=sourceMode&&!previewing
    raw.hidden=!rawVisible
    rich.hidden=rawVisible
    $('.dw-controls').hidden=previewing||rawVisible
    rawBtn.setAttribute('aria-pressed',String(sourceMode))
    richBtn.setAttribute('aria-pressed',String(!sourceMode))
    mode.hidden=previewing
    title.readOnly=desc.readOnly=labels.readOnly=previewing
    desc.hidden=previewing&&!desc.value
    labels.hidden=!['posts','projects'].includes(group)||(previewing&&!labels.value)
    $('.dw-lower').hidden=previewing
    panel.classList.toggle('dw-view',previewing)
    preview.setAttribute('aria-pressed',String(previewing))
    q('span',preview).textContent=previewing?'返回编辑':'预览'
    preview.setAttribute('aria-label',q('span',preview).textContent)
    if(!rawVisible)editor.setEditable(!previewing,false)
    if(rawVisible&&raw.value!==body)raw.value=body
    size()
  }
  function togglePreview(){
    if(uploads)return toast('请等待图片保存。',panel)
    if(!previewing&&!loadRich())return
    previewing=!previewing
    showMode()
    $('.dw-scroll').scrollTop=0
  }
  preview.onclick=togglePreview
  rawBtn.onclick=()=>{
    if(uploads)return toast('请等待图片保存。',panel)
    sourceMode=true;showMode();raw.focus({preventScroll:true})
  }
  richBtn.onclick=()=>{
    if(!loadRich())return
    sourceMode=false;showMode()
  }
  panel.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save.click()}
    e.stopPropagation()
  })
  panel.showModal()
  if(!profile){
    buildTools()
    if(!loadRich())sourceMode=true
    showMode()
  }
  size();numbers();saved()
  if(!doc.title)title.focus()
  else back.focus({preventScroll:true})
}
boot().catch(e=>toast(e.message))
