'use strict'
// The line's endpoint is the actual OSM position. Only its caption is offset.
const MapView = (() => {
  const colors={green:'#c6ddae',water:'#aed8e3',field:'#bad5a9',blocks:'#d5cebc',
    foot:'#fbfaef',road:'#fffef9',main:'#fff8d5'}
  const widths={foot:3,road:9,main:17}
  const offsets={hui:[-4,21],xi:[-15,-24],jing:[9,-32],jin:[12,-24],yu:[15,24],
    dong:[-2,23],yun:[-27,-25],yuan:[-62,21],staff:[-24,21]}
  let cx=1850,cy=940,zoom=1
  function reset() { cx=1850; cy=940; zoom=1 }
  function focus(id) {
    const h=Meal.hallBy[id]
    if (!h) return reset()
    ;[cx,cy]=Meal.xy(h.lon,h.lat)
    zoom=2.5
  }
  function mount(element,query,matched) {
    const base=Object.entries(GEOMETRY).map(([k,path])=>widths[k]?
      `<path d="${path}" stroke="${colors[k]}" stroke-width="${widths[k]}" fill="none"/>`:
      `<path d="${path}" fill="${colors[k]}"/>`).join('')
    element.innerHTML=`<svg class="base" preserveAspectRatio="none"><g stroke-linecap="round" stroke-linejoin="round">${base}</g></svg>
      <div class="pins"></div><span class="north">▲ N</span>
      <div class="zoom"><button aria-label="放大">＋</button><button aria-label="缩小">−</button><button aria-label="全图">⤢</button></div>
      <a class="credit" href="https://www.openstreetmap.org/copyright">© OpenStreetMap 贡献者</a>
      <span class="scale"></span>`
    const svg=element.querySelector('svg'), pins=element.querySelector('.pins')
    const ids=new Set(matched.map(d=>d.hall))
    const points=Meal.halls.map(h=>{
      const dot=document.createElement('div')
      const [dx,dy]=offsets[h.id]
      dot.className='point'+(query.hall===h.id?' active':'')+(ids.has(h.id)?'':' quiet')
      dot.innerHTML=`<i style="transform:rotate(${Math.atan2(dy,dx)}rad);width:${Math.hypot(dx,dy)}px"></i>
        <button data-a="hall:${h.id}" style="left:${dx}px;top:${dy}px">${h.name}</button>`
      pins.append(dot)
      return [dot,...Meal.xy(h.lon,h.lat)]
    })
    if(query.origin){
      const [name,lon,lat]=Meal.markers[query.origin]
      const user=document.createElement('strong')
      user.className='origin';user.textContent=name
      pins.append(user);points.push([user,...Meal.xy(lon,lat)])
    }
    function scale(){return element.clientWidth/3750*zoom}
    function draw(){
      const k=scale()
      if(!k)return
      const w=element.clientWidth/k, h=element.clientHeight/k
      cx=zoom===1?1850:Math.max(w*.3,Math.min(3700-w*.3,cx))
      cy=zoom===1?940:Math.max(h*.3,Math.min(1820-h*.3,cy))
      const l=cx-w/2,t=cy-h/2
      svg.setAttribute('viewBox',[l,t,w,h].join(' '))
      points.forEach(([el,x,y])=>{
        el.style.left=(x-l)*k+'px';el.style.top=(y-t)*k+'px'
      })
      const m=zoom>2?100:500
      const bar=element.querySelector('.scale')
      bar.style.width=(k*m)+'px'
      bar.textContent=m+' m'
    }
    function change(amount) {zoom=Math.max(1,Math.min(6,zoom*amount));draw()}
    const controls=element.querySelectorAll('.zoom button')
    controls[0].onclick=()=>change(1.5)
    controls[1].onclick=()=>change(1/1.5)
    controls[2].onclick=()=>{reset();draw()}
    const pointers=new Map()
    const separation=()=>{
      const [a,b]=pointers.values()
      return Math.hypot(a.x-b.x,a.y-b.y)
    }
    element.onpointerdown=e=>{
      if(e.target.closest('a,button'))return
      element.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    }
    element.onpointermove=e=>{
      const last=pointers.get(e.pointerId)
      if(!last)return
      const gap=pointers.size===2?separation():0
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(gap>1)return change(separation()/gap)
      cx-=(e.clientX-last.x)/scale()
      cy-=(e.clientY-last.y)/scale()
      draw()
    }
    element.onpointerup=element.onpointercancel=e=>pointers.delete(e.pointerId)
    element.onwheel=e=>{e.preventDefault();change(e.deltaY<0?1.16:1/1.16)}
    draw()
    window.onresize=draw
  }
  return {mount,reset,focus}
})()


