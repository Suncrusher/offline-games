const assert=require('node:assert/strict')
const R=Function(require('fs').readFileSync(__dirname+'/../../src/games/four/core.js','utf8')+';return FourCore')()
function play(xs,mode=0){
 const s=R.create(mode)
 for(const x of xs)assert.notEqual(R.drop(s,x),-1)
 return s
}
assert.equal(R.lines.length,69)
for(const xs of [[0,0,1,1,2,2,3],[0,1,0,1,0,1,0],[0,1,1,2,4,2,2,3,4,3,5,3,3],[6,5,5,4,2,4,4,3,2,3,1,3,3]]){
 const s=play(xs)
 assert.equal(s.end,1);assert.equal(s.line.length,4);assert.equal(R.drop(s,6),-1)
}
assert.equal(R.drop(play([2,2,2,2,2,2]),2),-1)
for(const mode of [1,2]){
 assert.equal(R.choose(play([0,6,1,6,2],mode)),3)
 assert.equal(R.choose(play([0,6,0,6,1,6,1],mode)),6)
}
const draw=play([0,2,1,3,2,0,3,1].flatMap(x=>[x]).concat([0,2,1,3,2,0,3,1,0,2,1,3,2,0,3,1],...[1,2,3].map(()=>[4,6,5,4,6,5])))
assert.equal(draw.end,3)
console.log('four directions, full column, terminal, CPU attack/defence and draw OK')
