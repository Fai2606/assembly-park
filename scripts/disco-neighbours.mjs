export async function checkNeighbours(lite){
  const {stairPoint}=await import('/src/ballroom-plan.js?v=76');
  const {T,world,renderer,tick}=window.park,cat=world.explore.cat;
  renderer.setAnimationLoop(null);window.manual=true;renderer.setPixelRatio(1);
  const canvas=renderer.domElement,gl=renderer.getContext(),images={},failures=[];
  const size=(w,h)=>{renderer.setSize(w,h,false);park.camera.aspect=w/h;park.camera.updateProjectionMatrix();};
  const small=()=>size(...(lite?[108,222]:[180,140]));
  small();cat.visit('ballroom');tick();
  const {actor}=window.shot;
  const pig=world.scene.getObjectByName('Record ballroom').getObjectByName('pig');
  const [x,,z]=stairPoint(11);
  const white=new T.MeshBasicMaterial(),black=new T.MeshBasicMaterial({color:0});
  function mask(){
    const {eye}=window.shot;
    const scene=new T.Scene(),swaps=[];
    scene.background=new T.Color(0);scene.matrixWorldAutoUpdate=false;
    const add=(obj,mat)=>{
      obj.traverseVisible(n=>{
        if(n.isMesh&&n.layers.test(eye.layers)&&!n.material.transparent){
          swaps.push([n,n.material]);n.material=mat;scene.children.push(n);
        }
      });
    };
    const data=new Uint8Array(canvas.width*canvas.height*4);
    const count=()=>{
      renderer.render(scene,eye);
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
      let n=0;
      for(let i=0;i<data.length;i+=4)if(data[i]>127)n++;
      return n;
    };
    add(actor,white);const full=count();
    add(pig,black);const seen=count();
    for(const [n,m] of swaps)n.material=m;
    if(!full)throw Error('Missing silhouette');
    return +((full-seen)/full).toFixed(4);
  }
  function snap(id,x,z,a,b,t=0){
    small();window.placeCat(x,z,a,b,t);
    for(let i=0;i<14;i++)tick();
    size(...(lite?[380,780]:[976,758]));tick();
    images[id]=canvas.toDataURL('image/jpeg',.94);
    const hide=mask();
    pig.traverseVisible(n=>{
      if(n.isMesh&&!n.material.transparent&&n.material.opacity!==1)failures.push([id,n.name,n.material.opacity]);
    });
    return [id,hide];
  }
  for(let j=0;j<126;j++)tick();
  const rows=[];
  for(const [i,z] of [1,1.14,1.28,.89].entries())rows.push(snap('Face'+i,3.16,z,1.58,.21,-.1));
  for(const [i,a] of [1.02,1.37,1.66,2.2].entries())rows.push(snap('Angle'+i,3.16,1.08,1.58,-a));
  cat.jump();for(let i=0;i<26;i++){small();tick();}
  for(const [i,a] of [.68,.85,1].entries())rows.push(snap('Rail'+i,x,z,0,a));
  return {images,rows,failures,gl:gl.getError()};
}
