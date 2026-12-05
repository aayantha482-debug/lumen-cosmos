window.SCENE = {
  out: '03-极光冰晶圣诞树.html',
  title: 'Aurora · 极光冰晶圣诞树',
  file: 'aurora_winter.js',
  eyebrow: '68°N · ARCTIC SOLSTICE',
  headline: 'Winter Aurora',
  to: '冰雪中的光',
  stamp: 'NO. 03 / ARCTIC CRYSTAL',
  accent: '#5effde',
  accentSoft: '#c2fff3',
  titlePos: 'right',
  titleAt: 5.2,
  code: [
    '// Beneath the 68°N arctic sky',
    'const aurora = sky.curtain({',
    '  emerald: "#42ffd2",',
    '  glacier: "#7ad6ff"',
    '});',
    '',
    'for (const flake of blizzard) {',
    '  crystal.fold(6, flake);',
    '  iceLake.mirror(crystal);',
    '}',
    '',
    'aurora.whisper("Merry Christmas");',
    'await {TO};'
  ],
  poems: [
    "北纬六十八度的极光落进松针，\n雪花在指尖凝成微光。\n愿这个冬天清澈、温柔、闪闪发亮。",
    "Beneath the emerald curtains of the north,\nevery crystal holds a silent wish\nfor warmth, wonder, and peaceful nights.",
    "把一场北境的极光和漫天初雪，\n折进这棵冰晶圣诞树里送给你。\nMerry Christmas ❄️"
  ],
  music: {
    beat: 0.54,
    timbre: [[1, 1], [2, 0.35], [3, 0.16], [5, 0.05]],
    seq: [
      ['E5', 1, 'A3'], ['B4', 1], ['C5', 1, 'F3'], ['G4', 1],
      ['A4', 1, 'D3'], ['E5', 1], ['D5', 2, 'G3'],
      ['C5', 1, 'C3'], ['G4', 1], ['A4', 1, 'F3'], ['E5', 1],
      ['D5', 1, 'G3'], ['B4', 1], ['A4', 2, 'A3']
    ]
  },
  engine: {
    bloom: 1.12,
    exposure: 1.0,
    grain: 0.025,
    vignette: 0.70,
    fov: 35,
    camera: { yaw: 0.0, pitch: 0.11, dist: 1060, target: [48, 35, 0] },
    autoRotate: 0.10,
    minDist: 460,
    maxDist: 1750,
    minPitch: -0.16,
    maxPitch: 0.72,
    background: `
    vec3 background(vec2 uv, vec2 asp){
      vec3 skyTop = vec3(0.006, 0.018, 0.036);
      vec3 skyMid = vec3(0.012, 0.045, 0.068);
      vec3 ice = vec3(0.005, 0.015, 0.028);
      vec3 base = uv.y > 0.36 ? mix(skyMid, skyTop, smoothstep(0.36, 0.92, uv.y)) : mix(skyMid*0.75, ice, smoothstep(0.36, 0.0, uv.y));
      vec2 suv = uv * asp + vec2(uYaw * 0.12, 0.0);
      float st = (stars(suv, 50., time) + stars(suv + 0.29, 95., time) * 0.6) * smoothstep(0.35, 0.62, uv.y);
      base += vec3(0.84, 0.97, 1.0) * st * 0.9;
      return base;
    }`
  },
  setup(api) {
    const rand = api.rng(680068);
    const H = 435, R0 = 172, BASE_Y = -145;

    // 1. Live Undulating Northern Lights Curtain Shader (rendered into HDR scene buffer for dreamy atmospheric bloom)
    const auroraProg = api.quadProgram(`
      void main(){
        vec2 uv = vUv;
        vec3 col = vec3(0.0);
        float reveal = smoothstep(0.0, 2.0, uTime);
        float px = uv.x + uEye.x * 0.00012;

        // Above horizon: layered silk curtains of emerald, cyan, and arctic violet
        if (uv.y > 0.34) {
          float yRel = (uv.y - 0.34) / 0.66;
          for (int i = 0; i < 3; i++) {
            float fi = float(i);
            float wave = 0.22 + fi * 0.16 + 0.08 * sin(px * (4.2 + fi * 1.3) + uTime * (0.28 - fi * 0.06) + fi * 2.1)
                       + 0.04 * cos(px * 9.5 - uTime * 0.42 + fi);
            float dy = yRel - wave;
            // Sharp luminous lower edge, tall wispy vertical streaks tapering upward
            float curtain = exp(-max(0.0, dy) * (4.8 - fi * 0.6)) * smoothstep(-0.07, 0.02, dy);
            float rays = 0.55 + 0.45 * vnoise(vec2(px * (18.0 + fi * 6.0) + uTime * 0.15, yRel * 2.5 - uTime * 0.08));
            float rays2 = 0.6 + 0.4 * sin(px * 44.0 + vnoise(vec2(px * 6.0, uTime * 0.12)) * 8.0);
            vec3 cLow = mix(vec3(0.08, 0.95, 0.72), vec3(0.22, 0.78, 1.0), fi * 0.42);
            vec3 cHigh = mix(vec3(0.18, 0.45, 0.96), vec3(0.55, 0.28, 0.96), smoothstep(0.05, 0.42, dy));
            vec3 bandCol = mix(cLow, cHigh, smoothstep(0.0, 0.34, dy));
            col += bandCol * curtain * rays * rays2 * (0.34 - fi * 0.06);
          }
          // Subtle horizon frost haze
          col *= smoothstep(0.34, 0.44, uv.y);
        } else {
          // Soft mirrored aurora glow shimmering on the frozen lake below
          float yRef = (0.34 - uv.y) / 0.34;
          float wave = 0.26 + 0.07 * sin(px * 4.5 + uTime * 0.25);
          float glow = exp(-abs(yRef - wave) * 4.2) * (0.7 + 0.3 * sin(uv.y * 140.0 + uTime * 2.4));
          col += vec3(0.07, 0.48, 0.52) * glow * 0.22 * (1.0 - yRef * 0.7);
        }

        // Soft ambient arctic glow behind tree center
        vec2 asp = vec2(res.x / res.y, 1.0);
        float d = length((uv - vec2(0.5, 0.48)) * asp * vec2(0.95, 1.0));
        col += vec3(0.03, 0.16, 0.22) * exp(-d * d * 4.0);

        gl_FragColor = vec4(col * reveal, 1.0);
      }
    `);

    // 2. Sculpted 6-Fold Crystalline Ice Tree + Frozen Lake Mirror Reflection (36,000 GPU particles)
    const treeB = api.builder();
    const TIERS = 16;

    function sampleCrystalTree(uBias) {
      const h = Math.pow(rand(), uBias);
      const tierPos = h * TIERS;
      const tierIdx = Math.floor(tierPos);
      const tierFrac = tierPos - tierIdx;
      // 6-fold snowflake crystalline ridges alternating per tier
      const armIdx = Math.floor(rand() * 6);
      const baseAng = (armIdx / 6) * Math.PI * 2 + (tierIdx % 2) * (Math.PI / 6);
      const subBranch = (rand() - 0.5) * 0.52;
      const ang = baseAng + subBranch;

      const env = Math.pow(1 - h * 0.96, 0.92);
      const facet = 0.78 + 0.34 * Math.pow(1 - tierFrac, 0.7);
      const ridgeBoost = 1.0 + 0.18 * Math.cos(subBranch * 6.0);
      const maxR = R0 * env * facet * ridgeBoost;
      const radialT = Math.pow(rand(), 0.42);
      const r = maxR * radialT;
      const droop = -14 * env * Math.pow(radialT, 1.75);
      const x = Math.cos(ang) * r + (rand() - 0.5) * 6 * env;
      const z = Math.sin(ang) * r + (rand() - 0.5) * 6 * env;
      const y = BASE_Y + 8 + h * H + droop + (rand() - 0.5) * 7 * (1 - h * 0.5);
      return { x, y, z, h, radialT };
    }

    function iceColor(radialT, h) {
      const p = rand();
      if (p < 0.14) return [0.96, 1.0, 1.0];                      // diamond ice flash
      if (p < 0.44) return [0.46, 0.88 + radialT * 0.12, 1.0];    // glacier cyan
      if (p < 0.74) return [0.24, 0.96, 0.82];                    // aurora mint emerald
      if (p < 0.90) return [0.22, 0.56 + h * 0.25, 1.0];          // deep arctic sapphire
      return [0.64, 0.58, 1.0];                                   // faint aurora lavender
    }

    for (let i = 0; i < 26000; i++) {
      const pt = sampleCrystalTree(0.76);
      const [cr, cg, cb] = iceColor(pt.radialT, pt.h);
      const isSpark = rand() < 0.06;
      const sz = isSpark ? (7.2 + rand() * 5.2) : (2.1 + rand() * 3.6) * (1.15 - pt.h * 0.32);
      treeB.add(pt.x, pt.y, pt.z, cr, cg, cb, sz, pt.h, rand() * 6.283, 0.0, isSpark ? 1.0 : 0.0);
    }
    for (let i = 0; i < 10000; i++) {
      const pt = sampleCrystalTree(0.68);
      const [cr, cg, cb] = iceColor(pt.radialT, pt.h);
      const ry = BASE_Y - (pt.y - BASE_Y) * 0.88 - 4;
      treeB.add(pt.x, ry, pt.z, cr * 0.65, cg * 0.78, cb * 0.85, 3.0 + rand() * 4.0, pt.h, rand() * 6.283, 1.0, 0.0);
    }
    const treeGeo = treeB.build();

    const treeProg = api.pointProgram(`
      void main(){
        float h = aSeed.x;
        float ph = aSeed.y;
        float isRefl = aSeed.z;
        float isSpark = aSeed.w;
        // Intro: crystallizes from snow spiraling down & locking into place (0.4s -> 4.8s)
        float wakeAt = 0.45 + (1.0 - h) * 2.8 + hash(ph) * 0.45;
        float appear = easeOut((uTime - wakeAt) / 1.35);
        if (appear <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }

        vec3 p = aPos;
        float swirl = (1.0 - appear) * 1.8;
        p = rotY(p, swirl);
        if (isRefl < 0.5) {
          p.y += (1.0 - appear) * 110.0;
          p.x += sin(uTime * 0.75 + ph) * 0.9;
        } else {
          float depth = max(0.0, ${BASE_Y.toFixed(1)} - p.y);
          p.x += sin(p.y * 0.09 + uTime * 1.8 + ph) * (1.8 + depth * 0.015);
        }

        float tw = 0.5 + 0.5 * sin(uTime * (2.0 + isSpark * 2.6) + ph * 3.0);
        float topAtten = mix(1.0, 0.58, smoothstep(0.4, 1.0, h));
        float bright = (isSpark > 0.5 ? (0.95 + 1.2 * pow(tw, 3.0)) : (0.20 + 0.36 * tw)) * topAtten;
        if (isRefl > 0.5) bright *= 0.52 * exp(-max(0.0, ${BASE_Y.toFixed(1)} - p.y) * 0.0044);
        vColor = aCol;
        vAlpha = appear * bright;
        vFlare = (isSpark > 0.5 && isRefl < 0.5) ? (0.6 + 0.6 * pow(tw, 2.0)) : 0.0;
        emit(p, aSize * (0.7 + 0.3 * appear));
      }
    `);

    // 3. Frost Spiral Ribbon + Hexagonal Ice-Mandala Lake Rings (7,500 particles)
    const ribB = api.builder();
    const RIB_N = 3400, TURNS = 4.8;
    for (let i = 0; i < RIB_N; i++) {
      const t = i / (RIB_N - 1);
      const ang = t * Math.PI * 2 * TURNS;
      const r = (R0 + 24) * Math.pow(1 - t * 0.95, 0.95) + 8;
      const y = BASE_Y + 6 + t * (H + 6);
      const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
      ribB.add(x, y, z, 0.78, 1.0, 0.98, 3.4 + (1 - t) * 1.5, t, 0.0, 0.0, 0.0);
      if (i % 2 === 0 && t < 0.7) {
        ribB.add(x, BASE_Y - (y - BASE_Y) * 0.86 - 4, z, 0.45, 0.82, 0.88, 3.6, t, 1.0, 0.0, 0.0);
      }
    }
    const hexRadii = [192, 252, 322, 400];
    for (let k = 0; k < hexRadii.length; k++) {
      const segs = 500 + k * 120;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const hexMod = 1.0 + (k % 2 === 0 ? 0.055 : -0.04) * Math.cos(a * 6.0);
        const rad = hexRadii[k] * hexMod + (rand() - 0.5) * 1.8;
        ribB.add(Math.cos(a) * rad, BASE_Y - 1, Math.sin(a) * rad, 0.58, 0.96, 1.0, 2.2 + (rand() < 0.25 ? 2.2 : 0.8), k / 4, 2.0, a, 0.0);
      }
    }
    const ribGeo = ribB.build();
    const ribProg = api.pointProgram(`
      void main(){
        float t = aSeed.x, kind = aSeed.y, ang = aSeed.z;
        if (kind < 1.5) {
          float head = sat((uTime - 1.2) / 3.8);
          float vis = smoothstep(t - 0.005, t + 0.015, head);
          if (vis <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
          float pulse = 0.65 + 0.35 * sin(t * 26.0 - uTime * 3.2);
          float headGlow = exp(-pow((head - t) * 18.0, 2.0)) * step(head, 0.999);
          vColor = mix(aCol, vec3(1.0), headGlow * 0.8);
          vAlpha = vis * (kind > 0.5 ? 0.22 * pulse * (1.0 - t) : (0.66 * pulse + headGlow * 1.5));
          vFlare = 0.0;
          emit(aPos, aSize * (1.0 + headGlow));
        } else {
          float rt = easeOut((uTime - (0.8 + t * 0.8)) / 1.8);
          if (rt <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
          vec3 p = aPos; p.xz *= (0.45 + 0.55 * rt);
          p = rotY(p, uTime * (0.04 - t * 0.015));
          float sh = 0.45 + 0.55 * sin(ang * 6.0 + uTime * 1.5 + t * 6.0);
          vColor = aCol; vAlpha = rt * (1.0 - t * 0.45) * 0.45 * sh; vFlare = 0.0;
          emit(p, aSize);
        }
      }
    `);

    // 4. Glossy Sapphire & Silver-Pearl Crystal Baubles (95 spheres)
    const ornB = api.builder();
    for (let i = 0; i < 95; i++) {
      const h = 0.07 + Math.pow(rand(), 0.82) * 0.81;
      const ang = rand() * Math.PI * 2;
      const env = Math.pow(1 - h * 0.94, 0.92);
      const r = R0 * env * (0.86 + rand() * 0.2);
      const x = Math.cos(ang) * r, z = Math.sin(ang) * r, y = BASE_Y + 12 + h * H;
      const pick = rand();
      const col = pick < 0.42 ? [0.22, 0.72, 1.0] : (pick < 0.76 ? [0.42, 0.96, 0.88] : [0.88, 0.95, 1.0]);
      const sz = (8.5 + rand() * 5.2) * (1.05 - h * 0.35);
      ornB.add(x, y, z, col[0], col[1], col[2], sz, h, rand() * 6.283, 0.0, 0.0);
      if (h < 0.45) ornB.add(x, BASE_Y - (y - BASE_Y) * 0.86 - 4, z, col[0] * 0.5, col[1] * 0.55, col[2] * 0.6, sz * 0.9, h, rand() * 6.283, 1.0, 0.0);
    }
    const ornGeo = ornB.build();
    const ornProg = api.pointProgram(`
      void main(){
        float h = aSeed.x, isRefl = aSeed.z;
        float wake = easeOut((uTime - (2.0 + h * 2.8)) / 0.9);
        if (wake <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        vColor = aCol; vAlpha = wake * (isRefl > 0.5 ? 0.34 : 0.92); vFlare = 0.0;
        emit(aPos, aSize * (0.2 + 0.8 * wake));
      }
    `, api.SPHERE_FS);

    // 5. Arctic Diamond Topper Star
    const starB = api.builder();
    starB.add(0, BASE_Y + H + 24, 0, 0.84, 1.0, 1.0, 88.0, 0, 0, 0, 0);
    starB.add(0, BASE_Y - (H + 24) * 0.86 - 4, 0, 0.55, 0.92, 0.98, 44.0, 1, 0, 0, 0);
    const starGeo = starB.build();
    const starProg = api.pointProgram(`
      void main(){
        float isRefl = aSeed.x;
        float wake = easeOut((uTime - 4.4) / 1.0);
        if (wake <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        float b = 1.05 + 0.14 * sin(uTime * 2.8);
        vColor = aCol;
        vAlpha = wake * (isRefl > 0.5 ? 0.25 : 1.55);
        vFlare = 1.85;
        emit(aPos, aSize * wake * b);
      }
    `);

    // 6. Arctic Snow Bokeh (420 particles)
    const snowB = api.builder();
    for (let i = 0; i < 420; i++) {
      const big = rand() < 0.15;
      snowB.add((rand() - 0.5) * 1280, (rand() - 0.5) * 840 + 60, (rand() - 0.5) * 1100,
        0.86, 0.97, 1.0, big ? (14.0 + rand() * 18.0) : (3.0 + rand() * 5.0),
        rand() * 6.283, 18 + rand() * 26, big ? 1.0 : 0.0, rand());
    }
    const snowGeo = snowB.build();
    const snowProg = api.pointProgram(`
      void main(){
        float ph = aSeed.x, spd = aSeed.y, big = aSeed.z;
        vec3 p = aPos;
        p.y = mod(p.y - uTime * spd + 420.0, 840.0) - 340.0;
        p.x += sin(uTime * 0.6 + ph) * 32.0;
        p.z += cos(uTime * 0.5 + ph * 1.3) * 24.0;
        float tw = 0.55 + 0.45 * sin(uTime * 1.8 + ph * 2.0);
        vColor = aCol; vAlpha = (big > 0.5 ? 0.15 : 0.44) * tw * smoothstep(-340.0, -240.0, p.y); vFlare = 0.0;
        emit(p, aSize);
      }
    `, api.BOKEH_FS);

    api.onFrame(() => {
      api.gl.disable(api.gl.BLEND);
      api.drawQuad(api.setQuad(auroraProg.use()));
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
