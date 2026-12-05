window.SCENE = {
  out: '01-粉樱粒子圣诞树.html',
  title: 'Noel · 粉樱湖畔圣诞树',
  file: 'noel.js',
  eyebrow: 'DECEMBER · SILENT LAKE',
  headline: 'Merry Christmas',
  to: '某某某',
  stamp: 'NO. 01 / SAKURA NOEL',
  accent: '#ff8ec6',
  accentSoft: '#ffd1ea',
  titlePos: 'right',
  titleAt: 6.2,
  code: [
    '// For {TO}, on Christmas Eve',
    'const star = sky.pick();',
    '',
    'star.leave(home);',
    'await star.cross(lake);',
    '',
    'for (const turn of spiral) {',
    '  ribbon.follow(star);',
    '  pine.blush(turn);',
    '  pine.hang(lights);',
    '}',
    '',
    'star.rest(pine.top);',
    'write("Merry Christmas");',
    'await {TO};'
  ],
  poems: [
    "May love and luck find you together.\nWe can't know what the years ahead will bring;\nIf we are safe and well, that is enough.\nRest easy, and have a gentle winter.",
    "Of every pine\nby the quiet winter lake,\nthis one blushed for you.\n愿今年冬天，所有美好都如约而至。",
    "星光掠过湖面，粉雪落进松枝。\n愿你平安喜乐，\n岁岁常欢愉，万事皆胜意。"
  ],
  music: {
    beat: 0.46,
    timbre: [[1, 1], [2, 0.28], [3, 0.1], [4, 0.04]],
    seq: [
      ['G4', 1, 'C3'], ['C5', 1], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5],
      ['A4', 1, 'F3'], ['A4', 1], ['A4', 1],
      ['D5', 1, 'G3'], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5],
      ['B4', 1, 'E3'], ['G4', 1], ['G4', 1],
      ['E5', 1, 'A3'], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5],
      ['C5', 1, 'F3'], ['A4', 1], ['G4', 0.5], ['G4', 0.5],
      ['A4', 1, 'D3'], ['D5', 1, 'G3'], ['B4', 1], ['C5', 2, 'C3'], ['-', 1]
    ]
  },
  engine: {
    bloom: 1.12,
    exposure: 1.0,
    grain: 0.026,
    vignette: 0.74,
    fov: 35,
    camera: { yaw: 0.0, pitch: 0.11, dist: 1060, target: [48, 35, 0] },
    autoRotate: 0.11,
    minDist: 460,
    maxDist: 1750,
    minPitch: -0.18,
    maxPitch: 0.72,
    background: `
    vec3 background(vec2 uv, vec2 asp){
      // Deep velvet plum sky + subtle horizon mist band + mirror lake darkness
      float horizon = smoothstep(0.0, 0.26, abs(uv.y - 0.36));
      vec3 skyTop = vec3(0.015, 0.007, 0.024);
      vec3 skyMid = vec3(0.065, 0.022, 0.055);
      vec3 lake = vec3(0.012, 0.005, 0.018);
      vec3 base = uv.y > 0.36 ? mix(skyMid, skyTop, smoothstep(0.36, 0.92, uv.y)) : mix(skyMid*0.82, lake, smoothstep(0.36, 0.0, uv.y));
      // Soft atmospheric pink glow behind tree
      float d = length((uv - vec2(0.5, 0.48)) * asp * vec2(0.9, 1.0));
      base += vec3(0.14, 0.038, 0.095) * exp(-d * d * 3.8);
      // Faint nebula mist stripes in sky
      float mist = fbm(vec2(uv.x * 3.5 + uYaw * 0.2, uv.y * 7.5)) * smoothstep(0.28, 0.65, uv.y);
      base += vec3(0.055, 0.02, 0.05) * mist * 0.65;
      // Subtle twinkling background stars above horizon
      vec2 suv = uv * asp + vec2(uYaw * 0.12, 0.0);
      float st = (stars(suv, 46., time) + stars(suv + 0.37, 88., time) * 0.6) * smoothstep(0.34, 0.58, uv.y);
      base += vec3(1.0, 0.85, 0.94) * st * 0.85;
      return base * (0.85 + 0.15 * horizon);
    }`
  },
  setup(api) {
    const rand = api.rng(20261225);
    const H = 430;          // tree height
    const R0 = 172;         // base radius
    const BASE_Y = -145;    // lake surface plane

    // 1. Main Tree Foliage + Lake Mirror Reflection (36,000 GPU particles)
    const treeB = api.builder();
    const BRANCH_TIERS = 15;
    const MAIN_COUNT = 26000;
    const REFL_COUNT = 10000;

    function sampleTreePoint(uBias) {
      const h = Math.pow(rand(), uBias); // 0 bottom -> 1 top
      const tierPos = h * BRANCH_TIERS;
      const tierIdx = Math.floor(tierPos);
      const tierFrac = tierPos - tierIdx;
      const branchCount = Math.max(5, Math.round(13 - h * 7));
      const bIdx = Math.floor(rand() * branchCount);
      const bAngle = (bIdx / branchCount) * Math.PI * 2 + tierIdx * 1.18 + (rand() - 0.5) * 0.42;

      // Tapered silhouette with scalloped bough layers
      const env = Math.pow(1 - h * 0.96, 0.92);
      const boughOut = 0.72 + 0.36 * Math.pow(1 - tierFrac, 0.75);
      const maxR = R0 * env * boughOut;

      // Concentrate needles along outer boughs + delicate interior depth
      const radialT = Math.pow(rand(), 0.42);
      const r = maxR * radialT;
      // Natural branch droop toward tip
      const droop = -16 * env * Math.pow(radialT, 1.8);
      const spread = (rand() - 0.5) * 14 * (1 - h * 0.5);
      const x = Math.cos(bAngle) * r + (rand() - 0.5) * 7 * env;
      const z = Math.sin(bAngle) * r + (rand() - 0.5) * 7 * env;
      const y = BASE_Y + 8 + h * H + droop + spread * 0.45;
      return { x, y, z, h, radialT };
    }

    // Color palette: deep rose, sakura blush, pearl pink, champagne white, occasional ruby sparkle
    function treeColor(radialT, h) {
      const p = rand();
      if (p < 0.10) return [1.0, 0.96, 0.98];                   // diamond white glint
      if (p < 0.24) return [1.0, 0.84, 0.78];                   // champagne rose-gold
      if (p < 0.58) return [1.0, 0.62 + radialT * 0.22, 0.80];  // sakura pink
      if (p < 0.86) return [0.95, 0.36 + h * 0.18, 0.64];       // rich rose petal
      return [0.85, 0.18, 0.46];                                // deep velvet berry
    }

    for (let i = 0; i < MAIN_COUNT; i++) {
      const pt = sampleTreePoint(0.76);
      const [cr, cg, cb] = treeColor(pt.radialT, pt.h);
      const isSpark = rand() < 0.055;
      const sz = isSpark ? (6.4 + rand() * 4.8) : (1.9 + rand() * 3.1) * (1.12 - pt.h * 0.38);
      // aSeed: [h, phase, isReflection(0), isSpark(0/1)]
      treeB.add(pt.x, pt.y, pt.z, cr, cg, cb, sz, pt.h, rand() * 6.283, 0.0, isSpark ? 1.0 : 0.0);
    }

    // Reflected tree below lake surface (y mirrored across BASE_Y)
    for (let i = 0; i < REFL_COUNT; i++) {
      const pt = sampleTreePoint(0.68);
      const [cr, cg, cb] = treeColor(pt.radialT, pt.h);
      const ry = BASE_Y - (pt.y - BASE_Y) * 0.88 - 4;
      const sz = (3.2 + rand() * 4.2) * (1.1 - pt.h * 0.25);
      treeB.add(pt.x, ry, pt.z, cr * 0.72, cg * 0.62, cb * 0.76, sz, pt.h, rand() * 6.283, 1.0, 0.0);
    }
    const treeGeo = treeB.build();

    const treeProg = api.pointProgram(`
      void main(){
        float h = aSeed.x;
        float ph = aSeed.y;
        float isRefl = aSeed.z;
        float isSpark = aSeed.w;

        // Intro: awakens smoothly as spiral star rises from t=1.6s to t=6.0s
        float wakeAt = 1.65 + h * 3.85 + hash(ph) * 0.35;
        float appear = easeOut((uTime - wakeAt) / 1.15);
        if (appear <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }

        vec3 p = aPos;
        // Swirl into place while appearing
        float swirl = (1.0 - appear) * 2.2;
        p = rotY(p, swirl);
        p.y -= (1.0 - appear) * 28.0 * (1.0 - isRefl * 2.0);

        // Gentle breathing + lake water ripple distortion for reflection
        if (isRefl > 0.5) {
          float distFromSurface = max(0.0, ${BASE_Y.toFixed(1)} - p.y);
          p.x += sin(p.y * 0.085 + uTime * 2.4 + ph) * (2.5 + distFromSurface * 0.022);
          p.z += cos(p.y * 0.07 - uTime * 2.1 + ph) * (2.0 + distFromSurface * 0.018);
        } else {
          p.x += sin(uTime * 0.8 + ph) * 1.1;
          p.y += cos(uTime * 0.9 + ph * 1.3) * 0.8;
        }

        float tw = 0.50 + 0.50 * sin(uTime * (1.8 + isSpark * 2.4) + ph * 3.1);
        float topAtten = mix(1.0, 0.62, smoothstep(0.45, 1.0, h));
        float bright = (isSpark > 0.5 ? (0.95 + 1.15 * pow(tw, 3.0)) : (0.20 + 0.36 * tw)) * topAtten;
        if (isRefl > 0.5) {
          float depthFade = exp(-max(0.0, ${BASE_Y.toFixed(1)} - p.y) * 0.0044);
          bright *= 0.55 * depthFade;
        }

        vColor = aCol;
        vAlpha = appear * bright;
        vFlare = (isSpark > 0.5 && isRefl < 0.5) ? (0.45 + 0.55 * pow(tw, 2.0)) : 0.0;
        emit(p, aSize * (0.7 + 0.3 * appear));
      }
    `);

    // 2. Crisp Luminous Spiral Ribbon + Concentric Lake Rings (8,500 fine dense particles)
    const ribB = api.builder();
    const RIB_N = 3600;
    const TURNS = 5.4;
    for (let i = 0; i < RIB_N; i++) {
      const t = i / (RIB_N - 1);
      const ang = t * Math.PI * 2 * TURNS;
      const r = (R0 + 26) * Math.pow(1 - t * 0.95, 0.96) + 8;
      const y = BASE_Y + 6 + t * (H + 6);
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      // Primary crisp ribbon
      ribB.add(x, y, z, 1.0, 0.86, 0.94, 3.6 + (1 - t) * 1.6, t, 0.0, 0.0, 0.0);
      // Soft mirrored ribbon on lake
      if (i % 2 === 0 && t < 0.72) {
        ribB.add(x, BASE_Y - (y - BASE_Y) * 0.86 - 4, z, 0.85, 0.55, 0.72, 3.8, t, 1.0, 0.0, 0.0);
      }
    }
    // Concentric delicate water ripple rings on lake surface
    const ringRadii = [190, 245, 315, 395];
    for (let k = 0; k < ringRadii.length; k++) {
      const rad = ringRadii[k];
      const segs = 480 + k * 140;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const jitter = (rand() - 0.5) * 2.2;
        const x = Math.cos(a) * (rad + jitter);
        const z = Math.sin(a) * (rad + jitter);
        const isDotted = (k === 1 || k === 3) && (rand() < 0.35);
        const sz = isDotted ? (3.8 + rand() * 2.8) : (2.1 + rand() * 1.1);
        ribB.add(x, BASE_Y - 1, z, 1.0, 0.76, 0.88, sz, k / 4, 2.0, a, isDotted ? 1.0 : 0.0);
      }
    }
    const ribGeo = ribB.build();

    const ribProg = api.pointProgram(`
      void main(){
        float t = aSeed.x;
        float kind = aSeed.y; // 0=ribbon, 1=ribbon refl, 2=lake ring
        float ang = aSeed.z;
        float dotFlag = aSeed.w;

        if (kind < 1.5) {
          // Ribbon follows traveling star from t=1.6s to t=5.9s
          float head = sat((uTime - 1.6) / 4.3);
          float vis = smoothstep(t - 0.005, t + 0.015, head);
          if (vis <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
          vec3 p = aPos;
          // Gentle continuous rotation of ribbon shimmer
          float pulse = 0.65 + 0.35 * sin(t * 28.0 - uTime * 3.6);
          float headGlow = exp(-pow((head - t) * 18.0, 2.0)) * step(head, 0.999);
          if (kind > 0.5) {
            p.x += sin(p.y * 0.08 + uTime * 2.3) * 3.5;
            vAlpha = vis * 0.24 * pulse * (1.0 - t);
          } else {
            vAlpha = vis * (0.68 * pulse + headGlow * 1.5);
          }
          vColor = mix(aCol, vec3(1.0, 0.98, 1.0), headGlow * 0.8);
          vFlare = 0.0;
          emit(p, aSize * (1.0 + headGlow * 1.1));
        } else {
          // Lake concentric rings expand out starting t=1.1s
          float ringT = easeOut((uTime - (1.1 + t * 0.9)) / 1.8);
          if (ringT <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
          vec3 p = aPos;
          p.xz *= (0.45 + 0.55 * ringT);
          p = rotY(p, uTime * (0.045 - t * 0.018));
          float shimmer = 0.45 + 0.55 * sin(ang * 6.0 + uTime * 1.4 + t * 8.0);
          float fadeEdge = 1.0 - t * 0.45;
          vColor = aCol;
          vAlpha = ringT * fadeEdge * (dotFlag > 0.5 ? 0.72 * shimmer : 0.36 * shimmer);
          vFlare = 0.0;
          emit(p, aSize);
        }
      }
    `);

    // 3. Glossy 3D Ornament Baubles (110 shaded rose-ruby & champagne-pearl spheres + reflections)
    const ornB = api.builder();
    const ORN_N = 115;
    for (let i = 0; i < ORN_N; i++) {
      const h = 0.06 + Math.pow(rand(), 0.82) * 0.82;
      const ang = rand() * Math.PI * 2;
      const env = Math.pow(1 - h * 0.94, 0.92);
      const r = R0 * env * (0.86 + rand() * 0.2);
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      const y = BASE_Y + 12 + h * H;
      const pick = rand();
      let col;
      if (pick < 0.50) col = [0.88, 0.10, 0.36];      // jewel ruby-magenta
      else if (pick < 0.82) col = [0.98, 0.66, 0.58];  // rose champagne gold
      else col = [0.98, 0.84, 0.90];                   // satin pearl
      const sz = (8.8 + rand() * 5.5) * (1.05 - h * 0.35);
      ornB.add(x, y, z, col[0], col[1], col[2], sz, h, rand() * 6.283, 0.0, 0.0);
      if (h < 0.45) {
        ornB.add(x, BASE_Y - (y - BASE_Y) * 0.86 - 4, z, col[0] * 0.55, col[1] * 0.45, col[2] * 0.55, sz * 0.9, h, rand() * 6.283, 1.0, 0.0);
      }
    }
    const ornGeo = ornB.build();
    const ornProg = api.pointProgram(`
      void main(){
        float h = aSeed.x;
        float ph = aSeed.y;
        float isRefl = aSeed.z;
        float wake = easeOut((uTime - (2.4 + h * 3.4)) / 0.9);
        if (wake <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        vec3 p = aPos;
        if (isRefl > 0.5) p.x += sin(p.y * 0.08 + uTime * 2.2 + ph) * 3.0;
        vColor = aCol;
        vAlpha = wake * (isRefl > 0.5 ? 0.35 : 0.94);
        vFlare = 0.0;
        emit(p, aSize * (0.2 + 0.8 * wake));
      }
    `, api.SPHERE_FS);

    // 4. Hero Traveling Star + Tree Topper Crystal Star (single GPU point with huge crisp anamorphic cross flare)
    const starB = api.builder();
    starB.add(0, 0, 0, 1.0, 0.88, 0.96, 86.0, 0, 0, 0, 0);
    starB.add(0, 0, 0, 1.0, 0.72, 0.88, 42.0, 1, 0, 0, 0); // reflected star glint
    const starGeo = starB.build();
    const starProg = api.pointProgram(`
      void main(){
        float isRefl = aSeed.x;
        vec3 p;
        float scale = 1.0;
        if (uTime < 1.6) {
          // Stage 1: star glides down in an arc from upper sky to lake edge
          float u = easeInOut(uTime / 1.6);
          float ang = -1.6 + u * 1.6;
          float r = mix(360.0, ${(R0 + 34).toFixed(1)}, u);
          p = vec3(cos(ang) * r, mix(260.0, ${(BASE_Y + 6).toFixed(1)}, u), sin(ang) * r);
          scale = 0.85 + 0.25 * sin(uTime * 6.0);
        } else if (uTime < 5.9) {
          // Stage 2: spirals upward painting the ribbon
          float t = (uTime - 1.6) / 4.3;
          float ang = t * 6.2831853 * ${TURNS.toFixed(2)};
          float r = ${(R0 + 26).toFixed(1)} * pow(1.0 - t * 0.95, 0.96) + 8.0;
          p = vec3(cos(ang) * r, ${(BASE_Y + 6).toFixed(1)} + t * ${(H + 6).toFixed(1)}, sin(ang) * r);
          scale = 0.95 + 0.18 * sin(uTime * 8.0);
        } else {
          // Stage 3: settles gracefully atop the pine tree
          float settle = easeOut((uTime - 5.9) / 0.8);
          p = vec3(0.0, ${(BASE_Y + H + 24).toFixed(1)} + (1.0 - settle) * 14.0, 0.0);
          scale = 1.08 + 0.12 * sin(uTime * 2.6);
        }
        if (isRefl > 0.5) {
          p.y = ${BASE_Y.toFixed(1)} - (p.y - ${BASE_Y.toFixed(1)}) * 0.86 - 4.0;
          vAlpha = 0.26 * exp(-max(0.0, ${BASE_Y.toFixed(1)} - p.y) * 0.004);
        } else {
          vAlpha = 1.55;
        }
        vColor = aCol;
        vFlare = 1.8;
        emit(p, aSize * scale);
      }
    `);

    // 5. Soft Foreground & Background Snow Bokeh (360 particles)
    const snowB = api.builder();
    for (let i = 0; i < 360; i++) {
      const big = rand() < 0.16;
      snowB.add(
        (rand() - 0.5) * 1250,
        (rand() - 0.5) * 820 + 60,
        (rand() - 0.5) * 1100,
        1.0, 0.90 + rand() * 0.1, 0.96,
        big ? (14.0 + rand() * 18.0) : (3.2 + rand() * 5.2),
        rand() * 6.283, 14 + rand() * 24, big ? 1.0 : 0.0, rand()
      );
    }
    const snowGeo = snowB.build();
    const snowProg = api.pointProgram(`
      void main(){
        float ph = aSeed.x;
        float spd = aSeed.y;
        float big = aSeed.z;
        vec3 p = aPos;
        p.y = mod(p.y - uTime * spd + 410.0, 820.0) - 340.0;
        p.x += sin(uTime * 0.55 + ph) * 26.0;
        p.z += cos(uTime * 0.48 + ph * 1.4) * 22.0;
        float tw = 0.55 + 0.45 * sin(uTime * 1.6 + ph * 2.0);
        vColor = aCol;
        vAlpha = (big > 0.5 ? 0.16 : 0.42) * tw * smoothstep(-340.0, -240.0, p.y);
        vFlare = 0.0;
        emit(p, aSize);
      }
    `, api.BOKEH_FS);

    api.onFrame(() => {
      api.additive();
      treeGeo.draw(api.setCommon(treeProg.use()));
      ribGeo.draw(api.setCommon(ribProg.use()));
      api.premulBlend();
      ornGeo.draw(api.setCommon(ornProg.use()));
      api.additive();
      starGeo.draw(api.setCommon(starProg.use()));
      snowGeo.draw(api.setCommon(snowProg.use()));
    });
  }
};
