const test=require('node:test')
const assert=require('node:assert/strict')
const {halls,dishes,sources,byId,hallBy,select,toggle,emptyQuery,safeStore,xy,distance,markers}=
  require('../HarmonyOS/entry/src/main/resources/rawfile/logic.js')
const query=o=>select({...emptyQuery(),...o})
test('数据主键、关联和逐项来源完整',()=>{
  assert.equal(halls.length,9)
  assert.equal(dishes.length,36)
  assert.equal(Object.keys(hallBy).length,halls.length)
  assert.equal(Object.keys(byId).length,dishes.length)
  for(const d of dishes){
    assert.ok(hallBy[d.hall]&&d.review.length>=10)
    for(const k of [d.source,d.also].filter(Boolean)){
      const s=sources[k]
      assert.ok(new URL(s.url).protocol==='https:'&&s.author&&s.date)
    }
  }
})
test('地图标注、对象编号、投影范围与地标',()=>{
  assert.equal(new Set(halls.map(h=>h.osm)).size,halls.length)
  for(const h of halls){
    const [x,y]=xy(h.lon,h.lat)
    assert.ok(x>0&&x<3700&&y>0&&y<1800)
    assert.match(h.osm,/^[wn][0-9]+$/)
    assert.ok(query({hall:h.id}).length)
    for(const ref of Object.keys(markers))assert.ok(distance(h,ref)>0&&distance(h,ref)<4000)
  }
})
test('食堂别称、复合词与类别',()=>{
  assert.deepEqual(query({term:'韵酒   甜辣'}).map(d=>d.id),['duck'])
  assert.equal(query({term:'不存在的菜'}).length,0)
  assert.equal(query({cat:'点心',term:'驴打滚'})[0].hall,'jin')
  assert.equal(query({term:'咖喱'}).length,1)
  assert.equal(query({zone:'东部',cat:'米饭',term:'东教工'}).length,0)
})
test('按四个地标稳定排序，不修改原数据',()=>{
  for(const id in markers){
    const a=query({origin:id}).map(d=>distance(hallBy[d.hall],id))
    assert.deepEqual(a,[...a].sort((x,y)=>x-y))
  }
  assert.equal(query({})[0].id,'curry')
})
test('限时活动隔离、品鉴菜按出品地挂接、多来源可检索',()=>{
  assert.equal(query({type:'限时活动'}).length,7)
  assert.ok(query({type:'校方品鉴'}).every(d=>d.hall!=='jing'))
  assert.ok(query({type:'个人食评'}).some(d=>d.id==='hotdry'))
  assert.ok(query({type:'校方推荐'}).some(d=>d.id==='wonton'))
})
test('存储损坏、未知 ID、越界星级与重复去除',()=>{
  assert.deepEqual(safeStore('{'),{stars:{},saved:[],compare:[]})
  const s=safeStore(JSON.stringify({saved:['duck','duck','__proto__','unknown'],
    stars:{duck:{score:6},pot:{score:3,memo:'好',day:'2026-01-01'}},compare:['pot','mix','duck','roll']}))
  assert.deepEqual(s.saved,['duck'])
  assert.deepEqual(Object.keys(s.stars),['pot'])
  assert.equal(s.compare.length,3)
})
test('对比上限与取消',()=>{
  const a=['curry','pepper','duck']
  assert.equal(toggle(a,'pot',3),a)
  assert.deepEqual(toggle(a,'duck',3),['curry','pepper'])
})
