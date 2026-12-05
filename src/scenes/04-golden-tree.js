window.SCENE = {
  out: '04-流金星尘圣诞树.html',
  title: 'Atelier · 鎏金黑曜圣诞树',
  file: 'golden_eve.js',
  eyebrow: 'ATELIER · WINTER GALA',
  headline: 'Golden Eve',
  to: '岁岁长安的你',
  stamp: 'NO. 04 / CHAMPAGNE NOEL',
  accent: '#ffca6b',
  accentSoft: '#ffe8b8',
  titlePos: 'right',
  titleAt: 5.6,
  code: [
    '// Haute lumière · December 24',
    'const atelier = {',
    '  gold: "#ffd98a",',
    '  jewels: ["ruby", "emerald"],',
    '  embers: 380',
    '};',
    '',
    'for (const garland of twinSpiral) {',
    '  garland.pour(liquidGold);',
    '  tree.gild(garland);',
    '}',
    '',
    'toast("Golden Eve");',
    'await {TO};'
  ],
  poems: [
    "炉火微暖，星尘流金。\n愿你的每一个冬夜，\n都有灯火可亲，有星光相伴。",
    "May the champagne lights of December\nwarm your heart and gild every path\nthat leads into the brand new year.",
    "鎏金岁末，温柔相逢。\n愿所求皆如愿，所行皆坦途，\n圣诞快乐，万事顺遂。"
  ],
  music: {
    beat: 0.48,
    timbre: [[1, 1], [2, 0.25], [3, 0.09], [4, 0.03]],
    seq: [
      ['G4', 1, 'C3'], ['E5', 1], ['D5', 1], ['C5', 1],
      ['G4', 2, 'G2'], ['G4', 0.5], ['G4', 0.5],
      ['G4', 1, 'G2'], ['E5', 1], ['D5', 1], ['C5', 1],
      ['A4', 3, 'F2'], ['A4', 1],
      ['A4', 1, 'D3'], ['F5', 1], ['E5', 1], ['D5', 1],
      ['B4', 3, 'G2'], ['G5', 1],
      ['G5', 1, 'C3'], ['F5', 1], ['D5', 1], ['E5', 3, 'C3']
    ]
  },
  engine: {
    bloom: 1.15,
    exposure: 1.02,
    grain: 0.026,
    vignette: 0.74,
    fov: 35,
    camera: { yaw: 0.0, pitch: 0.11, dist: 1060, target: [48, 35, 0] },
    autoRotate: 0.10,
    minDist: 460,
    maxDist: 1750,
    minPitch: -0.18,
    maxPitch: 0.72,
    background: `
    vec3 background(vec2 uv, vec2 asp){
      // Deep obsidian-espresso backdrop with warm candlelight halo
      vec3 top = vec3(0.016, 0.010, 0.005);
      vec3 mid = vec3(0.055, 0.032, 0.012);
      vec3 floorC = vec3(0.012, 0.007, 0.003);
      vec3 base = uv.y > 0.36 ? mix(mid, top, smoothstep(0.36, 0.92, uv.y)) : mix(mid*0.75, floorC, smoothstep(0.36, 0.0, uv.y));
      float d = length((uv - vec2(0.5, 0.46)) * asp * vec2(0.92, 1.0));
      base += vec3(0.16, 0.088, 0.024) * exp(-d * d * 3.6);
      vec2 suv = uv * asp + vec2(uYaw * 0.1, 0.0);
      float st = stars(suv, 48., time) * smoothstep(0.36, 0.65, uv.y);
      base += vec3(1.0, 0.90, 0.72) * st * 0.7;
      return base;
    }`
  },
  setup(api) {
    const rand = api.rng(790790);
    const H = 435, R0 = 176, BASE_Y = -145;

    // 1. Haute Champagne-Gold Pine Tree + Obsidian Mirror Reflection (36,000 GPU particles)
    const treeB = api.builder();
    const TIERS = 15;
    function sampleGoldTree(uBias) {
      const h = Math.pow(rand(), uBias);
      const tierPos = h * TIERS;
      const tierIdx = Math.floor(tierPos);
      const tierFrac = tierPos - tierIdx;
      const branchCount = Math.max(5, Math.round(14 - h * 7));
      const bIdx = Math.floor(rand() * branchCount);
      const ang = (bIdx / branchCount) * Math.PI * 2 + tierIdx * 1.25 + (rand() - 0.5) * 0.4;
      const env = Math.pow(1 - h * 0.96, 0.92);
      const bough = 0.74 + 0.34 * Math.pow(1 - tierFrac, 0.72);
      const radialT = Math.pow(rand(), 0.42);
      const r = R0 * env * bough * radialT;
      const droop = -16 * env * Math.pow(radialT, 1.85);
      const x = Math.cos(ang) * r + (rand() - 0.5) * 7 * env;
      const z = Math.sin(ang) * r + (rand() - 0.5) * 7 * env;
      const y = BASE_Y + 8 + h * H + droop + (rand() - 0.5) * 7 * (1 - h * 0.5);
      return { x, y, z, h, radialT };
    }
    function goldColor(radialT) {
      const p = rand();
      if (p < 0.14) return [1.0, 0.98, 0.92];                   // ivory diamond highlight
      if (p < 0.56) return [1.0, 0.80 + radialT * 0.14, 0.42];  // champagne gold
      if (p < 0.86) return [0.96, 0.58, 0.18];                  // burnished amber gold
      return [0.78, 0.36, 0.08];                                // warm bronze depth
    }

    for (let i = 0; i < 26000; i++) {
      const pt = sampleGoldTree(0.76);
      const [cr, cg, cb] = goldColor(pt.radialT);
      const isSpark = rand() < 0.06;
      const sz = isSpark ? (7.2 + rand() * 5.4) : (2.2 + rand() * 3.7) * (1.15 - pt.h * 0.34);
      treeB.add(pt.x, pt.y, pt.z, cr, cg, cb, sz, pt.h, rand() * 6.283, 0.0, isSpark ? 1.0 : 0.0);
    }
    for (let i = 0; i < 10000; i++) {
      const pt = sampleGoldTree(0.68);
      const [cr, cg, cb] = goldColor(pt.radialT);
      const ry = BASE_Y - (pt.y - BASE_Y) * 0.88 - 4;
      treeB.add(pt.x, ry, pt.z, cr * 0.72, cg * 0.65, cb * 0.52, 3.0 + rand() * 4.0, pt.h, rand() * 6.283, 1.0, 0.0);
    }
    const treeGeo = treeB.build();

    const treeProg = api.pointProgram(`
      void main(){
        float h = aSeed.x, ph = aSeed.y, isRefl = aSeed.z, isSpark = aSeed.w;
        float wakeAt = 1.1 + h * 3.7 + hash(ph) * 0.35;
        float appear = easeOut((uTime - wakeAt) / 1.15);
        if (appear <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        vec3 p = aPos;
        p = rotY(p, (1.0 - appear) * 2.4);
        p.y -= (1.0 - appear) * 24.0 * (1.0 - isRefl * 2.0);
        if (isRefl > 0.5) {
          float d = max(0.0, ${BASE_Y.toFixed(1)} - p.y);
          p.x += sin(p.y * 0.08 + uTime * 2.0 + ph) * (1.8 + d * 0.016);
        } else {
          p.x += sin(uTime * 0.8 + ph) * 0.9;
        }
        float tw = 0.5 + 0.5 * sin(uTime * (1.9 + isSpark * 2.5) + ph * 3.0);
        float topAtten = mix(1.0, 0.58, smoothstep(0.45, 1.0, h));
        float br = (isSpark > 0.5 ? (0.98 + 1.15 * pow(tw, 3.0)) : (0.22 + 0.38 * tw)) * topAtten;
        if (isRefl > 0.5) br *= 0.52 * exp(-max(0.0, ${BASE_Y.toFixed(1)} - p.y) * 0.0044);
        vColor = aCol; vAlpha = appear * br;
        vFlare = (isSpark > 0.5 && isRefl < 0.5) ? (0.55 + 0.55 * pow(tw, 2.0)) : 0.0;
        emit(p, aSize * (0.7 + 0.3 * appear));
      }
    `);

    // 2. Twin Intertwined Liquid-Gold Garlands + Floor Starlight Rings (9,200 particles)
    const ribB = api.builder();
    const RIB_N = 2800, TURNS = 5.2;
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < RIB_N; i++) {
        const t = i / (RIB_N - 1);
        const ang = t * Math.PI * 2 * TURNS + arm * Math.PI;
        const r = (R0 + 22 + arm * 8) * Math.pow(1 - t * 0.95, 0.96) + 7;
        const y = BASE_Y + 6 + t * (H + 6);
        const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
        const c = arm === 0 ? [1.0, 0.92, 0.68] : [1.0, 0.72, 0.34];
        ribB.add(x, y, z, c[0], c[1], c[2], 3.5 + (1 - t) * 1.4, t, 0.0, arm, 0.0);
        if (i % 3 === 0 && t < 0.68) {
          ribB.add(x, BASE_Y - (y - BASE_Y) * 0.86 - 4, z, c[0] * 0.7, c[1] * 0.6, c[2] * 0.4, 3.5, t, 1.0, arm, 0.0);
        }
      }
    }
    const ringRadii = [194, 250, 324, 405];
    for (let k = 0; k < ringRadii.length; k++) {
      const segs = 460 + k * 130;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const rad = ringRadii[k] + (rand() - 0.5) * 2.0;
        ribB.add(Math.cos(a) * rad, BASE_Y - 1, Math.sin(a) * rad, 1.0, 0.84, 0.52, 2.2 + (rand() < 0.25 ? 2.4 : 0.8), k / 4, 2.0, a, 0.0);
      }
    }
    const ribGeo = ribB.build();
    const ribProg = api.pointProgram(`
      void main(){
        float t = aSeed.x, kind = aSeed.y, aux = aSeed.z;
        if (kind < 1.5) {
          float head = sat((uTime - 1.0) / 4.2);
          float vis = smoothstep(t - 0.005, t + 0.015, head);
          if (vis <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
          float pulse = 0.65 + 0.35 * sin(t * 28.0 - uTime * 3.8 + aux * 3.14);
          float headGlow = exp(-pow((head - t) * 18.0, 2.0)) * step(head, 0.999);
          vColor = mix(aCol, vec3(1.0, 0.98, 0.92), headGlow * 0.8);
          vAlpha = vis * (kind > 0.5 ? 0.22 * pulse * (1.0 - t) : (0.64 * pulse + headGlow * 1.5));
          vFlare = 0.0;
          emit(aPos, aSize * (1.0 + headGlow));
        } else {
          float rt = easeOut((uTime - (0.6 + t * 0.85)) / 1.8);
          if (rt <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
          vec3 p = aPos; p.xz *= (0.42 + 0.58 * rt);
          p = rotY(p, uTime * (0.045 - t * 0.016));
          float sh = 0.45 + 0.55 * sin(aux * 8.0 + uTime * 1.6 + t * 7.0);
          vColor = aCol; vAlpha = rt * (1.0 - t * 0.45) * 0.46 * sh; vFlare = 0.0;
          emit(p, aSize);
        }
      }
    `);

    // 3. Haute Jewellery Glossy Ornaments: Ruby Crimson, Champagne Gold & Velvet Emerald (130 spheres)
    const ornB = api.builder();
    for (let i = 0; i < 130; i++) {
      const h = 0.06 + Math.pow(rand(), 0.82) * 0.82;
      const ang = rand() * Math.PI * 2;
      const env = Math.pow(1 - h * 0.94, 0.92);
      const r = R0 * env * (0.86 + rand() * 0.2);
      const x = Math.cos(ang) * r, z = Math.sin(ang) * r, y = BASE_Y + 12 + h * H;
      const pick = rand();
      let col;
      if (pick < 0.42) col = [0.82, 0.06, 0.12];      // deep Cartier ruby
      else if (pick < 0.78) col = [0.98, 0.72, 0.24];  // polished 18k gold
      else col = [0.05, 0.50, 0.26];                  // emerald velvet
      const sz = (9.0 + rand() * 5.8) * (1.05 - h * 0.35);
      ornB.add(x, y, z, col[0], col[1], col[2], sz, h, rand() * 6.283, 0.0, 0.0);
      if (h < 0.45) ornB.add(x, BASE_Y - (y - BASE_Y) * 0.86 - 4, z, col[0] * 0.55, col[1] * 0.5, col[2] * 0.45, sz * 0.9, h, rand() * 6.283, 1.0, 0.0);
    }
    const ornGeo = ornB.build();
    const ornProg = api.pointProgram(`
      void main(){
        float h = aSeed.x, isRefl = aSeed.z;
        float wake = easeOut((uTime - (2.0 + h * 3.2)) / 0.9);
        if (wake <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        vColor = aCol; vAlpha = wake * (isRefl > 0.5 ? 0.34 : 0.96); vFlare = 0.0;
        emit(aPos, aSize * (0.2 + 0.8 * wake));
      }
    `, api.SPHERE_FS);

    // 4. Radiant Sunburst Topper Star
    const starB = api.builder();
    starB.add(0, BASE_Y + H + 26, 0, 1.0, 0.92, 0.72, 92.0, 0, 0, 0, 0);
    starB.add(0, BASE_Y - (H + 26) * 0.86 - 4, 0, 0.95, 0.76, 0.45, 44.0, 1, 0, 0, 0);
    const starGeo = starB.build();
    const starProg = api.pointProgram(`
      void main(){
        float isRefl = aSeed.x;
        float wake = easeOut((uTime - 4.8) / 1.0);
        if (wake <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }
        float b = 1.06 + 0.12 * sin(uTime * 2.5);
        vColor = aCol; vAlpha = wake * (isRefl > 0.5 ? 0.24 : 1.6); vFlare = 1.9;
        emit(aPos, aSize * wake * b);
      }
    `);

    // 5. Rising Golden Stardust Embers + Warm Out-of-Focus Bokeh Orbs (380 particles)
    const embB = api.builder();
    for (let i = 0; i < 380; i++) {
      const big = rand() < 0.20;
      embB.add((rand() - 0.5) * 1240, (rand() - 0.5) * 820 + 40, (rand() - 0.5) * 1080,
        1.0, big ? 0.78 : 0.86, big ? 0.38 : 0.54,
        big ? (18.0 + rand() * 26.0) : (2.8 + rand() * 4.8),
        rand() * 6.283, 12 + rand() * 22, big ? 1.0 : 0.0, rand());
    }
    const embGeo = embB.build();
    const embProg = api.pointProgram(`
      void main(){
        float ph = aSeed.x, spd = aSeed.y, big = aSeed.z;
        vec3 p = aPos;
        p.y = mod(p.y + uTime * spd + 340.0, 820.0) - 340.0;
        p.x += sin(uTime * 0.65 + ph) * 28.0;
        p.z += cos(uTime * 0.52 + ph * 1.4) * 22.0;
        float tw = 0.5 + 0.5 * sin(uTime * 1.8 + ph * 2.2);
        vColor = aCol; vAlpha = (big > 0.5 ? 0.14 : 0.48) * tw * smoothstep(480.0, 320.0, p.y); vFlare = 0.0;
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
      embGeo.draw(api.setCommon(embProg.use()));
    });
  }
};
