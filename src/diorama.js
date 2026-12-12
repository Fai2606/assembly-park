import * as T from '../vendor/three.module.min.js';

const { clamp, lerp } = T.MathUtils;
const baseAzimuth = -.52;
const baseElevation = .79;

export function createDiorama(renderer, bounds) {
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .8, 1500);
  const type = renderer.extensions.has('EXT_color_buffer_float') ? T.HalfFloatType : T.UnsignedByteType;
  const target = new T.WebGLRenderTarget(1, 1, {
    type,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  target.texture.name = 'Toy View color';
  const blurTarget = new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false });
  const screen = new T.Scene();
  const screenCamera = new T.Camera();
  const size = new T.Vector2();
  const focus = new T.Vector3();
  const center = bounds.getCenter(new T.Vector3());
  const extent = bounds.getSize(new T.Vector3());
  const radius = Math.max(130, extent.length() * 1.12);
  const viewRight = new T.Vector3();
  const viewUp = new T.Vector3();
  const elevationVector = new T.Vector3();
  const thinFog = new T.FogExp2();
  const uniforms = {
    imageColor: { value: target.texture },
    imageDepth: { value: target.depthTexture },
    blurDirection: { value: new T.Vector2() },
    focusBand: { value: new T.Vector3(.5, .5, .5) },
    lensSpan: { value: 1 },
    maxBlur: { value: 16 },
  };
  const lens = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: lensVertexSource(),
    fragmentShader: lensFragmentSource(),
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), lens);
  quad.frustumCulled = false;
  screen.add(quad);

  function frameScene(look, aspect) {
    const azimuth = baseAzimuth + look.yaw;
    const elevation = clamp(baseElevation + look.pitch * .51, .41, 1.16);
    elevationVector.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation));
    camera.position.copy(center).addScaledVector(elevationVector, radius);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    viewRight.setFromMatrixColumn(camera.matrixWorld, 0);
    viewUp.setFromMatrixColumn(camera.matrixWorld, 1);
    const projectedSpan = axis =>
      Math.abs(axis.x) * extent.x + Math.abs(axis.y) * extent.y + Math.abs(axis.z) * extent.z;
    const halfFrame = .5 * Math.max(projectedSpan(viewRight) / aspect, projectedSpan(viewUp));
    const scale = lerp(.95, .59, look.ahead);
    const halfHeight = halfFrame * scale;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.bottom = -halfHeight;
    camera.top = halfHeight;
    camera.updateProjectionMatrix();
    uniforms.lensSpan.value = (camera.far - camera.near) / (camera.top - camera.bottom);
  }

  return {
    render(scene, frame, look) {
      renderer.getDrawingBufferSize(size);
      if (size.x < 1 || size.y < 1) return;
      frameScene(look, size.x / size.y);
      const scale = Math.min(1, Math.sqrt(1800000 / (size.x * size.y)));
      const width = Math.max(1, Math.round(size.x * scale));
      const height = Math.max(1, Math.round(size.y * scale));
      if (width !== target.width || height !== target.height) {
        target.setSize(width, height);
        blurTarget.setSize(width, height);
      }
      uniforms.maxBlur.value = clamp(height * .030, 11, 24);

      focus.copy(frame.point).addScaledVector(frame.up, 2).project(camera);
      uniforms.focusBand.value.set(.5 + focus.x * .5,
        lerp(.52, clamp(.5 + focus.y * .5, .18, .82), .35),
        .5 + focus.z * .5);

      const defaultFog = scene.fog;
      if (defaultFog?.isFogExp2) {
        thinFog.color.copy(defaultFog.color);
        thinFog.density = defaultFog.density * .32;
        scene.fog = thinFog;
      }
      const previousTarget = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      try {
        renderer.render(scene, camera);
        uniforms.imageColor.value = target.texture;
        uniforms.blurDirection.value.set(1 / width, 0);
        renderer.setRenderTarget(blurTarget);
        renderer.render(screen, screenCamera);
      } finally {
        scene.fog = defaultFog;
        renderer.setRenderTarget(previousTarget);
      }
      uniforms.imageColor.value = blurTarget.texture;
      uniforms.blurDirection.value.set(0, 1 / height);
      renderer.render(screen, screenCamera);
    },
  };
}

function lensVertexSource() {
  return `
    varying vec2 frameUv;
    void main() {
      frameUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;
}

function lensFragmentSource() {
  return `
    uniform sampler2D imageColor;
    uniform sampler2D imageDepth;
    uniform vec2 blurDirection;
    uniform vec3 focusBand;
    uniform float lensSpan;
    uniform float maxBlur;
    varying vec2 frameUv;

    void main() {
      // Slant the focal strip through the scene depth as well as across the screen.
      float depth = texture2D(imageDepth, frameUv).r;
      float tilt = clamp((depth - focusBand.z) * lensSpan * .12, -.135, .135);
      float band = abs(frameUv.y - focusBand.y + .10 * (frameUv.x - focusBand.x) - tilt);
      float defocus = smoothstep(.07, .39, band);
      vec3 color = texture2D(imageColor, frameUv).rgb;
      if (defocus > .009) {
        vec2 radius = maxBlur * defocus * blurDirection;
        vec3 total = color * .20;
        total += texture2D(imageColor, frameUv + radius * .15).rgb * .176;
        total += texture2D(imageColor, frameUv - radius * .15).rgb * .176;
        total += texture2D(imageColor, frameUv + radius * .32).rgb * .121;
        total += texture2D(imageColor, frameUv - radius * .32).rgb * .121;
        total += texture2D(imageColor, frameUv + radius * .48).rgb * .064;
        total += texture2D(imageColor, frameUv - radius * .48).rgb * .064;
        total += texture2D(imageColor, frameUv + radius * .69).rgb * .03;
        total += texture2D(imageColor, frameUv - radius * .69).rgb * .03;
        total += texture2D(imageColor, frameUv + radius * .89).rgb * .009;
        total += texture2D(imageColor, frameUv - radius * .89).rgb * .009;
        color = total;
      }
      gl_FragColor = vec4(color, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `;
}
