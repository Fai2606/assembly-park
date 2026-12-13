// Sample the rendered scene under the wordmark before the drawing buffer
// is discarded. A pixel pack buffer lets the GPU finish on its own time.
export function wordmarkContrast(renderer,logo){
  const gl=renderer.getContext(),canvas=renderer.domElement;
  let buffer,fence,pixels,w,h,next=0,light;
  canvas.addEventListener('webglcontextrestored',()=>{
    buffer=fence=pixels=light=undefined;
    delete logo.dataset.ink;
  });
  function chooseInk(){
    let score=0,count=0;
    for(let j=0;j<8;j++){
      // The second line, Park, is only half the width of Assembly.
      const y=Math.floor((j+.5)*h/8),pad=j<4?3:0;
      for(let i=pad;i<12-pad;i++){
        const p=4*(y*w+Math.floor((i+.5)*w/12));
        const luma=.213*pixels[p]+.715*pixels[p+1]+.072*pixels[p+2];
        score+=Math.max(-1,Math.min(1,(luma-127)/64));
        count++;
      }
    }
    // A narrow dead band keeps foliage and passing highlights from flickering.
    const white=score/count<(light===undefined?0:light?.16:-.16);
    if(light!==white)logo.dataset.ink=white?'white':'black';
    light=white;
  }
  return time=>{
    if(gl.isContextLost())return;
    if(fence){
      const state=gl.clientWaitSync(fence,0,0);
      if(state===gl.TIMEOUT_EXPIRED)return;
      gl.deleteSync(fence);fence=null;
      if(state!==gl.WAIT_FAILED){
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buffer);
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,pixels);
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
        chooseInk();
      }
    }
    if(time<next)return;
    next=time+.16;
    const b=logo.getBoundingClientRect(),view=canvas.getBoundingClientRect();
    if(!view.width||!view.height)return;
    const sx=canvas.width/view.width,sy=canvas.height/view.height;
    const x=Math.max(0,Math.floor((b.left-view.left)*sx));
    const y=Math.max(0,Math.floor((view.bottom-b.bottom)*sy));
    w=Math.min(canvas.width-x,Math.round(b.width*sx));
    h=Math.min(canvas.height-y,Math.round(b.height*sy));
    if(w<12||h<8)return;
    buffer??=gl.createBuffer();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,buffer);
    if(pixels?.length!==4*w*h){
      pixels=new Uint8Array(4*w*h);
      gl.bufferData(gl.PIXEL_PACK_BUFFER,pixels.length,gl.STREAM_READ);
    }
    gl.readPixels(x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  };
}
