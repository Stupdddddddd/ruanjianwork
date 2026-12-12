'use strict'
const Meal = (() => {
  const {halls,dishes,sources} = typeof module !== 'undefined'?require('./food.js'):FoodBook
  const hallBy = Object.fromEntries(halls.map(x=>[x.id,x]))
  const byId = Object.fromEntries(dishes.map(x=>[x.id,x]))
  const markers = {library:['主校区图书馆',114.405891,30.514868], field:['中心操场',114.413577,30.511822],
    east:['东校区图书馆',114.426874,30.512813], gym:['光谷体育馆',114.412696,30.510380]}
  const xy = (lon,lat)=>[(lon-114.395)*95800,(30.523-lat)*111200]
  function distance(hall,landmark) {
    const [,lon,lat]=markers[landmark]
    const [x,y]=xy(lon,lat), [u,v]=xy(hall.lon,hall.lat)
    return Math.round(Math.hypot(x-u,y-v))
  }
  function safeStore(raw) {
    const db={stars:{},saved:[],compare:[]}
    try {
      const data=JSON.parse(raw)
      for(const key of ['saved','compare']) if(Array.isArray(data[key]))
        db[key]=[...new Set(data[key].filter(id=>typeof id==='string'&&Object.hasOwn(byId,id)))].slice(0,key==='compare'?3:dishes.length)
      for(const d of dishes) {
        const v=data.stars?.[d.id]
        if(v&&Number.isInteger(v.score)&&v.score>0&&v.score<=5&&typeof v.memo==='string'&&
           typeof v.day==='string'&&/^\d{4}-\d\d-\d\d$/.test(v.day))
          db.stars[d.id]={score:v.score,memo:v.memo.slice(0,180),day:v.day}
      }
    } catch (_) { /* Malformed data never replaces the published records. */ }
    return db
  }
  const sourcesOf = d=>[d.source,d.also].filter(Boolean).map(k=>sources[k])
  function select(q) {
    const words=q.term.trim().toLowerCase().split(/\s+/)
    const result=dishes.filter(d=>{
      const h=hallBy[d.hall]
      const matchSource=!q.type||sourcesOf(d).some(a=>a.type===q.type)
      const hay=[d.name,h.name,h.alias,d.category,d.counter,d.review,...d.tags].join(' ').toLowerCase()
      return (!q.hall||d.hall===q.hall)&&(!q.zone||h.zone===q.zone)&&(!q.cat||d.category===q.cat)&&
        matchSource&&words.every(w=>hay.includes(w))
    })
    if(q.origin) result.sort((a,b)=>distance(hallBy[a.hall],q.origin)-distance(hallBy[b.hall],q.origin))
    return result
  }
  function toggle(list,id,cap=Infinity) {
    if(list.includes(id)) return list.filter(v=>v!==id)
    return list.length<cap?[...list,id]:list
  }
  const emptyQuery=()=>({term:'',zone:'',cat:'',type:'',hall:'',origin:''})
  return {halls,dishes,sources,hallBy,byId,markers,xy,distance,safeStore,sourcesOf,select,toggle,emptyQuery}
})()
if (typeof module !== 'undefined') module.exports=Meal
