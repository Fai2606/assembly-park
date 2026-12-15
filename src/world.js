import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
import { mobileRails } from './rail-mesh.js?v=30';
import { mobile, prepareMobile } from './mobile.js?v=43.6';
import { lakeFireworks } from './fireworks.js?v=43.6';
import { airship } from './airship.js?v=54';
import { observatory } from './observatory.js?v=54';
import { pool } from './land.js?v=43.6';
import { garland,lightShow } from './nightlights.js?v=54';
import { parkTime,windowLight } from './daylight.js?v=54';
import { makeSplash } from './splash.js?v=13';
import * as T from '../vendor/three.module.min.js';
import { clearanceAt, frameAt, jump, lake, loopRun, trackLength, tunnels } from './track.js?v=13';
import { createExplorers } from './explore.js?v=54';
import { seatCats } from './kittens.js?v=54';
import { buildLagoon } from './lagoon.js?v=54';
import { loadScenery, paintedRamp } from './scenery.js?v=31.7';
import { buildParade, mergeStaticScenery } from './parade.js?v=54';

const { PI, sin, cos } = Math;
const TAU = PI * 2;
const Y = new T.Vector3(0, 1, 0);
const v = (x, y, z) => new T.Vector3(x, y, z);
const sphere = new T.SphereGeometry(1, 16, 12);
const cube = new T.BoxGeometry(1, 1, 1);
const cylinder = new T.CylinderGeometry(1, 1, 1, mobile ? 7 : 12);
const matrix = new T.Matrix4();
const dummy = new T.Object3D();
const zeroRotation = new T.Quaternion();

const colors = {
  petrol: 0x246f67, iron: 0x456481, black: 0x203342, zinc: 0x3c7488,
  copper: 0xea6975, rail: 0xd93e45, rust: 0xf597aa, blue: 0x2163ba,
  glass: 0x169e89, cyan: 0x61d7cd, sulfur: 0xffdf45, vermilion: 0xe43842,
  bone: 0xffedbd, white: 0xfff6e1,
};
const material = (color, options = {}) => new T.MeshToonMaterial({ color, gradientMap: paintedRamp, ...options });
const materials = Object.fromEntries(Object.entries(colors).map(([name, color]) => [name, material(color)]));
const bulbs = Object.fromEntries(['copper', 'sulfur', 'cyan', 'white', 'blue'].map(name => [
  name, material(colors[name], { emissive: colors[name], emissiveIntensity: 0 }),
]));

function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function mesh(parent, geometry, surface, position, scale) {
  const object = new T.Mesh(geometry, surface);
  object.position.copy(position);
  if (scale) object.scale.set(...scale);
  parent.add(object);
  return object;
}

function pipe(parent, points, radius, surface, segments = 28) {
  const path = new T.CatmullRomCurve3(points);
  return mesh(parent, new T.TubeGeometry(path, segments, radius, 8, false), surface, v(0, 0, 0));
}

function frameMatrix(quaternion, frame) {
  matrix.makeBasis(frame.right, frame.up, frame.forward.clone().negate());
  quaternion.setFromRotationMatrix(matrix);
}

function makeBatch(scene) {
  const batches = new Map();
  return {
    add(geometry, surface, position, scale, quaternion = zeroRotation) {
      const cell = [position.x, position.y, position.z].map(value => Math.floor(value / 110)).join(',');
      const key = geometry.id + ':' + surface.id + ':' + cell;
      if (!batches.has(key)) batches.set(key, { geometry, surface, matrices: [] });
      dummy.position.copy(position);
      dummy.scale.set(...scale);
      dummy.quaternion.copy(quaternion);
      dummy.updateMatrix();
      batches.get(key).matrices.push(dummy.matrix.clone());
    },
    flush() {
      for (const { geometry, surface, matrices } of batches.values()) {
        const instances = new T.InstancedMesh(geometry, surface, matrices.length);
        matrices.forEach((transform, index) => instances.setMatrixAt(index, transform));
        instances.instanceMatrix.needsUpdate = true;
        scene.add(instances);
      }
    },
  };
}

function strut(batch, start, end, radius, surface) {
  const axis = end.clone().sub(start);
  const rotation = new T.Quaternion().setFromUnitVectors(Y, axis.clone().normalize());
  batch.add(cylinder, surface, start.clone().lerp(end, .5), [radius, axis.length(), radius], rotation);
}

function setSky(scene) {
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      night: { value: 0 },
      twilight: { value: 0 },
      meteor: { value: -1 },
      lightDir: { value: new T.Vector3() },
      zenith: { value: new T.Color(0x3696d7) },
      horizon: { value: new T.Color(0xfff5df) },
      nadir: { value: new T.Color(0x93d5de) },
      halo: { value: new T.Color(0xfffbeb) },
    },
    vertexShader: `
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 zenith, horizon, nadir, halo, lightDir;
      uniform float night;
      varying vec3 direction;
      void main() {
        vec3 ray = normalize(direction);
        vec3 c = mix(horizon, zenith, smoothstep(-0.19, 0.59, ray.y));
        c = mix(c, nadir, smoothstep(0.04, 0.84, -ray.y));
        float sun = max(0.0, dot(ray, lightDir));
        c = mix(c, halo, pow(sun, 10.0) * 0.40 + smoothstep(0.9991, 0.9994, sun) * 0.84);
        if(night>.01){
          vec2 p=vec2(atan(ray.x,ray.z),asin(clamp(ray.y,-1.,1.)))*43.;
          vec2 id=floor(p);
          float h=fract(sin(dot(id,vec2(13.1,77.3)))*925.83);
          vec2 star=fract(p)-.2-.6*fract(vec2(h*19.26,h*7.3));
          float point=1.-step(clamp(.74*length(fwidth(p)),.032,.066),length(star));
          c+=night*point*step(.918,h)*smoothstep(-.86,-.18,ray.y)*.78;
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  mesh(scene, new T.SphereGeometry(695, 32, 20), sky, v(60, 22, 0)).renderOrder = -10;
  // Frame the shooting star in clip space for both camera types. Drawing
  // only its little moving quad also keeps the sky shader off the hot path.
  const meteor=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{phase:sky.uniforms.meteor,aspect:{value:1},light:sky.uniforms.night},
    vertexShader:`
      uniform float phase,aspect;
      varying vec2 offset;
      varying float progress;
      void main(){
        progress=uv.x;
        vec2 head=mix(vec2(-.82,.78),vec2(.84,.42),phase);
        vec2 axis=normalize(vec2(1.66*aspect,-.36));
        offset=vec2((uv.x-.925)*min(.55,.53*aspect),position.y*.033);
        vec2 p=axis*offset.x+vec2(-axis.y,axis.x)*offset.y;
        gl_Position=vec4(head+p/vec2(aspect,1.),0.,1.);
      }`,
    fragmentShader:`
      varying vec2 offset;
      varying float progress;
      uniform float phase,light;
      void main(){
        float d=length(offset);
        float ribbon=(1.-smoothstep(.0011,.0048,abs(offset.y)))*smoothstep(0.,.92,progress)*step(offset.x,0.);
        float star=1.-smoothstep(.004,.008,d)+.42*exp(-120.*d);
        float a=smoothstep(0.,.14,phase)*(1.-smoothstep(.78,1.,phase));
        gl_FragColor=vec4(.78,.94,1.,light*a*min(1.,star+ribbon));
      }`
  }));
  meteor.frustumCulled=false;
  meteor.renderOrder=1000;
  meteor.onBeforeRender=(_,__,cam)=>{
    meteor.material.uniforms.aspect.value=cam.isOrthographicCamera?
      (cam.right-cam.left)/(cam.top-cam.bottom):cam.aspect;
  };
  scene.add(meteor);
  scene.fog = new T.FogExp2(0xfff3d9, .0056);
  const fill=new T.HemisphereLight(0xfffcf6,0xffeee7,2.31);
  scene.add(fill);
  const key = new T.DirectionalLight(0xfff5e4, 1.82);
  key.target.position.set(54, 18, 0);
  key.position.set(-48, 215, 81);
  key.castShadow = !mobile;
  Object.assign(key.shadow.camera, {left:-229, right:229, top:229, bottom:-229, near:5, far:450});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(2048,2048);
  key.shadow.bias = -.00032;
  key.shadow.normalBias = .18;
  key.shadow.intensity = .73;
  key.shadow.radius = 2;
  scene.add(key.target);
  scene.add(key);
  const rim = new T.DirectionalLight(0xf6eee0, .42);
  rim.position.set(135, 90, -30);
  scene.add(rim);
  return {sky:sky.uniforms,fill,key,rim,meteor};
}

function horizonClouds(scene, random) {
  const puff = new T.SphereGeometry(1, mobile ? 9 : 14, mobile ? 6 : 10);
  const milk = new T.MeshLambertMaterial({ color: 0xfffefe, emissive: 0x929fba, emissiveIntensity: .52 });
  const base = new T.MeshLambertMaterial({ color: 0xe0eefc, emissive: 0x95afc6, emissiveIntensity: .48 });
  // The big lobes overlap the base and each other, even from the sides.
  for (let i = 0; i < 30; i++) {
    const angle = TAU * i / 30;
    const radius = 255 + random() * 84;
    const bank = new T.Group();
    bank.name = "Horizon cloud";
    bank.position.set(53 + cos(angle) * radius, -23 + random() * 134, sin(angle) * radius);
    bank.rotation.y = -angle + PI / 2;
    bank.scale.setScalar(9 + random() * 13);
    scene.add(bank);
    mesh(bank, puff, base, v(0, -.04, 0), [1.16, .34, .62]);
    for (let lobe = -2; lobe <= 2; lobe++) {
      const breadth = .45 + .19 * random();
      const height = .45 + .33 * (2 - Math.abs(lobe)) * (.56 + random() * .6);
      mesh(bank, puff, milk, v(lobe * .52, height * .27 + random() * .09, random() * .27),
        [breadth, height * .86, .48 + .19 * random()]);
    }
    mesh(bank, puff, milk, v(.34, .04, .35), [.64, .47, .55]);
    mesh(bank, puff, milk, v(-.36, .02, .36), [.58, .41, .53]);
    mergeStaticScenery(bank);
    bank.traverse(child => child.layers.set(1));
  }
}

function cloudBank(scene,random){
  const puff=new T.SphereGeometry(1,mobile?9:14,mobile?6:10);
  const clouds=[];
  // Actual park coordinates, independent of camera, zoom and aspect.
  // Leave the airship's flight path and the tops of the rides clear.
  // Stagger the heights so gaps remain between silhouettes at a low tilt.
  // The last four drift visually across the interior as the camera orbits.
  const clusters=[
    [-126,58,15,18],[-106,87,103,24],[-34,54,160,17],[54,78,176,23],
    [148,56,145,18],[218,80,94,21],[251,50,12,16],[230,71,-76,23],
    [166,53,-151,16],[75,72,-179,22],[-18,51,-157,15],[-100,81,-94,21],
    [-52,63,52,14],[19,94,-66,19],[103,64,82,14],[177,91,-29,16]
  ];
  // Only the front shell contributes colour. Otherwise a stack of
  // translucent overlapping puffs would still obscure the scene.
  const depth=new T.MeshBasicMaterial({transparent:true,colorWrite:false,depthWrite:true});
  for(const [x,y,z,size] of clusters){
    const r=size*1.21;
    const bank=new T.Group();
    bank.name='Park cloud';bank.position.set(x,y,z);
    bank.rotation.y=-Math.atan2(z, x-61)+PI/2;
    bank.scale.setScalar(r);
    scene.add(bank);
    const milk=new T.MeshLambertMaterial({color:0xfffefe,emissive:0x929fba,emissiveIntensity:.52,
      transparent:true,depthWrite:false,depthFunc:T.EqualDepth});
    // Keep all lobes in one local mesh, including banks that straddle
    // multiple world-space scenery cells. The depth pass must match it.
    const pieces=[];
    function lobe(x,y,z,sx,sy,sz){
      pieces.push(puff.clone().scale(sx,sy,sz).translate(x,y,z));
    }
    lobe(0,-.04,0,1.26,.34,.71);
    for(let i=-2;i<=2;i++){
      const breadth=.45+.19*random(),height=.45+.33*(2-Math.abs(i))*(.56+random()*.6);
      lobe(i*.52,height*.27+random()*.09,random()*.27,breadth,height*.86,.48+.19*random());
    }
    for(const s of [-1,1])lobe(s*.36,.02,s*.4,.67,.44,.56);
    const body=new T.Mesh(mergeGeometries(pieces),milk);
    body.renderOrder=501;bank.add(body);
    const mask=new T.Mesh(body.geometry,depth);mask.renderOrder=500;bank.add(mask);
    bank.traverse(node=>node.layers.set(2));
    clouds.push({p:bank.position,r,milk,mask,body,depth:0});
  }
  const direction=v(0,0,0),delta=v(0,0,0);
  const landmarks=[
    [v(-8,44,131),47],[v(137,86,-12),38],[v(116,37,-126),30],
    [v(-85,25,-48),29],[v(68,41,0),43],[v(119,27,126),25]
  ];
  const {smoothstep}=T.MathUtils;
  let ship;
  scene.onBeforeRender=(_,world,camera)=>{
    if(!camera.layers.isEnabled(2))return;
    ship??=scene.getObjectByName('Park airship');
    if(camera.isOrthographicCamera)camera.getWorldDirection(direction);
    // Draw the back banks before the near ones. A shared pass for
    // every mask would punch holes at overlapping translucent edges.
    for(const cloud of clouds){
      const {p,r,milk}=cloud;
      const distance=p.distanceTo(camera.position);
      if(!camera.isOrthographicCamera)direction.subVectors(p,camera.position).normalize();
      // Continue the viewing ray beyond this cloud. Fade only on the
      // camera side of the lawn, a high landmark or the passing airship.
      cloud.depth=delta.subVectors(p,camera.position).dot(direction);
      let cover=1-smoothstep(distance,1.7*r,3*r);
      if(direction.y<-.01){
        const t=(8-p.y)/direction.y;
        const d=Math.hypot(p.x+t*direction.x-61,p.z+t*direction.z);
        cover=Math.max(cover,1-smoothstep(d,177-r,203+r));
      }
      for(let i=0;i<=landmarks.length;i++){
        const target=landmarks[i];
        delta.subVectors(target?target[0]:ship.position,p);
        const t=delta.dot(direction);
        if(t<=0)continue;
        const radius=target?target[1]:24;
        const d=delta.addScaledVector(direction,-t).length();
        cover=Math.max(cover,smoothstep(t,0,r)*(1-smoothstep(d,radius*.83,radius+r*1.69)));
      }
      milk.opacity=1-.93*cover;
    }
    clouds.sort((a,b)=>b.depth-a.depth);
    for(let i=0;i<clouds.length;i++){
      clouds[i].mask.renderOrder=500+i*2;
      clouds[i].body.renderOrder=501+i*2;
    }
  };
}

function ring(parent, radius, tube, surface, position, rotation) {
  const torus = mesh(parent, new T.TorusGeometry(radius, tube, 10, 64), surface, position);
  if (rotation) torus.rotation.set(...rotation);
  return torus;
}

function makeTrack(scene, batch) {
  const supports = [];
  // One open sweep runs from landing, through the station, to the take-off.
  const railLength = trackLength - jump.end + jump.start;
  const railSegments = Math.ceil(railLength * 1.3);
  const frames = Array.from({ length: railSegments + 1 }, (_, i) => frameAt(jump.end + railLength * i / railSegments));
  for(const sign of [-1,1]){
    const string=[];
    frames.forEach(({point,right,up},i)=>{
      if(i%2||point.y<lake.level) return;
      const p=point.clone().addScaledVector(right,sign*1.208).addScaledVector(up,.15);
      string.push([p.x,p.y,p.z,i*.092]);
    });
    garland(scene,string,sign>0?[0xffdc54,0xff5971,0xffefac]:[0x2aded9,0x56baff,0xb3fff1],3.01,2.2);
  }
  const tracer=material(colors.rust,{emissive:0xff9847,emissiveIntensity:0});
  tracer.userData.afterDark=.76;
  if(mobile){
    mobileRails(scene,frames,materials.rail,tracer,materials.iron);
  }else{
    const sampledRail = (side, below, radius, surface) => {
      const points = frames.map(({ point, right, up }) => point.clone().addScaledVector(right, side).addScaledVector(up, below));
      const path = new T.CatmullRomCurve3(points, false);
      path.arcLengthDivisions = railSegments * 2;
      mesh(scene, new T.TubeGeometry(path, railSegments, radius, 8, false), surface, v(0, 0, 0));
    };
    sampledRail(-1.03, .04, .158, materials.rail);
    sampledRail(1.03, .04, .158, materials.rail);
    sampledRail(-1.03, .151, .056, tracer);
    sampledRail(1.03, .151, .056, tracer);
    sampledRail(0, -.43, .28, materials.iron);
  }
  const tieCount = Math.ceil(trackLength / 2.10);
  const frame = {};
  const rotation = new T.Quaternion();
  for (let i = 0; i < tieCount; i++) {
    const d = i * trackLength / tieCount;
    if (d > jump.start-.45 && d < jump.end+.45) continue;
    frameAt(d, frame);
    frameMatrix(rotation, frame);
    const runway = d > jump.start-14 && d < jump.end+10;
    batch.add(cube, runway && i%2 ? materials.sulfur : materials.bone,
      frame.point.clone().addScaledVector(frame.up, -.09), [2.5, .15, .38], rotation);
    if (i % 4 === 0) {
      const keel = frame.point.clone().addScaledVector(frame.up, -.46);
      strut(batch, keel, frame.point.clone().addScaledVector(frame.right, -.95), .072, materials.petrol);
      strut(batch, keel, frame.point.clone().addScaledVector(frame.right, .95), .072, materials.petrol);
    }
  }

  for (const d of [jump.start,jump.end]) {
    frameAt(d,frame);
    frameMatrix(rotation,frame);
    const local = (x,y,z=0) => frame.point.clone().addScaledVector(frame.right,x)
      .addScaledVector(frame.up,y).addScaledVector(frame.forward,z);
    batch.add(cube,materials.iron,local(0,-.29),[4,.9,.42],rotation);
    batch.add(cube,materials.sulfur,local(0,.15),[4,.09,.44],rotation);
    for (const s of [-1,1]) {
      strut(batch,local(s*1.91,-.43),local(s*1.91,1.61),.126,materials.petrol);
      batch.add(sphere,d===jump.start?bulbs.sulfur:bulbs.cyan,local(s*1.91,1.7),[.25,.25,.25]);
      for (let i=0;i<3;i++) {
        const z=(d===jump.start?-1:1)*(1+i*1.36);
        strut(batch,local(s*1.91,.69,z-.32),local(s*1.91,.38,z+.14),.08,bulbs.sulfur);
        strut(batch,local(s*1.91,.08,z-.32),local(s*1.91,.38,z+.14),.08,bulbs.sulfur);
      }
      batch.add(cube,materials.petrol,local(s*1.91,.39,d===jump.start?-2.27:2.27),[.11,.92,4.7],rotation);
    }
  }
  // A support has to meet solid ground without cutting a lower turn or a tunnel.
  const bores = tunnels.flatMap(tunnel => {
    const samples = [];
    for (let d = tunnel.start; d <= tunnel.end; d += 1.5) samples.push(frameAt(d).point);
    return samples;
  });
  for (let d = 34; d < trackLength - 27; d += 18) {
    if (d > loopRun.start - 9 && d < loopRun.end + 8) continue;
    if (d > jump.start && d < jump.end) continue;
    if (d > lake.approach+10 && d < lake.surface+26) continue;
    frameAt(d, frame);
    const top = frame.point.clone().addScaledVector(frame.up, -.46);
    const foot = v(top.x, -6.2, top.z);
    if(Math.abs(top.x-4.65)<2.8&&top.z>62&&top.z<90)continue;
    // Span the two meadow crossings beside the horse and elephant.
    // Dropping the foot here also drops its collision proxy.
    if(top.x<6&&(Math.abs(top.z+4)<6||Math.abs(top.z+33)<6))continue;
    if(supports.some(p=>Math.hypot(p.x-top.x,p.z-top.z)<15.4))continue;
    if (bores.some(p => Math.hypot(p.x - top.x, p.z - top.z) < 8.5 && p.y < top.y + 7)) continue;
    let clear = true;
    for (let y = top.y - 6; y > -5; y -= 1.5) {
      if (clearanceAt(top.x, y, top.z) < 4.9) {
        clear = false;
        break;
      }
    }
    if (!clear || Math.abs(frame.forward.y) > .75) continue;
    foot.height = top.y - foot.y;
    supports.push(foot);
    const joint = top.clone().add(v(0, -2.85, 0));
    strut(batch, joint, foot, .37, materials.iron);
    strut(batch, top, joint, .33, materials.iron);
    for (const side of [-1, 1]) {
      const bracket = frame.point.clone().addScaledVector(frame.right, side * .97).addScaledVector(frame.up, -.12);
      strut(batch, bracket, joint, .15, materials.iron);
    }
  }
  return supports;
}

function createTunnel(scene, batch, tunnel, dark) {
  const panelCount = 32;
  const slices = Math.ceil((tunnel.end - tunnel.start) / 1.55);
  const radius = dark ? 5.5 : 6.2;
  const enamel=new T.MeshPhongMaterial({color:dark?0x1754a8:0x216bc3,
    specular:0x405e83,shininess:31,side:T.DoubleSide});
  const glass=new T.MeshPhongMaterial({color:0x94deff,specular:0xbde5ff,
    shininess:44,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide});
  const yellow=enamel.clone();
  yellow.color.set(0xffe34b);
  const tunnelMats=[enamel,yellow,glass];
  const lights=[.18,.62].map(t=>[Math.round(t*slices),Math.round((t+.2)*slices)]);
  const panelVertices = [];
  const uv = [];
  const indices = [];
  const rings = [];
  for (let slice = 0; slice <= slices; slice++) {
    const part = slice / slices;
    const distance = T.MathUtils.lerp(tunnel.start, tunnel.end, part);
    const frame = frameAt(distance);
    const center = frame.point.clone().addScaledVector(frame.up, 1.9);
    const flare = 1 + .058 * Math.max(0, 1 - Math.min(part, 1 - part) * 12);
    const row = [];
    for (let facet = 0; facet <= panelCount; facet++) {
      const angle = TAU * facet / panelCount;
      const vertex = center.clone().addScaledVector(frame.right, cos(angle) * radius * flare)
        .addScaledVector(frame.up, sin(angle) * radius * flare);
      row.push(vertex);
      panelVertices.push(vertex.x, vertex.y, vertex.z);
      uv.push(facet * .35, part * (tunnel.end - tunnel.start) * .075);
    }
    rings.push(row);
    const entrance = slice === 0 || slice === slices;
    if (entrance) {
      const angle = new T.Quaternion();
      frameMatrix(angle, frame);
      for (let stripe = 0; stripe < 3; stripe++) {
        const rim = ring(scene, radius * flare + stripe * .19, .136,
          [materials.white, materials.blue, materials.iron][stripe],
          center.clone().addScaledVector(frame.forward, stripe * (slice ? -.145 : .145)));
        rim.quaternion.copy(angle);
      }
    }
    if (slice === Math.floor(slices/2) || entrance) {
      const rib = materials.iron;
      const glow = dark ? [bulbs.copper, bulbs.blue, bulbs.cyan][Math.floor(slice / 5) % 3] : bulbs.sulfur;
      for (let facet = 0; facet < panelCount; facet++) {
        strut(batch, row[facet], row[facet + 1], entrance ? .23 : .105, rib);
        if (facet % 4 === 0) {
          const bulb = row[facet].clone().lerp(center, .037);
          batch.add(sphere, materials.iron, bulb, [.26, .26, .26]);
          batch.add(sphere, glow, bulb.clone().lerp(center, .03), [.145, .145, .145]);
        }
      }
    }
  }
  const geometry = new T.BufferGeometry();
  // Four yellow bands between blue ends, measured along the track.
  // Share the same mesh boundaries and normals across stripes and windows.
  const stripes=[[],[]],glazing=[];
  for(let slice=0;slice<slices;slice++){
    const pane=lights.some(([a,b])=>slice>=a&&slice<b);
    const stripe=stripes[Math.floor((slice+.5)*9/slices)%2];
    for(let facet=0;facet<panelCount;facet++){
      const a=slice*(panelCount+1)+facet,b=a+panelCount+1;
      const faces=pane&&facet>=3&&facet<13?glazing:stripe;
      faces.push(a,b,a+1,b,b+1,a+1);
    }
  }
  for(const [a,b] of lights){
    for(const end of [a,b])for(let j=3;j<13;j++)
      strut(batch,rings[end][j],rings[end][j+1],.14,materials.white);
    for(const side of [3,13])for(let i=a;i<b;i++)
      strut(batch,rings[i][side],rings[i+1][side],.14,materials.white);
  }
  for(const [materialIndex,faces] of [...stripes,glazing].entries()){
    geometry.addGroup(indices.length,faces.length,materialIndex);
    indices.push(...faces);
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(panelVertices, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mesh(scene, geometry, tunnelMats, v(0, 0, 0));
  for (const facet of [2, 14]) {
    const path = rings.map(row => row[facet].clone().lerp(row[(facet + panelCount/2) % panelCount], .04));
    pipe(scene, path, .071, materials.iron, slices * 2);
  }
  for (let i = 1; i < slices; i++) {
    const frame = frameAt(tunnel.start + i / slices * (tunnel.end - tunnel.start));
    const rotation = new T.Quaternion();
    frameMatrix(rotation, frame);
    for (const side of [-1, 1]) {
      const mount = frame.point.clone().addScaledVector(frame.right, side * 2.17).addScaledVector(frame.up, .12);
      batch.add(cube, materials.iron, mount, [.65, .18, 1.43], rotation);
      if (i % 3 === 0) {
        batch.add(cube, side < 0 ? bulbs.copper : bulbs.cyan, mount.clone().addScaledVector(frame.up, .11), [.17, .07, .65], rotation);
      }
    }
  }
  return geometry;
}

function signTexture(line, smallLine) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 224;
  const context = canvas.getContext('2d');
  context.fillStyle = '#174f61';
  context.beginPath();
  context.roundRect(4, 4, 760, 216, 14);
  context.fill();
  context.lineWidth = 6;
  context.strokeStyle = '#ffda53';
  context.beginPath();
  context.roundRect(15, 15, 738, 194, 9);
  context.stroke();
  context.textAlign = 'center';
  context.fillStyle = '#fff1cc';
  context.font = 'bold 78px Helvetica, "Helvetica Neue", Arial, sans-serif';
  context.fillText(line, 384, 111);
  context.fillStyle = '#ffd35b';
  context.font = 'bold 28px Helvetica, "Helvetica Neue", Arial, sans-serif';
  context.fillText(smallLine, 384, 166);
  context.fillStyle = '#f26d65';
  for (const x of [34, 734]) for (const y of [34, 190]) {
    context.beginPath();
    context.arc(x, y, 5, 0, TAU);
    context.fill();
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function deckFinish() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 256;
  const context = tile.getContext('2d');
  context.fillStyle = '#fff1cb';
  context.fillRect(0, 0, 256, 256);
  context.fillStyle = '#389d9b';
  for (let y=0; y<8; y++) for (let x=0; x<8; x++) {
    if ((x+y)%2) context.fillRect(x*32,y*32,32,32);
  }
  context.strokeStyle = '#c3b393';
  context.lineWidth = 1;
  for (let line=0; line<=256; line+=32) {
    context.beginPath();context.moveTo(line,0);context.lineTo(line,256);context.stroke();
    context.beginPath();context.moveTo(0,line);context.lineTo(256,line);context.stroke();
  }
  const random = randomSource(81421);
  for (let i = 0; i < 8600; i++) {
    context.fillStyle = i % 3 ? '#14263014' : '#e5ddc42a';
    context.fillRect(random() * 256, random() * 256, 1 + random() ** 3 * 8, .5 + random());
  }
  const map = new T.CanvasTexture(tile);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(.5, .125);
  map.anisotropy = 6;
  return material(0xffffff, { map });
}

function makeStation(scene) {
  const station = new T.Group();
  station.position.set(0, 15.8, 45);
  scene.add(station);
  const plate = deckFinish();
  const stationLamps=[];
  for (const side of [-1, 1]) {
    mesh(station, cube, materials.iron, v(side * 4.6, -.63, 1), [5.9, .82, 35]);
    mesh(station, cube, materials.copper, v(side * 4.72, -1.06, 1), [5.6, .22, 35]);
    mesh(station, cube, materials.sulfur, v(side * 1.72, -.16, 1), [.13, .063, 34.6]);
    for (let i = 0; i < 24; i++) {
      const z = -15.4 + i * 1.43;
      mesh(station, cube, plate, v(side * 4.61, -.19, z), [5.42, .09, 1.37]);
      if (i % 3 === 0) mesh(station, cube, materials.bone, v(side * 1.95, -.124, z), [.33, .018, .064]).rotation.y = side * -.46;
    }
    for (let z = -11; z <= 10; z += 3.5) {
      mesh(station, cylinder, materials.bone, v(side * 7.4, .80, z), [.102, 1.95, .102]);
      stationLamps.push([side*7.4,1.84,z]);
      mesh(station, sphere, bulbs.sulfur, v(side * 7.4, 1.78, z), [.109, .067, .109]);
      mesh(station, cube, materials.black, v(side * 7.4, -.15, z), [.38, .24, .38]);
    }
    for (const y of [.67, 1.41]) {
      pipe(station, [v(side * 7.4, y, -11), v(side * 7.4, y, 0), v(side * 7.4, y, 10)], .057, y > 1 ? materials.bone : materials.glass);
    }
    for (const z of [12]) {
      const x = side * 6.35;
      for (let course = 0; course < 9; course++) {
        const color = [materials.iron, materials.copper, materials.sulfur][course % 3];
        const width = course === 0 ? 1.26 : course === 8 ? 1.16 : .91;
        mesh(station, cylinder, color, v(x, .43 + course * .84, z), [width, .845, width]);
      }
      mesh(station, cube, materials.iron, v(x, 7.81, z), [2.45, .53, 2.45]);
      mesh(station, sphere, bulbs.sulfur, v(x, 8.21, z), [.34, .28, .34]);
    }

  }
  for (const z of [12]) {
    for (const depth of [-.53, .53]) {
      const arch = [];
      for (let i = 0; i <= 16; i++) {
        const a = i * PI / 16;
        arch.push(v(4.5 * cos(a), 1.7 + 4.9 * sin(a), z + depth));
      }
      pipe(station, arch, .159, depth<0 ? materials.iron : materials.copper, 40);
      if (depth < 0) continue;
      for (let i = 0; i < arch.length; i++) {
        const point = arch[i];
        stationLamps.push([point.x,point.y,point.z+.25],[point.x,point.y,point.z-1.32]);
        mesh(station, cube, i % 2 ? materials.bone : materials.glass, v(point.x, point.y, z), [.22, .24, 1.07]);
        if (i % 4 === 2) mesh(station, cube, bulbs.sulfur, v(point.x * .965, point.y - .11, point.z), [.30, .12, .33]).rotation.z = (i - 8) * .16;
      }
    }
    for (const side of [-1, 1]) {
      mesh(station, cube, materials.copper, v(side * 4.53, .76, z), [.63, 1.92, 1.3]);
      mesh(station, cube, materials.bone, v(side * 4.53, .05, z), [.99, .28, 1.58]);
    }
  }
  for (const z of [-11, 0, 11]) {
    for (const side of [-1, 1]) {
      mesh(station, cylinder, materials.iron, v(side * 3.65, -10.8, z), [.65, 19.85, .65]);
    }
    mesh(station, cube, materials.iron, v(0, -1.41, z), [12.6, .86, 1.4]);
  }
  const sign = new T.MeshBasicMaterial({ map: signTexture('CLOUD NINE', 'RIDE STATION'), transparent: true, side: T.DoubleSide, depthWrite: false });
  mesh(station, new T.PlaneGeometry(5.6, 1.64), sign, v(0, 6.64, 11.41));
  garland(station,stationLamps,0xffbe52,2.32,1.7);
  mergeStaticScenery(station);
}

const paintedSphere = new T.SphereGeometry(1, 48, 32);

function paintedBall(scene, paint, position, size, index, tilt) {
  const unit = new T.Group();
  unit.position.copy(position);
  unit.rotation.set(tilt * .65, index * .54, tilt);
  unit.name=['Coral checker ball','Spotted ball','Checker ball','Striped planet','Black and white banded ball'][index];
  unit.scale.setScalar(size*.86);
  scene.add(unit);
  const shell = mesh(unit, paintedSphere, paint[index % paint.length], v(0, 0, 0));
  return { unit, shell };
}

function populateAir(scene, assets, random) {
  const floats = [];
  const spheres = [
    [-39, 58, 19, 5.5, 2, -.32], [43, 72, -21, 4.2, 1, -.31],
    [48, 71, -101, 6.2, 3, .47], [81, 37, -117, 5.2, 0, .55],
    [169, 62, -42, 4.1, 3, -.68],
    [118, 54, 64, 4.6, 2, -.28],
    [-34, 36, 77, 4.2, 4, 0],
  ];
  for (const [x, y, z, size, color, tilt] of spheres) {
    if (clearanceAt(x, y, z) < size + 3.5) continue;
    const { unit, shell } = paintedBall(scene, assets.paint, v(x, y, z), size, color, tilt);
    floats.push({ object: unit, shell, y, angle: tilt, amplitude: .48 + random() * .70, period: 7 + random() * 6, phase: random() * TAU });
  }
  horizonClouds(scene, random);
  cloudBank(scene, randomSource(92063));
  return floats;
}


function makeCart(scene, body, hood, rear = false) {
  const cart = new T.Group();
  cart.scale.set(.9, .86, 1.03);
  scene.add(cart);
  mesh(cart, paintedSphere, body, v(0, .65, -.73), [1.07, .56, 1.88]);
  mesh(cart, paintedSphere, hood, v(0, .91, -1.25), [.95, .5, 1.26]);
  const stripes = [v(0, 1.37, -.68), v(0, 1.423, -1.25), v(0, 1.352, -1.93), v(0, 1.13, -2.34)];
  for (const x of [-.16, .16]) pipe(cart, stripes.map(point => point.clone().add(v(x, -.014, 0))), .054, materials.bone);
  mesh(cart, sphere, materials.iron, v(0, .92, .05), [.78, .37, .9]);
  mesh(cart, sphere, materials.petrol, v(0, 1.12, .7), [.79, .71, .26]);
  mesh(cart, sphere, materials.zinc, v(0, 1.35, .68), [.62, .2, .26]);
  const lapBar = rear
    ? [v(-.87,.79,-.13),v(-.78,1.52,-.425),v(0,1.55,-.45),v(.78,1.52,-.425),v(.87,.79,-.13)]
    : [v(-.87, .79, -.13), v(-.73, 1.22, -.41), v(0, 1.27, -.72), v(.73, 1.22, -.41), v(.87, .79, -.13)];
  pipe(cart, lapBar, .075, materials.sulfur);
  for (const side of [-1, 1]) {
    mesh(cart, sphere, materials.iron, v(side, .51, -.57), [.22, .25, 1.32]);
    mesh(cart, sphere, bulbs.sulfur, v(side * .67, .84, -2.04), [.19, .11, .2]);
    const panel = [v(side * .42, 1.26, -.72), v(side * .51, 1.34, -1.26), v(side * .47, 1.28, -1.82), v(side * .32, 1.20, -2.17)];
    pipe(cart, panel, .018, materials.zinc, 23);
    for (const bolt of panel) mesh(cart, sphere, materials.bone, bolt, [.034, .022, .034]);
    for (const z of [-1.19, .4]) {
      const wheel = mesh(cart, cylinder, materials.black, v(side, .19, z), [.24, .2, .24]);
      wheel.rotation.z = PI / 2;
    }
  }
  for (const z of [-1.33, -1.51, -1.69, -1.87]) {
    const rib = mesh(cart, cube, materials.black, v(0, 1.424 - (z + 1.32) ** 2 * .13, z), [.33, .02, .038]);
    rib.rotation.y = .015;
  }
  mergeStaticScenery(cart);
  return cart;
}

// Display-space grade, including the sky and fog but excluding the HTML controls.
// Nudge ochre towards yellow and violet towards blue. Deepen midtones
// slightly while keeping dark silhouettes, white clouds and lights clear.
const grade = `
{
  vec3 rgb = clamp(gl_FragColor.rgb,0.,1.);
  float l = (max(rgb.r,max(rgb.g,rgb.b))+min(rgb.r,min(rgb.g,rgb.b)))*.5;
  float top = max(rgb.r,max(rgb.g,rgb.b));
  float bottom = min(rgb.r,min(rgb.g,rgb.b));
  float c = top-bottom;
  float h = (top==rgb.r ? (rgb.g-rgb.b) : top==rgb.g ? (rgb.b-rgb.r)+2.*c : (rgb.r-rgb.g)+4.*c)/max(c,.00001);
  h = mod(h,6.);
  // Keep natural browns. Split vivid warm paints into rose and lemon,
  // and steer violet lights toward swimming-pool blue or rose.
  float paint = smoothstep(.11,.39,c)*smoothstep(.26,.5,l);
  #if defined(ANIMAL_HIDE) || defined(KEEP_GOLD)
    paint=0.;
  #endif
  // Never branch abruptly between paint colours as the light changes.
  float warm=h>5.61?h-6.:h;
  if(warm<1.05) h=mix(warm,mix(-.095,.927,smoothstep(.40+.125*twilight,.68+.025*twilight,warm)),
    paint*smoothstep(-.38,-.06,warm)*(1.-smoothstep(.91,1.05,warm)));
  else if(h>3.53 && h<5.61) {
    float violet=smoothstep(3.64,4.5,h)*(1.-smoothstep(5.21,5.61,h));
    c*=1.-.88*violet*(1.-smoothstep(.0,.37,abs(h-4.91)));
    h=mix(min(h,3.64),5.61,smoothstep(4.84,4.98,h));
  }
  else if(h>1.15 && h<2.86) h+=.12*smoothstep(1.15,1.52,h)*(1.-smoothstep(2.58,2.86,h));
  vec3 ramp = abs(mod(h+vec3(0.,4.,2.),6.)-3.);
  float white = smoothstep(.68,.96,l)*(1.-smoothstep(.06,.32,c));
  float mid = 4.*l*(1.-l);
  float lightness = l - mix(.009,.036,twilight)*mid*mid;
  float chroma = min(c*(1.+.025*mid),2.*min(lightness,1.-lightness));
  gl_FragColor.rgb = lightness + chroma*(1.-.32*white)*(clamp(ramp-1.,0.,1.)-.5);
}
`;

export async function buildWorld(boardRide) {
  const scene = new T.Scene();
  const lights=setSky(scene);
  // The two closed upper rooms share warm indoor light at every hour.
  // The park camera never sees these lights, or the rooms' contents.
  const ceiling=new T.HemisphereLight(0xfff5dd,0xd4c8c9,1.92);
  const spot=new T.DirectionalLight(0xffeedc,1.92),discoBlue=new T.Color(0x6799ee),discoRose=new T.Color(0xfa99ba);
  spot.position.set(3,7,4);
  ceiling.layers.set(3);spot.layers.set(3);scene.add(ceiling,spot);
  const assets = loadScenery();
  const batch = makeBatch(scene);
  const random = randomSource(92063);
  const supports = makeTrack(scene, batch);
  makeStation(scene);
  const shells = tunnels.map((tunnel, index) => createTunnel(scene, batch, tunnel, index === 1));
  const floats = populateAir(scene, assets, random);
  const illumination={value:0};
  const {terrain,traffic,animateParade,spin} = buildParade(scene, supports, shells,illumination);
  const passenger = v(0,0,0), visitor = v(0,0,0);
  const lagoon = buildLagoon(scene, mergeStaticScenery);
  batch.flush();
  const park = scene.getObjectByName('Parade scenery');
  // Bake the static midday shadow map once. Moving parts keep their contact shadows.
  if (!mobile) park.traverse(node => {
    if (!node.isMesh || node.material.transparent) return;
    if (node.userData.airborne) return;
    node.castShadow = true;
    node.receiveShadow = true;
  });
  // Keep the sand banks and rails independent of the deep-water cut-off.
  const terrace=park.getObjectByName('Garden terrace');
  const fleet=scene.getObjectByName('Street traffic');
  const overviewBounds = new T.Box3().setFromObject(park ?? scene);
  scene.attach(terrace);
  overviewBounds.union(new T.Box3().setFromObject(lagoon.root));
  // The buried point must not pull the opening orbit below the island.
  lagoon.addKeel();
  const zeppelin=airship(park);
  terrain.observatory=observatory(scene);
  const surface={lights,gate:lagoon.gate,distance:0,wheel:0,time:0};
  const explore = createExplorers(scene,terrain,document.getElementById('roam'),boardRide,zeppelin,surface);
  terrain.diver=lagoon.diver;
  terrain.addReef(lagoon.sites);
  terrain.addReef(lagoon.root.getObjectByName('Nessie'),true);
  const trainSplash=makeSplash(scene,true),carSplash=makeSplash(scene);
  const wheelSeat = scene.getObjectByName('Wheel camera');
  const cart = makeCart(scene, materials.sulfur, materials.blue);
  const trailing = [
    makeCart(scene, materials.rail, materials.iron, true),
    makeCart(scene, materials.glass, materials.copper, true),
  ];
  const riders = [seatCats(trailing[0], 2, 3), seatCats(trailing[1], 1, 0)];
  const trailingFrame = {};
  const daylight = scene.fog.color.clone();
  const cyan = new T.Color(0x55d7d4),deepSea=new T.Color(0x2587ac);
  const seawater = new T.Color();
  const show=lightShow(scene,illumination);
  const tickClock=parkTime(scene,lights,daylight,lagoon.night,illumination);
  terrain.observatory.update(tickClock());
  // Daylight writes a fresh palette each frame. Blend across the street
  // threshold only, then hold a fixed house light and neutral colour grade.
  const houseLights=[
    [lights.fill,0xfff9ee,2.06],[lights.key,0xfff1d6,1.82],[lights.rim,0xffebc6,.79]
  ].map(([lamp,hue,power])=>[lamp,new T.Color(hue),power]);
  const bounce=new T.Color(0xc4cdda),insideFog=new T.Color(0x354047);
  const gallery=terrain.shops.find(g=>g.name==='Clock tower')?.gallery;
  const palace=terrain.towers.find(b=>b.cinema);
  function indoorLight(mode,p){
    if(mode!=='cat'&&mode!=='drive')return;
    const cat=explore.cat;
    let a=mode==='cat'?(cat.chamber||cat.indoors?1:cat.clockLight):0;
    if(!a&&mode==='cat'&&gallery){
      const sample=gallery.sample(p.x,p.z,p.y);
      if(sample)a=1-T.MathUtils.smoothstep(sample.r,5.5,8.1);
    }
    if(!a&&palace&&Math.abs(p.y-palace.lower)<6.9&&Math.abs(palace.side(p))<15.8){
      const d=palace.depth(p);
      if(d> -2.9)a=T.MathUtils.smoothstep(palace.front-d,-.6,2.6);
    }
    if(!a)a=terrain.paintworks.indoorLight(p);
    if(!a)return;
    for(const [lamp,c,power] of houseLights){
      lamp.color.lerp(c,a);lamp.intensity=T.MathUtils.lerp(lamp.intensity,power,a);
    }
    lights.fill.groundColor.lerp(bounce,a);
    lights.sky.twilight.value*=1-a;
    daylight.lerp(insideFog,a);
  }
  const graded = new Set();
  scene.traverse(node => {
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    for (const mat of materials) {
      if (!mat || graded.has(mat)) continue;
      graded.add(mat);
      if(mat.userData.windows)mat.customProgramCacheKey=()=>'houses';
      if(mat.userData.dunes)mat.customProgramCacheKey=()=>'oasis';
      if(mat.userData.sand)mat.customProgramCacheKey=()=>'lagoon-sand';
      const prepare=mat.onBeforeCompile;
      mat.onBeforeCompile = (shader,renderer) => {
        prepare.call(mat,shader,renderer);
        if(mat.userData.windows)windowLight(shader,illumination);
        // Shade the actual ground so the dunes continue either side
        // of the highway without covering the road or changing wheel height.
        if(mat.userData.dunes){
          shader.vertexShader='varying vec2 oasis;\n'+shader.vertexShader.replace(
            '#include <begin_vertex>','#include <begin_vertex>\n oasis=(modelMatrix*vec4(position,1.)).xz;');
          shader.fragmentShader='varying vec2 oasis;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            if(length((oasis-vec2(${pool.x.toFixed(2)},${pool.z.toFixed(2)}))/vec2(${pool.rx},${pool.rz}))<1.)discard;
            vec2 q=(oasis+vec2(32.,105.))/vec2(73.,59.);
            float rim=length(q)+.088*sin(q.x*6.+q.y*2.)+.06*sin(q.y*8.-q.x*2.)+.025*cos(q.x*14.+q.y*8.);
            float wind=oasis.y+.23*oasis.x+2.1*sin(oasis.x*.21);
            float dune=smoothstep(.71,.94,sin(wind*.36))*.072+.038*cos(wind*.22);
            vec3 desert=vec3(.92,.674,.295)+vec3(.68,.72,.57)*dune;
            desert+=.119*smoothstep(.9,.95,rim);
            diffuseColor.rgb=mix(diffuseColor.rgb,desert,1.-smoothstep(.995,1.005,rim));
          `);
        }
        if(mat.userData.sand){
          shader.vertexShader='varying vec2 reefUV;\n'+shader.vertexShader.replace(
            '#include <begin_vertex>','#include <begin_vertex>\n reefUV=position.xz;');
          shader.fragmentShader='varying vec2 reefUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            vec2 q=reefUV;
            float waves=sin(q.x*.47+sin(q.y*.28)+q.y*.11);
            float drift=cos(q.x*.086+.72*sin(q.y*.123))+sin(q.y*.106+q.x*.029+.36*waves);
            float ripples=sin(q.y*2.48+drift*2.85+waves*2.2+sin(q.x*.32));
            float gleam=cos(q.x*1.1+waves)+sin(q.y*1.17+waves*1.6);
            float silt=smoothstep(.29,1.61,drift+.17*waves);
            vec3 lagoon=mix(vec3(.77,.91,1.),vec3(.23,.63,.89),silt);
            diffuseColor.rgb*=lagoon*(.88+.082*ripples+.068*waves+.22*smoothstep(1.06,1.96,gleam));
          `);
        }
        const marker = shader.fragmentShader.includes('#include <fog_fragment>') ?
          '#include <fog_fragment>' : '#include <colorspace_fragment>';
        if(shader.fragmentShader.includes(marker)){
          shader.uniforms.twilight=lights.sky.twilight;
          shader.fragmentShader='uniform float twilight;\n'+shader.fragmentShader.replace(marker,marker + grade);
        }
      };
    }
  });
  const fireworks=lakeFireworks(park,lake,randomSource(2659));
  if (mobile) prepareMobile(scene, park);
  let nightStart=null;
  return {
    scene,carousel:terrain.carousel,
    overviewBounds, explore, wheelSeat, addresses:terrain.addresses,mapTrees:terrain.mapTrees,visitor,
    pickRide(ride,camera,x,y) {
      // Include the open space inside the empty cabin and between car seats.
      const ray=new T.Raycaster();
      ray.setFromCamera({x,y},camera);
      const box=new T.Box3();
      if(ride==='wheel')box.setFromObject(wheelSeat.parent.parent);
      else for(const car of [cart,...trailing])box.expandByObject(car);
      return ray.ray.intersectsBox(box);
    },
    setDepth(eye) {
      const below=eye?lake.level-eye.y:-1;
      const blend=T.MathUtils.smoothstep(below,-.3,2.4);
      const depth=T.MathUtils.smoothstep(below,9,lake.level-lake.floor);
      const cover=T.MathUtils.smoothstep(below,1,13);
      scene.fog.color.copy(daylight).lerp(seawater.copy(cyan).lerp(deepSea,depth),blend);
      scene.fog.density = .0056 + .0052*blend;
      // Cull only once the surface completely hides the island.
      park.visible=fleet.visible=cover<1;
      lagoon.dive(blend,seawater,cover);
    },
    update(frame, time, dt, distance = 0, mode = 'toy',step=dt) {
      terrain.observatory.update(tickClock());
      // The instrument displays only need these signals. No surface
      // traffic, schools of fish or fireworks to simulate inside the base.
      if(mode==='drive'&&explore.belowGround){
        surface.distance=distance;
        surface.wheel=spin(time);
        surface.time=time;
        return;
      }
      zeppelin.update(time);
      if(lights.sky.night.value<.68)nightStart=null;
      else nightStart??=time;
      const nightAge=nightStart===null?-1:time-nightStart;
      fireworks(nightAge,lights.sky.night.value);
      const phase=nightAge<6?-1:((nightAge-6)%60)/1.27;
      lights.sky.meteor.value=phase;
      lights.meteor.visible=phase>=0&&phase<1&&terrain.observatory.active!=='shower';
      const car=explore.carPosition;
      trainSplash(frame.point,dt,mode==='onboard'?frame:null);
      carSplash(car,dt);
      const onFoot=mode==='cat'?explore.cat.position:null;
      indoorLight(mode,onFoot||car);
      traffic.update(dt,car,explore.blocksTraffic?explore.birdPosition:null,onFoot,terrain.arrivalLane);
      cart.position.copy(frame.point);
      frameMatrix(cart.quaternion, frame);
      for (const [index, car] of trailing.entries()) {
        frameAt(distance - (index + 1) * 3.67, trailingFrame);
        car.position.copy(trailingFrame.point);
        frameMatrix(car.quaternion, trailingFrame);
        riders[index](time);
      }
      passenger.copy(frame.point).addScaledVector(frame.up,2.14);
      // Observe the physical rider. Panning, orbiting and zooming never move the target.
      visitor.copy(passenger);
      if(mode==='drive') visitor.copy(car).y+=1.12;
      else if(mode==='cat')visitor.copy(explore.cat.position).y+=.98;
      else if(mode==='fly') visitor.copy(explore.birdPosition);
      else if(mode==='wheel') wheelSeat.getWorldPosition(visitor);
      else if(mode==='carousel')visitor.copy(terrain.carousel.position);
      animateParade(time,dt,visitor,distance,passenger,step,car,onFoot,mode,
        mode==='fly'&&explore.landed?explore.birdPosition:null);
      const dim=onFoot?terrain.towers.find(t=>t.party)?.blackout||0:0;
      ceiling.intensity=1.92-1.65*dim;spot.intensity=1.92-1.47*dim;
      ceiling.color.setHex(0xfff5dd).lerp(discoBlue,dim);spot.color.setHex(0xffeedc).lerp(discoRose,dim);
      show(time);
      const sub=mode==='drive'&&explore.diving?car:null;
      lagoon.gate.update(step,sub,visitor,mode==='toy');
      lagoon.update(time,dt,visitor,sub,mode==='fly',mode==='toy');
      if(mode==='toy')explore.circleIsland(dt);
      explore.syncPerch();
      for (const { object, shell, y, angle, amplitude, period, phase } of floats) {
        const motion = time * TAU / period + phase;
        object.position.y = y + sin(motion) * amplitude;
        // The horizontal bands stay level while their ball bobs.
        if (angle) object.rotation.z = angle + cos(motion) * .045;
        if (shell) shell.rotation.y = time * .09;
      }
    },
  };
}
