// Swept cross-sections from the socket towards each wing tip.
// Local X is span, Y the camber and Z the chord.
export function flipper(m,tint,s,rows,n=8){
  m.surface(tint,n,rows,([x,y,z,h,d],u,v)=>[s*x,y+h*v,z+s*u*d]);
}

// Alternating colour bands use neighbouring rings. This leaves the
// stripes on the actual skin with no second mesh or texture.
export function bandedFish(m,body,stripe,rows,n=12,eye){
  const tint=row=>row[5]?stripe:body,skin=rows.map(([z,y,h,w,b])=>[z,y-h,y+h,w,0,b]);
  if(eye)m.face(tint,skin,n,eye);
  else m.barrel(tint,skin,n);
}
