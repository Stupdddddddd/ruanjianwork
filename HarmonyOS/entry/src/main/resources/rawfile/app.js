'use strict'
const {halls,dishes,sources,hallBy,byId,markers,distance,safeStore,sourcesOf,select,toggle,emptyQuery}=Meal
const $=s=>document.querySelector(s)
const escapeText=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch])
const button=(a,html,cls='',label='')=>`<button type="button" data-a="${a}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${html}</button>`
const badge=t=>`<em>${t}</em>`
const link=(url,t)=>`<a href="${url}" rel="noreferrer">${t} ${ico('link',14)}</a>`
const key='yuyuan:v1'
let page='map', shelf='saved', query=emptyQuery(), sheetId='', storage=true, lastRandom=''
let db=safeStore('{}')
try{db=safeStore(localStorage.getItem(key)||'{}')}catch(e){storage=false}
let timer
function toast(text){
  $('#toast').textContent=text
  $('#toast').className='on'
  clearTimeout(timer)
  timer=setTimeout(()=>$('#toast').className='',2200)
}
function persist(){
  try {localStorage.setItem(key,JSON.stringify(db));storage=true}
  catch(e){storage=false;toast('存储不可用，当前更改仅在本页有效')}
}
function heading(){
  return `<header><span class="brand">${ico('logo',25)}</span><div class="grow"><h1>喻园食记</h1>
    <small>华中科技大学 · 武汉主校区</small></div>${button('about',ico('info',21),'circle','资料与地图来源')}</header>`
}
function nav(){
  return `<nav>${[['map','pin','美食地图'],['list','rows','找吃的'],['mine','book','我的食记']].map(([k,i,t])=>
    button('page:'+k,ico(i,21)+t,page===k?'active':'')).join('')}</nav>`
}
function searchBar(){
  return `<div class="search"><label>${ico('search')}<input aria-label="搜索菜品、食堂或口味" id="term" type="search" autocomplete="off"
    placeholder="搜菜名、食堂或口味" value="${escapeText(query.term)}"></label>
    ${button('filters',ico('tune',18)+'筛选',query.origin||query.type||query.zone?'selected':'')}</div>
    <div class="pills">${['','米饭','粉面','点心','热菜'].map(c=>button('cat:'+c,c||'全部',query.cat===c?'active':'')).join('')}</div>`
}
function card(d){
  const h=hallBy[d.hall], src=sources[d.source], rating=db.stars[d.id]
  const saved=db.saved.includes(d.id)
  const hint=query.origin&&page!=='mine'?' · 约 '+distance(h,query.origin)+' m':''
  return `<section class="card">
    ${button('detail:'+d.id,illustration(d)+`<span class="grow"><b>${d.name}</b>
    <small>${h.name} · ${d.counter}${hint}</small><span class="line">${badge(src.type)}<span>${rating?'我的 '+rating.score+' 星':src.date.slice(0,4)+' 年'}</span></span></span>`,'open')}
    ${button('save:'+d.id,ico('heart',21,saved),saved?'heart on':'heart',saved?'移出收藏':'收藏')}
    <p>${escapeText(page==='mine'&&shelf==='stars'&&rating?.memo?'我的笔记　'+rating.memo:d.review)}</p>
  </section>`
}
function listContent(){
  const rows=select(query)
  const count=new Set(rows.map(d=>d.hall)).size
  const filters=[hallBy[query.hall]?.name,query.zone,query.type,markers[query.origin]?.[0]&&'距'+markers[query.origin][0]+'由近到远'].filter(Boolean)
  const chips=filters.length||query.term?`<div class="filterline"><small>${filters.join(' · ')||'关键词搜索'}</small>${button('reset','清空条件','plain')}</div>`:''
  const map=page==='map'?`<div id="map" aria-label="校园食堂分布图"></div>`:''
  const title=query.hall?hallBy[query.hall].name:'校园寻味'
  $('#results').innerHTML=map+chips+`<div class="bar"><h2>${title}</h2><small>${count} 处 · ${rows.length} 道</small>
    ${rows.length?button('random','换个口味','sub'):''}</div>`+
    (query.origin?'<small class="notice">距所选地标的直线估算，不是步行距离。</small>':'')+
    (rows.length?rows.map(card).join(''):`<div class="empty">没有符合条件的餐点<br>${button('reset','重置筛选','plain')}</div>`)+
    '<small class="center">历史资料汇编 · 菜品以现场供应为准 · 插画仅示类别</small>'
  if(page==='map')MapView.mount($('#map'),query,rows)
}
function mine(){
  const rated=Object.keys(db.stars).sort((a,b)=>db.stars[b].day.localeCompare(db.stars[a].day))
  const stats=[['saved','收藏',db.saved],['stars','已评价',rated],['compare','对比',db.compare]]
  const list=stats.find(s=>s[0]===shelf)[2]
  const summary=`<section class="mine"><strong>我的食记</strong><small>${storage?'仅保存在这台设备上':'本地存储不可用，关闭后更改将丢失'}</small>
    <div class="stats">${stats.map(([k,t,items])=>button('shelf:'+k,'<strong>'+items.length+'</strong>'+t,k===shelf?'active':'')).join('')}</div></section>`
  const empty=`<div class="empty">这里还没有记录。<br>在菜品详情里收藏、评价或加入对比。<br>${button('page:list','去找吃的','plain')}</div>`
  if(!list.length)return summary+empty
  if(shelf==='compare')return summary+comparison(list)
  return summary+list.map(id=>card(byId[id])).join('')
}
function options(obj,v){return Object.entries(obj).map(([id,t])=>`<option value="${id}" ${id===v?'selected':''}>${t}</option>`).join('')}
function comparison(ids){
  const base=query.origin||'library'
  return `<label class="field">比较直线距离的起点<select id="base">${options(Object.fromEntries(Object.entries(markers).map(([id,v])=>[id,v[0]])),base)}</select></label>`+
    ids.map(id=>{
      const d=byId[id],h=hallBy[d.hall],m=db.stars[id]
      return `<section class="compare"><div class="bar"><b>${d.name}</b>${button('remove:'+id,ico('x',17),'circle','移出对比')}</div>
        <small>${h.name} · 直线约 ${distance(h,base)} 米</small>
        <p>${d.review}</p><small>${sources[d.source].type} · ${m?'我的 '+m.score+' 星':'我还没评'}</small>
        ${button('detail:'+id,'查看详情 '+ico('right',14),'plain')}</section>`
    }).join('')
}
function title(){
  document.title=!sheetId&&page==='map'?'喻园食记':'喻园食记 · '+(sheetId||page)
}
function render(top=false){
  window.onresize=null
  $('#app').innerHTML=heading()+(page==='mine'?mine():searchBar()+'<div id="results"></div>')+nav()
  if(page!=='mine')listContent()
  title()
  if(top)window.scrollTo(0,0)
}
function modal(id,t,body){
  sheetId=id
  $('#layer').innerHTML=`<div class="veil" data-a="close"></div>
    <article role="dialog" aria-modal="true" aria-label="${t}"><div class="bar"><h2>${t}</h2>${button('close',ico('x'),'circle','关闭')}</div>${body}</article>`
  document.body.classList.add('lock')
  title()
}
function closeModal(){
  document.body.classList.remove('lock')
  $('#layer').innerHTML=''
  sheetId=''
  title()
}
function filters(){
  const fields=[
    ['zone','食堂分区',{'':'全部区域','西部':'西部','中部':'中部','东部':'东部'}],
    ['type','资料类型',{'':'全部来源','个人食评':'个人食评','校方品鉴':'校方品鉴','校方推荐':'校方推荐','限时活动':'限时活动'}],
    ['origin','按地标距离排序',{'':'默认顺序',...Object.fromEntries(Object.entries(markers).map(([k,v])=>[k,v[0]]))}]
  ]
  modal('filters','筛选与排序',fields.map(([k,t,o])=>`<label class="field">${t}<select id="${k}">${options(o,query[k])}</select></label>`).join('')+
    `<p>分区按地图方位划分。距离为直线估算，无需定位。应用筛选后解除单食堂限定。</p><div class="actions">${button('reset','重置','sub')}${button('apply','应用筛选','main')}</div>`)
}
function detail(id){
  const d=byId[id],h=hallBy[d.hall],saved=db.saved.includes(id),added=db.compare.includes(id),m=db.stars[id]
  modal('detail','菜品详情',`<div class="hero">${illustration(d)}<div class="grow"><strong>${d.name}</strong>
    <small>${h.name} · ${d.counter}</small><div class="line">${d.tags.map(badge).join('')}</div></div>
    ${button('save:'+id,ico('heart',23,saved),saved?'heart on':'heart',saved?'移出收藏':'收藏')}</div>
    <div class="box"><b>${sources[d.source].type}</b><p>${d.review}</p>
    ${sourcesOf(d).map(a=>`<div class="cite"><small>${a.author} · ${a.date}</small>${link(a.url,a.title)}<small>${a.context}</small></div>`).join('')}</div>
    <div class="box"><div class="bar"><b>${ico('pin',16)} ${h.name}</b>${button('locate:'+h.id,'地图定位','plain')}</div>
    <small>WGS84　${h.lat.toFixed(6)}° N　${h.lon.toFixed(6)}° E</small>
    <small>${h.osm[0]==='w'?'建筑范围中心':'食堂标记点'} · ${link(h.url,'核对地图位置')}</small></div>
    ${m?`<div class="box"><b>我的评价　${m.score} 星</b><p>${escapeText(m.memo)}</p><small>${m.day} · 仅本机可见</small></div>`:''}
    <div class="actions">${button('compare:'+id,added?'移出对比':'加入对比','sub')}${button('edit:'+id,m?'修改评价':'写评价','main')}</div>
    ${db.compare.length?button('showcompare','查看对比（'+db.compare.length+'/3）','plain full'):''}
    <small class="center">资料日期不等于供应日期，请以现场为准。</small>`)
  $('#layer article').dataset.id=id
}
function edit(id){
  const m=db.stars[id]
  modal('edit',byId[id].name,`<div class="box"><b>给这道菜打分</b>
    <div class="stars">${[1,2,3,4,5].map(i=>button('rate:'+i,'★',i<=m?.score?'lit':'',i+' 星')).join('')}</div>
    <textarea maxlength="180" placeholder="记下口感、档口或下次想换的配菜…" aria-label="个人笔记">${escapeText(m?.memo||'')}</textarea>
    <small>仅存在本机，不参与公开评价。最多 180 字。</small></div>
    <div class="actions">${m?button('ask:'+id,'删除','sub'):button('detail:'+id,'返回','sub')}${button('submit:'+id,'保存评价','main')}</div>`)
}
function about(){
  modal('about','关于这张地图',`<p>华中科技大学武汉主校区非官方美食指南，收录 ${halls.length} 个地点和 ${dishes.length} 条餐点记录。校方推荐与个人食评有单独标记，不计算大众评分。</p>
    <p>地图采用 WGS84 坐标。标注引线指向食堂位置，并非具体窗口。点食堂名称可联动清单，双指缩放后可拖动。</p>
    ${link('https://www.openstreetmap.org/copyright','© OpenStreetMap 贡献者 · ODbL 1.0')}
    <p>个人攻略摘要经改写，沿用 ${link('https://creativecommons.org/licenses/by-nc-sa/4.0/','CC BY-NC-SA 4.0')}。插画为类别示意。</p>
    ${Object.values(sources).map(a=>`<div class="cite">${link(a.url,a.title)}<small>${a.author} · ${a.date}</small></div>`).join('')}
    <small>点原文链接会打开外部网页。部分早期记录可能已变动。</small>`)
}
function reset(){query=emptyQuery();MapView.reset();closeModal();render(true)}
function back(){
  if(sheetId)closeModal()
  else if(page!=='map'){page='map';render(true)}
  else return false
  return true
}
window.appBack=back
document.addEventListener('keydown',e=>{if(e.key==='Escape')back()})
document.addEventListener('input',e=>{
  if(e.target.id==='term'){
    query.term=e.target.value;query.hall='';MapView.reset();listContent()
  }
})
document.addEventListener('change',e=>{
  if(e.target.id==='base'){query.origin=e.target.value;render()}
})
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-a]')
  if(!btn)return
  const [a,id]=btn.dataset.a.split(':')
  switch(a){
    case 'close':closeModal();break
    case 'about':about();break
    case 'page':page=id;render(true);break
    case 'shelf':shelf=id;render();break
    case 'filters':filters();break
    case 'apply':
      for(const k of ['zone','type','origin'])query[k]=$('#'+k).value
      query.hall='';MapView.reset();closeModal();render(true);break
    case 'cat':query.cat=id;query.hall='';MapView.reset();render(true);break
    case 'hall':
      query.hall=query.hall===id?'':id
      if(query.hall){query.zone='';query.cat='';query.term='';query.type=''}
      MapView.focus(query.hall);render(true);break
    case 'locate':
      closeModal();page='map';query=emptyQuery();query.hall=id
      MapView.focus(id);render(true);break
    case 'reset':reset();break
    case 'random':{
      const choices=select(query)
      const pool=choices.length>1?choices.filter(d=>d.id!==lastRandom):choices
      lastRandom=pool[Math.floor(Math.random()*pool.length)].id
      detail(lastRandom);break
    }
    case 'detail':detail(id);break
    case 'save':
      db.saved=toggle(db.saved,id);persist();render()
      if(sheetId==='detail')detail(id)
      if(storage)toast(db.saved.includes(id)?'已收藏到我的食记':'已取消收藏')
      break
    case 'compare': case 'remove':{
      const next=toggle(db.compare,id,3)
      if(next===db.compare)return toast('最多对比三道，请先移出一道')
      db.compare=next;persist();render()
      if(sheetId==='detail')detail(id)
      break
    }
    case 'showcompare':closeModal();page='mine';shelf='compare';render(true);break
    case 'edit':edit(id);break
    case 'rate':document.querySelectorAll('.stars button').forEach((b,i)=>b.classList.toggle('lit',i<Number(id)));break
    case 'submit':{
      const score=document.querySelectorAll('.stars .lit').length
      if(!score)return toast('请先选 1 至 5 星')
      const date=new Date()
      const day=new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10)
      db.stars[id]={score,memo:$('textarea').value.trim().slice(0,180),day}
      persist();render();detail(id);if(storage)toast('已保存个人评价');break
    }
    case 'ask':modal('ask','删除这条个人评价？',`<p>此操作只影响本机的星级与笔记。</p><div class="actions">${button('edit:'+id,'取消','sub')}${button('delete:'+id,'确认删除','main')}</div>`);break
    case 'delete':delete db.stars[id];persist();closeModal();render();break
  }
})
render()

