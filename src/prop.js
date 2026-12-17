import {Group} from '../vendor/three.module.min.js';

// A transform for the parts of a single prop. No update pass is needed.
export function prop(parent,name){
  const group=new Group();
  group.name='Prop · '+name;
  parent.add(group);
  return group;
}
