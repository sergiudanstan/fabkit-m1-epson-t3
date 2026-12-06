import assert from 'node:assert/strict';
import {T3,P,ik,cycle,sample} from './motion.mjs';
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-9,`${x} != ${y}`);
for (const ok of [true,false]) {
  const frames=cycle(ok);
  assert.equal(frames[1].turn,ok?Math.PI/2:0);
  const drop=frames.find(f=>f.part==='drop');
  assert.deepEqual(drop.p,ok?P.good:P.reject);
  assert.equal(drop.a,ok?Math.PI/2:0);
  for(let i=0;i<=1000;i++){
    const {p,a}=sample(frames,i/1000), q=ik(p,a);
    assert.ok(q,`Unreachable ${ok?'OK':'NG'} at ${i}: ${p}`);
    near(p[0],T3.a*Math.cos(q[0])+T3.b*Math.cos(q[0]+q[1]));
    near(p[1],T3.a*Math.sin(q[0])+T3.b*Math.sin(q[0]+q[1]));
    near(p[2],T3.riser+T3.shaftTop-T3.tool+q[2]);
    near(a,q[0]+q[1]+q[3]);
  }
}
assert.equal(ik([.42,0,.160],0),null);
assert.equal(ik([.275,0,.020],0),null);
console.log('PASS: 2,002 samples, forward/inverse agreement, routing, orientation, and unreachable controls');
