window.SCENE = {
  out: '02-璀璨星河与星球.html',
  title: 'Cosmos · 璀璨星河与星球',
  file: 'galaxy_horizon.py',
  eyebrow: 'DEEP SPACE · EVENT HORIZON',
  headline: 'Beyond the Stars',
  to: '追光的人',
  stamp: 'NO. 02 / COSMIC HORIZON',
  accent: '#63c6ff',
  accentSoft: '#b8e6ff',
  titlePos: 'right',
  titleAt: 3.4,
  code: [
    '# The end of coding is the entire cosmos',
    'const galaxy = new Pulsar({',
    '  orbit: "azure-horizon",',
    '  nebula: "violet-cyan",',
    '  stars: 42000',
    '});',
    '',
    'async function ignite(sky) {',
    '  await sky.bend(atmosphere);',
    '  galaxy.spin(0.618);',
    '  return "For {TO}";',
    '}',
    '',
    'ignite(universe);'
  ],
  poems: [
    "编程的尽头，是整片星空。\n代码不止是冰冷的字符，\n也能装下一整个璀璨银河。",
    "We are all made of stardust,\ndrifting above a quiet sapphire horizon,\nchasing the light we write ourselves.",
    "隔着屏幕，把这片旋转的星云送给你。\n愿你眼里有星辰，心中有山海。"
  ],
  music: {
    beat: 0.62,
    timbre: [[1, 1], [2, 0.22], [3, 0.08]],
    seq: [
      ['E4', 2, 'A2'], ['B4', 2], ['C5', 2, 'F2'], ['G4', 2],
      ['A4', 2, 'C3'], ['E5', 2], ['D5', 2, 'G2'], ['B4', 2],
      ['C5', 2, 'F2'], ['G5', 2], ['E5', 2, 'C3'], ['B4', 2, 'G2'],
      ['A4', 4, 'A2']
    ]
  },
  engine: {
    bloom: 1.05,
    exposure: 0.98,
    grain: 0.024,
    vignette: 0.70,
    fov: 40,
    camera: { yaw: 0.0, pitch: 0.06, dist: 940, target: [42, 30, 0] },
    autoRotate: 0.035,
    minDist: 480,
    maxDist: 1600,
    minPitch: -0.12,
    maxPitch: 0.55,
    background: `
    vec3 background(vec2 uv, vec2 asp){
      // Deep space abyss with crisp layered background starfield
      vec3 c = mix(vec3(0.004, 0.009, 0.024), vec3(0.010, 0.018, 0.048), smoothstep(0.0, 0.9, 1.0 - uv.y));
      vec2 suv = uv * asp + vec2(uYaw * 0.14, uPitch * 0.12);
      float st = stars(suv, 52., time) + stars(suv + 0.41, 104., time) * 0.72 + stars(suv + 0.19, 180., time) * 0.45;
      c += mix(vec3(0.75, 0.88, 1.0), vec3(0.95, 0.85, 1.0), hash12(floor(suv * 52.))) * st * 0.95;
      return c;
    }`
  },
  setup(api) {
    const rand = api.rng(424242);

    // 1. Full-screen HDR Shader Layer: Volumetric Cosmic Nebula + Photorealistic Luminous Earth Dome + Relativistic Pulsar Jets!
    // Rendered inside scene.fb so bright atmosphere limb, clouds, and nebula cores bloom naturally!
    const cosmosProg = api.quadProgram(`
      float fbmFast(vec2 p){
        float s = 0., a = 0.5;
        mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++){
          s += a * vnoise(p);
          p = m * p * 2.04 + vec2(1.3, 4.7);
          a *= 0.5;
        }
        return s;
      }

      void main(){
        float reveal = smoothstep(0.0, 2.2, uTime);
        vec2 p = vUv * 2.0 - 1.0;
        float ar = res.x / res.y;
        vec2 ap = vec2(p.x * ar, p.y);

        // Subtle camera parallax from uEye
        vec2 camShift = vec2(uEye.x, uEye.y) * 0.00018;
        vec2 nebUv = ap + camShift;

        // ---- A. Deep High-Contrast Violet-Sapphire Nebula Clouds across sky ----
        vec2 q1 = vec2(nebUv.x * 1.2 - uTime * 0.012, nebUv.y * 1.4 + 0.1);
        float w1 = fbmFast(q1 * 1.7);
        float w2 = fbmFast(q1 * 2.6 + vec2(w1 * 1.8, -w1 * 1.4));
        float bandDist = abs(nebUv.y - 0.18 - 0.20 * sin(nebUv.x * 1.2 + 0.4));
        float band = exp(-bandDist * bandDist * 5.8);
        float clouds = smoothstep(0.34, 0.88, w2) * band;

        vec3 nebCol = vec3(0.0);
        nebCol += vec3(0.04, 0.14, 0.52) * clouds * 0.62;
        nebCol += vec3(0.32, 0.12, 0.68) * smoothstep(0.46, 0.90, w1 * w2 * 1.55) * band * 0.68;
        nebCol += vec3(0.08, 0.42, 0.82) * smoothstep(0.60, 0.94, w2) * exp(-length(nebUv - vec2(-0.08, 0.24)) * 1.8) * 0.48;

        // Crisp violet-blue nebula knots along the galactic arch (Ref 2 signature)
        vec2 k0 = vec2(-0.92, 0.04), k1 = vec2(0.42, 0.42), k2 = vec2(0.28, -0.02), k3 = vec2(-0.62, 0.34);
        float kn = exp(-dot(nebUv - k0, nebUv - k0) * 22.0) * 0.55
                 + exp(-dot(nebUv - k1, nebUv - k1) * 26.0) * 0.62
                 + exp(-dot(nebUv - k2, nebUv - k2) * 24.0) * 0.48
                 + exp(-dot(nebUv - k3, nebUv - k3) * 30.0) * 0.52;
        nebCol += mix(vec3(0.45, 0.22, 0.92), vec3(0.95, 0.88, 1.0), clamp(kn, 0.0, 1.0)) * kn * 0.72;

        // ---- B. Focused Pulsar Core + Razor-Sharp Polar Jet ----
        vec2 corePos = vec2(-0.08, 0.28) - camShift * 0.8;
        vec2 dc = ap - corePos;
        float ct = cos(0.16), st = sin(0.16);
        vec2 rdc = vec2(ct * dc.x - st * dc.y, st * dc.x + ct * dc.y);
        float dCore = length(dc);
        float pulse = 0.93 + 0.07 * sin(uTime * 2.4);
        vec3 pulsar = vec3(0.0);
        pulsar += vec3(0.08, 0.34, 0.95) * exp(-dCore * 5.2) * 0.78 * pulse;
        pulsar += vec3(0.55, 0.86, 1.0) * exp(-dCore * 14.0) * 1.35 * pulse;
        pulsar += vec3(1.0, 1.0, 1.0) * exp(-dCore * 34.0) * 1.85 * pulse;
        // Tight relativistic polar jet + subtle horizontal flare
        float jet = exp(-abs(rdc.x) * 85.0) * exp(-abs(rdc.y) * 2.1);
        float hFlare = exp(-abs(rdc.y) * 70.0) * exp(-abs(rdc.x) * 3.8);
        pulsar += vec3(0.42, 0.82, 1.0) * (jet * 1.15 + hFlare * 0.72);

        // ---- C. Deep Sapphire Photorealistic Earth Dome in Lower Third ----
        float R = 2.02;
        vec2 pc = vec2(-0.06, -2.26);
        vec2 dp = ap - pc;
        float dist2 = dot(dp, dp);
        float rDist = sqrt(dist2);

        vec3 col = nebCol + pulsar;

        // Crisp electric-blue Rayleigh atmosphere limb
        float atmOut = exp(-max(0.0, rDist - R) * 16.0);
        float atmWide = exp(-max(0.0, rDist - R) * 5.2);
        float topMask = smoothstep(-0.3, 0.9, dp.y / max(0.001, rDist));
        col += vec3(0.08, 0.44, 0.98) * atmWide * 0.28 * topMask;
        col += vec3(0.45, 0.85, 1.0) * atmOut * 0.95 * topMask;

        if (rDist < R) {
          float z = sqrt(max(0.0, R * R - dist2));
          vec3 N = normalize(vec3(dp.x, dp.y, z));
          float lon = atan(N.x, N.z) - uTime * 0.028 - uEye.x * 0.00018;
          float lat = asin(clamp(N.y, -1.0, 1.0));
          vec2 sUv = vec2(lon * 2.5, lat * 4.0);

          float cont = fbmFast(sUv * 1.2 + vec2(2.4, -1.1));
          float swirl = fbmFast(sUv * 2.4 + vec2(uTime * 0.022, 0.0));
          float cloudMap = fbmFast(sUv * 3.1 + vec2(swirl * 2.0, -swirl * 1.4));
          float cloudMask = smoothstep(0.48, 0.84, cloudMap);
          float detailClouds = smoothstep(0.54, 0.88, fbmFast(sUv * 7.2 + vec2(swirl * 2.3, 0.7)));

          vec3 L = normalize(vec3(-0.05, 0.82, 0.56));
          vec3 V = vec3(0.0, 0.0, 1.0);
          float ndl = max(0.0, dot(N, L));
          float fres = pow(1.0 - max(0.0, N.z), 3.4);

          // Rich midnight-cobalt oceans with electric cyan shallows (high contrast!)
          vec3 ocean = mix(vec3(0.006, 0.028, 0.12), vec3(0.028, 0.20, 0.62), pow(ndl, 1.1));
          vec3 land = mix(vec3(0.025, 0.12, 0.34), vec3(0.18, 0.40, 0.78), smoothstep(0.50, 0.78, cont));
          // Rose-pearl southern polar shelf glow on lower-left (Ref 2 accent)
          float iceGlow = smoothstep(0.56, 0.78, cont) * smoothstep(-0.25, -0.78, dp.x);
          land = mix(land, vec3(0.76, 0.50, 0.78), iceGlow * 0.58);

          vec3 surf = mix(ocean, land, smoothstep(0.52, 0.64, cont));

          // Crisp specular ocean reflection
          vec3 H = normalize(L + V);
          float spec = pow(max(0.0, dot(N, H)), 56.0) * (1.0 - cloudMask * 0.85);
          surf += vec3(0.36, 0.80, 1.0) * spec * 1.05;

          // Sculpted bright swirling clouds with dramatic dark ocean contrast underneath
          vec3 cloudCol = mix(vec3(0.16, 0.44, 0.86), vec3(0.92, 0.96, 1.0), 0.25 + 0.75 * pow(ndl, 0.9));
          surf = mix(surf, cloudCol, clamp(cloudMask * 0.72 + detailClouds * 0.32, 0.0, 0.95));

          // Razor-bright horizon atmospheric rim
          float rimSharp = pow(1.0 - max(0.0, N.z), 6.2);
          surf += vec3(0.14, 0.56, 1.0) * fres * 0.78;
          surf += vec3(0.76, 0.95, 1.0) * rimSharp * 1.45;

          // Subtle pulsar glint on horizon crest
          float horizonFlare = exp(-dot(dp - vec2(0.0, R * 0.97), dp - vec2(0.0, R * 0.97)) * 28.0);
          surf += vec3(0.65, 0.90, 1.0) * horizonFlare * 0.72;

          col = surf + pulsar * 0.10;
        }

        // Intro diagonal light-slice flash (0 ~ 1.3s)
        if (uTime < 1.45) {
          float stime = clamp(uTime / 1.1, 0.0, 1.0);
          float diag = abs(ap.y - (ap.x * 0.28 + 0.05));
          float sweep = smoothstep(-1.8, -1.8 + stime * 3.8, ap.x) * (1.0 - smoothstep(-1.8 + stime * 3.8, -1.3 + stime * 3.8, ap.x));
          float fadeS = 1.0 - smoothstep(0.75, 1.45, uTime);
          col += vec3(0.55, 0.85, 1.0) * exp(-diag * 55.0) * fadeS * 1.8;
          col += vec3(1.0, 1.0, 1.0) * exp(-diag * 140.0) * sweep * fadeS * 3.0;
        }

        gl_FragColor = vec4(col * reveal, 1.0);
      }
    `);

    // 2. 3D Tilted Accretion Galaxy + Outer Sweeping Starlight Bridge (42,000 GPU particles!)
    const galB = api.builder();
    const DISK_N = 28000;
    const BRIDGE_N = 14000;

    // Dense tilted accretion disk & spiral arms hovering above planet
    for (let i = 0; i < DISK_N; i++) {
      const u = rand();
      let r, ang, y, cr, cg, cb, sz, spd;
      if (u < 0.14) {
        // Blazing core cluster
        r = Math.pow(rand(), 1.8) * 65;
        ang = rand() * Math.PI * 2;
        y = (rand() - 0.5) * 32 * (1 - r / 80);
        cr = 0.88; cg = 0.96; cb = 1.0;
        sz = 2.6 + rand() * 4.2;
        spd = 0.45;
      } else if (u < 0.62) {
        // Crisp bright concentric accretion rings (signature look from Ref 2!)
        const ringBand = rand() < 0.52 ? (105 + rand() * 32) : (165 + rand() * 58);
        r = ringBand + (rand() - 0.5) * 9;
        ang = rand() * Math.PI * 2;
        y = (rand() - 0.5) * 5.0;
        const cMix = rand();
        cr = 0.22 + cMix * 0.55; cg = 0.72 + cMix * 0.26; cb = 1.0;
        sz = 1.6 + rand() * 2.6;
        spd = 0.24 + 28 / (r + 30);
      } else {
        // Sweeping logarithmic 3-arm galactic spiral
        const arm = i % 3;
        const t = Math.pow(rand(), 0.72);
        r = 55 + t * 310;
        const twist = t * 4.8;
        const scatter = (rand() - 0.5) * (0.28 + t * 0.78);
        ang = (arm / 3) * Math.PI * 2 + twist + scatter;
        y = (rand() - 0.5) * (22 * (1 - t * 0.45));
        const isViolet = rand() < (0.25 + t * 0.45);
        cr = isViolet ? (0.62 + rand() * 0.28) : (0.28 + rand() * 0.35);
        cg = isViolet ? (0.40 + rand() * 0.25) : (0.68 + rand() * 0.28);
        cb = 1.0;
        sz = (rand() < 0.04) ? (6.5 + rand() * 4.5) : (1.7 + rand() * 2.6);
        spd = 0.12 + 24 / (r + 45);
      }
      // Store polar in aPos: (r, y, ang) for smooth Keplerian GPU rotation!
      galB.add(r, y, ang, cr, cg, cb, sz, spd, rand() * 6.283, 0.0, sz > 6.0 ? 1.0 : 0.0);
    }

    // Outer wide sweeping galactic bridge & stardust arch spanning full screen width
    for (let i = 0; i < BRIDGE_N; i++) {
      const t = (rand() - 0.5) * 2.0; // -1 to +1 across screen
      const archX = t * 760;
      const archY = 125 + Math.sin(t * 2.6 + 0.5) * 85 + (rand() - 0.5) * (55 + Math.abs(t) * 80);
      const archZ = -180 + Math.cos(t * 2.2) * 220 + (rand() - 0.5) * 180;
      const isViol = rand() < 0.48;
      const cr = isViol ? 0.78 : 0.52;
      const cg = isViol ? 0.52 : 0.84;
      const cb = 1.0;
      const isStar = rand() < 0.035;
      const sz = isStar ? (6.8 + rand() * 5.0) : (1.6 + rand() * 2.6);
      galB.add(archX, archY, archZ, cr, cg, cb, sz, 0.02, rand() * 6.283, 1.0, isStar ? 1.0 : 0.0);
    }
    const galGeo = galB.build();

    const galProg = api.pointProgram(`
      void main(){
        float spd = aSeed.x;
        float ph = aSeed.y;
        float isBridge = aSeed.z;
        float isStar = aSeed.w;
        float reveal = easeOut((uTime - 0.55) / 2.2);
        if (reveal <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }

        vec3 p;
        if (isBridge < 0.5) {
          float r = aPos.x * (0.28 + 0.72 * reveal);
          float y = aPos.y * reveal;
          float ang = aPos.z + uTime * spd;
          p = vec3(cos(ang) * r, y, sin(ang) * r);
          // Tilt accretion galaxy steeply so it reads like a majestic 3D floating ring above Earth!
          p = rotX(p, 0.22);
          p = rotZ(p, -0.15);
          p.x -= 28.0;
          p.y += 130.0;
        } else {
          p = aPos;
          p = rotY(p, uTime * 0.018);
          p.y += sin(uTime * 0.5 + ph) * 3.5;
        }

        float tw = 0.5 + 0.5 * sin(uTime * (2.0 + isStar * 2.5) + ph * 3.0);
        vColor = aCol;
        vAlpha = reveal * (isBridge > 0.5 ? 0.38 : 0.44) * (0.45 + 0.55 * tw) * (isStar > 0.5 ? 1.4 : 1.0);
        vFlare = isStar > 0.5 ? (0.7 + 0.5 * tw) : 0.0;
        emit(p, aSize);
      }
    `);

    // 3. Shooting Meteors (6 cycling luminous streaks made of trailing particles)
    const metB = api.builder();
    const MET_COUNT = 6, TRAIL_LEN = 46;
    for (let m = 0; m < MET_COUNT; m++) {
      const sx = (rand() - 0.3) * 900;
      const sy = 180 + rand() * 240;
      const sz = -260 + rand() * 340;
      const period = 5.5 + rand() * 5.0;
      const offset = rand() * period;
      for (let k = 0; k < TRAIL_LEN; k++) {
        const f = k / (TRAIL_LEN - 1); // 0=head, 1=tail
        metB.add(sx, sy, sz, 0.75 + (1 - f) * 0.25, 0.90 + (1 - f) * 0.1, 1.0, (1 - f) * 5.2 + 1.0, f, period, offset, m);
      }
    }
    const metGeo = metB.build();
    const metProg = api.pointProgram(`
      void main(){
        float f = aSeed.x;
        float period = aSeed.y;
        float offset = aSeed.z;
        float localT = mod(uTime + offset, period);
        float dur = 0.85;
        if (localT > dur || uTime < 1.8) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        float prog = localT / dur;
        vec3 dir = vec3(-520.0, -210.0, 60.0);
        vec3 p = aPos + dir * (prog - f * 0.16);
        float fade = sin(prog * 3.14159265) * pow(1.0 - f, 1.8);
        vColor = aCol;
        vAlpha = fade * 1.35;
        vFlare = f < 0.04 ? 1.2 : 0.0;
        emit(p, aSize);
      }
    `);

    api.onFrame(() => {
      // Draw procedural planet + volumetric nebula into HDR scene buffer first
      api.gl.disable(api.gl.BLEND);
      api.drawQuad(api.setQuad(cosmosProg.use()));
      // Layer 42,000+ GPU galaxy & meteor particles additively on top
      api.additive();
      galGeo.draw(api.setCommon(galProg.use()));
      metGeo.draw(api.setCommon(metProg.use()));
    });
  }
};
