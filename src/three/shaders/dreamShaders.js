import * as THREE from 'three';

const GLSL_NOISE_LIB = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2D(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm2(vec2 p) {
    return noise2D(p) * 0.65 + noise2D(p * 2.06 + vec2(1.7, 3.1)) * 0.35;
  }
`;

export const CelestialSkyShader = {
  uniforms: {
    uTime: { value: 0 },
    uTopColor: { value: new THREE.Color('#3563a8') },
    uMidColor: { value: new THREE.Color('#86b2e4') },
    uHorizonColor: { value: new THREE.Color('#fae2ba') },
    uSunDir: { value: new THREE.Vector3(0.28, 0.36, -0.82).normalize() },
  },
  vertexShader: /* glsl */ `
    varying vec3 vWorldDirection;
    void main() {
      vec4 worldPosition = modelMatrix * vec4(position, 1.0);
      vec3 delta = worldPosition.xyz - cameraPosition;
      vWorldDirection = length(delta) > 0.0001 ? normalize(delta) : vec3(0.0, 1.0, 0.0);
      gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uTopColor;
    uniform vec3 uMidColor;
    uniform vec3 uHorizonColor;
    uniform vec3 uSunDir;
    varying vec3 vWorldDirection;
    ${GLSL_NOISE_LIB}

    void main() {
      vec3 dir = length(vWorldDirection) > 0.0001 ? normalize(vWorldDirection) : vec3(0.0, 1.0, 0.0);
      float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

      vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.38, 0.62, h));
      col = mix(col, uTopColor, smoothstep(0.6, 0.94, h));

      vec3 sunD = normalize(uSunDir);
      float sunAmt = clamp(dot(dir, sunD), 0.0001, 1.0);
      col += vec3(1.0, 0.92, 0.74) * pow(sunAmt, 10.0) * 0.34;
      col += vec3(1.0, 0.96, 0.88) * pow(sunAmt, 84.0) * 0.48;

      if (dir.y > 0.04) {
        vec2 skyUv = dir.xz / (dir.y + 0.42) * 1.15 + vec2(uTime * 0.006, -uTime * 0.004);
        float cirrus = fbm2(skyUv);
        float cloudMask = smoothstep(0.52, 0.86, cirrus) * smoothstep(0.04, 0.32, dir.y);
        vec3 cloudCol = mix(vec3(0.99, 0.98, 0.98), vec3(1.0, 0.93, 0.82), pow(sunAmt, 4.0));
        col = mix(col, cloudCol, cloudMask * 0.38);
      }

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export const PortalVortexShader = {
  uniforms: {
    uTime: { value: 0 },
    uOpen: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uOpen;
    varying vec2 vUv;
    ${GLSL_NOISE_LIB}

    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      float a = atan(p.y, p.x);

      vec2 swirlUv = vec2(cos(a + r * 2.4 - uTime * 0.65), sin(a + r * 2.4 - uTime * 0.65)) * (r * 2.4);
      float mist = fbm2(swirlUv + vec2(uTime * 0.25));
      float ripple = sin(r * 16.0 - uTime * 2.6 + mist * 3.0) * 0.5 + 0.5;

      vec3 pearl = vec3(1.0, 0.985, 0.96);
      vec3 skyTint = vec3(0.76, 0.88, 0.98);
      vec3 lavender = vec3(0.84, 0.78, 0.96);
      vec3 gold = vec3(0.96, 0.82, 0.52);

      vec3 col = mix(lavender, skyTint, mist);
      col = mix(col, gold, ripple * 0.42 + uOpen * 0.3);
      float centerGlow = 1.0 - smoothstep(0.0, 0.75, r);
      col = mix(col, pearl, centerGlow * (0.58 + uOpen * 0.42));

      float edgeFade = 1.0 - smoothstep(0.76, 1.0, r);
      float alpha = edgeFade * (0.76 + uOpen * 0.22);

      gl_FragColor = vec4(col, alpha);
    }
  `,
};

/**
 * Lightweight analytic ripple shader (no heavy nested FBM per pixel) for serene garden & lotus ponds.
 */
export const DreamWaterShader = {
  uniforms: {
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color('#327b88') },
    uShallowColor: { value: new THREE.Color('#78c1c2') },
    uHighlightColor: { value: new THREE.Color('#fff1c9') },
    uSunDir: { value: new THREE.Vector3(0.3, 0.45, -0.75).normalize() },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    varying vec3 vWorldPos;

    void main() {
      vec3 pos = position;
      pos.z += sin(pos.x * 0.45 + uTime * 0.8) * 0.012 + cos(pos.y * 0.55 - uTime * 0.65) * 0.01;
      vec4 worldPos = modelMatrix * vec4(pos, 1.0);
      vWorldPos = worldPos.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uDeepColor;
    uniform vec3 uShallowColor;
    uniform vec3 uHighlightColor;
    uniform vec3 uSunDir;
    varying vec3 vWorldPos;

    void main() {
      vec2 p = vWorldPos.xz;
      float t = uTime;
      float dx = cos(p.x * 2.1 + t * 1.1) * 0.045 + cos((p.x + p.y) * 1.6 - t * 0.9) * 0.032;
      float dz = sin(p.y * 2.4 - t * 1.0) * 0.045 + sin((p.x - p.y) * 1.7 + t * 0.8) * 0.032;
      vec3 normal = normalize(vec3(dx, 1.0, dz));
      vec3 viewDir = normalize(cameraPosition - vWorldPos);

      float ndotv = clamp(dot(viewDir, normal), 0.0, 1.0);
      float fresnel = pow(clamp(1.0 - ndotv, 0.0001, 1.0), 3.0);
      vec3 refl = reflect(-normalize(uSunDir), normal);
      float spec = pow(clamp(dot(viewDir, refl), 0.0001, 1.0), 72.0);

      vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(fresnel * 0.72 + 0.25, 0.0, 1.0));
      waterCol += uHighlightColor * spec * 0.95;

      gl_FragColor = vec4(waterCol, 0.92);
    }
  `,
};

export const GodRayShader = {
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#ffefc9') },
    uIntensity: { value: 0.16 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewDir;
    void main() {
      vUv = uv;
      vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
      vec3 rawN = normalMatrix * normal;
      vNormal = length(rawN) > 0.0001 ? normalize(rawN) : vec3(0.0, 0.0, 1.0);
      vViewDir = length(mvPos.xyz) > 0.0001 ? normalize(-mvPos.xyz) : vec3(0.0, 0.0, 1.0);
      gl_Position = projectionMatrix * mvPos;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uColor;
    uniform float uIntensity;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewDir;

    void main() {
      float verticalFade = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.15, 1.0, vUv.y));
      float rim = pow(clamp(abs(dot(vNormal, vViewDir)), 0.0001, 1.0), 1.9);
      float pulse = 0.92 + 0.08 * sin(uTime * 0.8 + vUv.x * 6.2831);
      float alpha = verticalFade * rim * uIntensity * pulse;
      gl_FragColor = vec4(uColor, alpha);
    }
  `,
};

export const CandleFlameShader = {
  uniforms: {
    uTime: { value: 0 },
    uSeed: { value: 0 },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uSeed;
    varying vec2 vUv;
    varying vec3 vNormalView;
    varying vec3 vViewPos;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float sway = sin(uTime * 4.2 + uSeed) * 0.022 + cos(uTime * 7.1 + uSeed * 1.7) * 0.008;
      float breath = 1.0 + sin(uTime * 6.0 + uSeed * 2.1) * 0.055;
      pos.x += sway * pow(uv.y, 1.35);
      pos.z += cos(uTime * 3.4 + uSeed * 1.3) * 0.012 * pow(uv.y, 1.35);
      pos.y *= breath;
      vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
      vec3 rawNormal = normalMatrix * normal;
      vNormalView = length(rawNormal) > 0.0001 ? normalize(rawNormal) : vec3(0.0, 0.0, 1.0);
      vViewPos = -mvPos.xyz;
      gl_Position = projectionMatrix * mvPos;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uSeed;
    varying vec2 vUv;
    varying vec3 vNormalView;
    varying vec3 vViewPos;
    void main() {
      // 360-degree view-facing incandescent candle teardrop (LatheGeometry supplies 3D contour)
      vec3 viewDir = length(vViewPos) > 0.0001 ? normalize(vViewPos) : vec3(0.0, 0.0, 1.0);
      vec3 nrm = length(vNormalView) > 0.0001 ? normalize(vNormalView) : vec3(0.0, 0.0, 1.0);
      float facing = clamp(abs(dot(nrm, viewDir)), 0.0, 1.0);
      float radialCore = pow(facing, 0.72);
      float vProfile = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.76, 1.0, vUv.y));
      float flicker = 0.94 + 0.06 * sin(uTime * 8.5 + uSeed * 3.0);

      vec3 baseBlue = vec3(0.32, 0.62, 1.0);
      vec3 amberBody = vec3(1.0, 0.64, 0.18);
      vec3 goldFlame = vec3(1.0, 0.86, 0.42);
      vec3 hotCore = vec3(1.0, 0.99, 0.92);

      vec3 col = mix(baseBlue, amberBody, smoothstep(0.05, 0.34, vUv.y));
      col = mix(col, goldFlame, smoothstep(0.24, 0.66, vUv.y));
      float innerWhite = smoothstep(0.16, 0.56, vUv.y) * (1.0 - smoothstep(0.62, 0.92, vUv.y)) * pow(facing, 1.8);
      col = mix(col, hotCore, clamp(innerWhite * 0.92, 0.0, 1.0));

      float alpha = vProfile * clamp(0.28 + radialCore * 0.72, 0.0, 1.0);
      gl_FragColor = vec4(col * (1.38 * flicker), clamp(alpha, 0.0, 0.98));
    }
  `,
};

export const DivineAuraShader = {
  uniforms: {
    uTime: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      vec2 p = vUv * 2.0 - 1.0;
      float r = length(p);
      float a = atan(p.y, p.x);

      float rays = 0.88 + 0.12 * sin(a * 14.0 + uTime * 0.35);
      float core = 1.0 - smoothstep(0.08, 0.98, r);
      vec3 innerGold = vec3(1.0, 0.91, 0.62);
      vec3 outerBlue = vec3(0.45, 0.72, 0.98);

      float goldMix = 1.0 - smoothstep(0.14, 0.78, r);
      vec3 col = mix(outerBlue, innerGold, goldMix);
      float alpha = pow(clamp(core, 0.0001, 1.0), 1.72) * rays * 0.66;
      gl_FragColor = vec4(col, alpha);
    }
  `,
};

/**
 * Lightweight sunlit Yamuna water & lotus pond shader using analytic ripple waves (high FPS, golden-hour sheen).
 */
export const VrindavanYamunaShader = {
  uniforms: {
    uTime: { value: 0 },
    uDeepColor: { value: new THREE.Color('#276d87') },
    uShallowColor: { value: new THREE.Color('#53aab0') },
    uSkyReflectColor: { value: new THREE.Color('#b8d7f6') },
    uGoldReflectColor: { value: new THREE.Color('#ffe094') },
    uSanctuaryPos: { value: new THREE.Vector3(0, 1.5, -46.8) },
    uMoonPos: { value: new THREE.Vector3(7.5, 9.0, -82.0) },
  },
  vertexShader: /* glsl */ `
    uniform float uTime;
    varying vec3 vWorldPos;
    varying float vWave;

    void main() {
      vec3 pos = position;
      float w1 = sin(pos.x * 0.48 + uTime * 0.72) * 0.011;
      float w2 = cos(pos.y * 0.62 - uTime * 0.62) * 0.009;
      pos.z += w1 + w2;
      vWave = w1 + w2;
      vec4 worldPos = modelMatrix * vec4(pos, 1.0);
      vWorldPos = worldPos.xyz;
      gl_Position = projectionMatrix * viewMatrix * worldPos;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform vec3 uDeepColor;
    uniform vec3 uShallowColor;
    uniform vec3 uSkyReflectColor;
    uniform vec3 uGoldReflectColor;
    uniform vec3 uSanctuaryPos;
    uniform vec3 uMoonPos;
    varying vec3 vWorldPos;
    varying float vWave;

    void main() {
      vec2 p = vWorldPos.xz;
      float t = uTime;
      float dx = cos(p.x * 2.2 + t * 1.15) * 0.048 + cos((p.x + p.y) * 1.8 - t * 0.95) * 0.036;
      float dz = sin(p.y * 2.6 - t * 1.05) * 0.048 + sin((p.x - p.y) * 1.9 + t * 0.85) * 0.034;

      vec3 normal = normalize(vec3(dx, 1.0, dz));
      vec3 viewDir = normalize(cameraPosition - vWorldPos);

      float ndotv = clamp(dot(viewDir, normal), 0.0, 1.0);
      float fresnel = pow(clamp(1.0 - ndotv, 0.0001, 1.0), 3.0);

      float shoreMix = clamp(0.28 + (1.0 - smoothstep(-66.0, -56.0, vWorldPos.z)) * 0.42, 0.18, 0.85);
      vec3 baseCol = mix(uDeepColor, uShallowColor, shoreMix);
      vec3 waterCol = mix(baseCol, uSkyReflectColor, clamp(fresnel * 0.68 + 0.14, 0.0, 0.8));

      vec3 sDir = normalize(uSanctuaryPos - vWorldPos);
      vec3 mDir = normalize(uMoonPos - vWorldPos);
      vec3 sRefl = reflect(-sDir, normal);
      vec3 mRefl = reflect(-mDir, normal);

      float sSpec = pow(clamp(dot(viewDir, sRefl), 0.0001, 1.0), 34.0);
      float mSpec = pow(clamp(dot(viewDir, mRefl), 0.0001, 1.0), 76.0);
      float sparkle = smoothstep(0.011, 0.019, abs(vWave)) * 0.1;

      waterCol += uGoldReflectColor * (sSpec * 0.36 + mSpec * 0.72 + sparkle);

      gl_FragColor = vec4(waterCol, 0.92);
    }
  `,
};
