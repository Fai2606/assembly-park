import assert from 'node:assert/strict';
import {cloudShapes} from '../src/clouds.js?v=68';

for(const lite of [false,true]){
  const shapes=cloudShapes(lite);
  assert.equal(shapes.length,6);
  for(const shape of shapes){
    const {position,normal,color}=shape.attributes,index=shape.index.array;
    assert.equal(normal.count,position.count);
    assert.equal(color.count,position.count);
    for(const a of [position,normal,color])assert(a.array.every(Number.isFinite));
    shape.computeBoundingBox();
    const {min,max}=shape.boundingBox;
    assert(min.y>-.22&&min.y<0&&max.y>.78,'shallow underside and raised crest');
    assert(index.length/3<=(lite?720:2016),'stay within the old cloud budget');
    // Each edge should have a second face traversing it the other way.
    const edges=new Set();
    for(let i=0;i<index.length;i++){
      const a=index[i],b=index[i%3===2?i-2:i+1];
      assert(a<position.count&&a!==b);
      edges.add(a*position.count+b);
    }
    assert.equal(edges.size,index.length);
    for(const e of edges)assert(edges.has(e%position.count*position.count+Math.floor(e/position.count)));
    assert.equal(position.count-edges.size/2+index.length/3,2,'single closed cloud surface');
  }
  console.log(lite?'Lite':'Full',shapes.map(shape=>shape.index.count/3),'triangles per bank');
}
