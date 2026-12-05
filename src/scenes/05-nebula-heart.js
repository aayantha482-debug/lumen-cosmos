window.SCENE = {
  out: '05-星云爱心与星环.html',
  title: 'Nebula · 宇宙心跳与土星星环',
  file: 'heartbeat_cosmos.js',
  eyebrow: 'DEEP NEBULA · ORBITAL PULSE',
  headline: 'Starlight Heart',
  to: '宇宙里最偏爱的你',
  stamp: 'NO. 05 / NEBULA HEART',
  accent: '#e08cff',
  accentSoft: '#f2ccff',
  titlePos: 'right',
  titleAt: 4.0,
  code: [
    '// Orbiting around one heartbeat',
    'const heart = nebula.sculpt({',
    '  curve: "parametric-3d",',
    '  rings: "saturn-cassini",',
    '  bpm: 68',
    '});',
    '',
    'while (universe.expands) {',
    '  await heart.pulse();',
    '  saturn.orbit({TO});',
    '}'
  ],
  poems: [
    "万千星尘穿过亿万光年，\n最终都在心跳的频率里，\n汇聚成你的轮廓。",
    "Across the quiet rose-violet nebula,\nmy orbit always bends toward you—\nlike rings around a glowing star.",
    "浪漫不止玫瑰与冬雪，\n还有为你跳动的一整片星海。"
  ],
  music: {
    beat: 0.56,
    timbre: [[1, 1], [2, 0.3], [3, 0.1], [4, 0.04]],
    seq: [
      ['C5', 1, 'F3'], ['G4', 1], ['A4', 1, 'C3'], ['E4', 1],
      ['F4', 1, 'D3'], ['C5', 1], ['B4', 2, 'G3'],
      ['A4', 1, 'A3'], ['E5', 1], ['D5', 1, 'G3'], ['C5', 1],
      ['G4', 1, 'C3'], ['A4', 1], ['C5', 2, 'F3']
    ]
  },
  engine: {
    bloom: 1.18,
    exposure: 1.02,
    grain: 0.025,
    vignette: 0.70,
    fov: 38,
    camera: { yaw: 0.0, pitch: 0.12, dist: 980, target: [64, 8, 0] },
    autoRotate: 0.14,
    minDist: 440,
    maxDist: 1700,
    minPitch: -0.45,
    maxPitch: 0.72,
    background: `
    vec3 background(vec2 uv, vec2 asp){
      vec3 c = mix(vec3(0.012, 0.004, 0.024), vec3(0.004, 0.002, 0.010), smoothstep(0.0, 1.0, length((uv-0.5)*asp)));
      vec2 suv = uv * asp + vec2(uYaw * 0.14, uPitch * 0.10);
      float st = stars(suv, 52., time) + stars(suv + 0.37, 105., time) * 0.65 + stars(suv + 0.19, 175., time) * 0.4;
      c += mix(vec3(0.95, 0.82, 1.0), vec3(0.75, 0.90, 1.0), hash12(floor(suv * 52.))) * st * 0.9;
      return c;
    }`
  },
  setup(api) {
    const rand = api.rng(520520);

    // 1. Volumetric Rose-Violet & Starlight-Cyan Deep-Space Nebula Backdrop (HDR shader)
    const nebProg = api.quadProgram(`
      float fbm5(vec2 p){
        float s = 0., a = 0.5;
        mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++){ s += a * vnoise(p); p = m * p * 2.02 + vec2(1.9, 5.1); a *= 0.5; }
        return s;
      }
      void main(){
        vec2 p = (vUv * 2.0 - 1.0) * vec2(res.x / res.y, 1.0);
        vec2 q = p * 0.95 + vec2(uEye.x, uEye.y) * 0.00014;
        float w1 = fbm5(q * 1.4 + vec2(uTime * 0.012, -uTime * 0.008));
        float w2 = fbm5(q * 2.1 + vec2(w1 * 1.7, -w1 * 1.3));
        float radial = exp(-dot(p, p) * 0.85);
        // Heartbeat synced glow breathing
        float cyc = fract(uTime * 1.12);
        float beat = exp(-pow((cyc - 0.14) / 0.055, 2.0)) + 0.65 * exp(-pow((cyc - 0.30) / 0.065, 2.0));
        vec3 col = vec3(0.0);
        col += vec3(0.36, 0.06, 0.34) * smoothstep(0.28, 0.86, w2) * radial * 0.72;
        col += vec3(0.10, 0.24, 0.56) * smoothstep(0.35, 0.88, w1) * exp(-dot(p - vec2(0.35, -0.15), p - vec2(0.35, -0.15)) * 1.1) * 0.65;
        col += vec3(0.88, 0.24, 0.56) * exp(-dot(p, p) * 4.2) * (0.28 + 0.24 * beat);
        gl_FragColor = vec4(col * smoothstep(0.0, 2.0, uTime), 1.0);
      }
    `);

    // 2. Sculpted 3D Volumetric Heart via uniform-density rejection sampling on implicit 3D heart surface (ZERO center seam!)
    // Implicit heart: (x^2 + (9/4)z^2 + y^2 - 1)^3 - x^2*y^3 - (9/80)z^2*y^3 <= 0
    const heartB = api.builder();
    const HEART_N = 32000;
    let added = 0;
    while (added < HEART_N) {
      // Sample candidate in bounding box: x in [-1.3,1.3], y in [-1.15,1.35], z in [-0.75,0.75]
      const ux = (rand() * 2 - 1) * 1.28;
      const uy = -1.12 + rand() * 2.42;
      const uz = (rand() * 2 - 1) * 0.72;
      const a = ux * ux + 2.25 * uz * uz + uy * uy - 1.0;
      const f = a * a * a - ux * ux * uy * uy * uy - 0.1125 * uz * uz * uy * uy * uy;
      if (f > 0) continue;
      // Concentrate 72% near the luminous outer surface (f near 0) for crisp sculpted rim + ethereal volumetric glow inside
      const nearShell = f > -0.18;
      if (!nearShell && rand() > 0.24) continue;

      const shell = Math.min(1, Math.max(0, 1.0 + f * 1.6));
      const tx = ux * 158.0;
      const ty = uy * 158.0 + 18.0;
      const tz = uz * 158.0;

      const p = rand();
      let cr, cg, cb;
      if (p < 0.10) { cr = 1.0; cg = 0.94; cb = 0.98; }
      else if (p < 0.50) { cr = 1.0; cg = 0.24 + (1 - shell) * 0.32; cb = 0.62 + (1 - shell) * 0.20; }
      else if (p < 0.80) { cr = 0.90; cg = 0.14; cb = 0.48; }
      else { cr = 0.64; cg = 0.42; cb = 1.0; }

      const isSpark = rand() < 0.04;
      const sz = isSpark ? (6.4 + rand() * 4.2) : (1.7 + rand() * 2.7) * (0.7 + shell * 0.4);
      heartB.add(tx, ty, tz, cr, cg, cb, sz, rand() * 6.283, (rand() - 0.5) * 3.1415, rand(), isSpark ? 1.0 : 0.0);
      added++;
    }
    const heartGeo = heartB.build();

    const heartProg = api.pointProgram(`
      void main(){
        float a1 = aSeed.x, a2 = aSeed.y, delay = aSeed.z, isSpark = aSeed.w;
        float t = easeOut((uTime - delay * 0.9) / 2.2);
        if (t <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }

        // True physiological double-beat cardiac pulse (lub-dub)
        float cyc = fract(uTime * 1.12);
        float p1 = exp(-pow((cyc - 0.14) / 0.055, 2.0));
        float p2 = 0.62 * exp(-pow((cyc - 0.30) / 0.068, 2.0));
        float beat = p1 + p2;
        float bScale = 1.0 + 0.075 * beat;

        vec3 target = aPos * bScale;
        // Scattered cloud origin swirling into the heart
        float dist = 340.0 + delay * 260.0;
        vec3 origin = vec3(cos(a1) * cos(a2), sin(a2), sin(a1) * cos(a2)) * dist;
        vec3 p = mix(origin, target, t);
        p = rotY(p, (1.0 - t) * 2.4);

        float tw = 0.5 + 0.5 * sin(uTime * (2.0 + isSpark * 2.5) + a1 * 3.0);
        vColor = mix(aCol, vec3(1.0, 0.82, 0.96), beat * 0.25);
        vAlpha = t * (0.26 + 0.42 * tw + beat * 0.20) * (isSpark > 0.5 ? 1.45 : 1.0);
        vFlare = isSpark > 0.5 ? (0.55 + 0.55 * pow(tw, 2.0)) : 0.0;
        emit(p, aSize * (1.0 + beat * 0.18));
      }
    `);

    // 3. Tilted Triple-Band Saturn Rings with Cassini Division + Shepherd Moons (16,000 orbital particles)
    const ringB = api.builder();
    const RING_N = 16000;
    for (let i = 0; i < RING_N; i++) {
      const band = rand();
      let r, cr, cg, cb, spd;
      if (band < 0.36) {
        // Inner icy-cyan gossamer ring
        r = 225 + rand() * 52;
        cr = 0.52; cg = 0.86; cb = 1.0;
        spd = 0.26;
      } else if (band < 0.78) {
        // Main bright pearl-lavender ring (separated by clean Cassini gap!)
        r = 294 + rand() * 68;
        const m = rand();
        cr = 0.82 + m * 0.18; cg = 0.68 + m * 0.24; cb = 1.0;
        spd = 0.19;
      } else {
        // Outer rose-violet faint dust ring
        r = 382 + rand() * 48;
        cr = 0.95; cg = 0.52; cb = 0.88;
        spd = -0.13;
      }
      const ang = rand() * Math.PI * 2;
      const yOff = (rand() - 0.5) * 6.5;
      const isSpark = rand() < 0.025;
      const sz = isSpark ? (6.2 + rand() * 4.2) : (1.5 + rand() * 2.4);
      // Store polar in aPos (r, yOff, ang)
      ringB.add(r, yOff, ang, cr, cg, cb, sz, spd * (0.88 + rand() * 0.24), rand() * 6.283, 0.0, isSpark ? 1.0 : 0.0);
    }
    // 2 bright glowing shepherd stars orbiting the ring edges
    ringB.add(284, 0, 0.5, 0.88, 0.96, 1.0, 44.0, 0.22, 0.0, 1.0, 1.0);
    ringB.add(374, 0, 3.6, 1.0, 0.82, 0.98, 38.0, -0.15, 1.0, 1.0, 1.0);
    const ringGeo = ringB.build();

    const ringProg = api.pointProgram(`
      void main(){
        float spd = aSeed.x, ph = aSeed.y, isMoon = aSeed.z, isSpark = aSeed.w;
        float reveal = easeOut((uTime - 1.1) / 2.2);
        if (reveal <= 0.001) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; return; }

        float r = aPos.x * (0.55 + 0.45 * reveal);
        float ang = aPos.z + uTime * spd;
        vec3 p = vec3(cos(ang) * r, aPos.y, sin(ang) * r);
        // Sculptural Saturn inclination
        p = rotZ(p, 0.38);
        p = rotX(p, 0.20);
        p.y -= 6.0;

        float tw = 0.5 + 0.5 * sin(uTime * 2.4 + ph * 3.0);
        vColor = aCol;
        vAlpha = reveal * (isMoon > 0.5 ? 1.45 : (0.36 + 0.44 * tw) * (isSpark > 0.5 ? 1.5 : 1.0));
        vFlare = isMoon > 0.5 ? 1.6 : (isSpark > 0.5 ? 0.65 : 0.0);
        emit(p, aSize);
      }
    `);

    // 4. Drifting Cosmic Starlight Bokeh (260 particles)
    const dustB = api.builder();
    for (let i = 0; i < 260; i++) {
      const big = rand() < 0.16;
      const isCyan = rand() < 0.4;
      dustB.add((rand() - 0.5) * 1240, (rand() - 0.5) * 820, (rand() - 0.5) * 1050,
        isCyan ? 0.72 : 1.0, isCyan ? 0.90 : 0.76, 1.0,
        big ? (15.0 + rand() * 20.0) : (2.6 + rand() * 4.2),
        rand() * 6.283, 0.25 + rand() * 0.45, big ? 1.0 : 0.0, rand());
    }
    const dustGeo = dustB.build();
    const dustProg = api.pointProgram(`
      void main(){
        float ph = aSeed.x, spd = aSeed.y, big = aSeed.z;
        vec3 p = rotY(aPos, uTime * 0.025);
        p.y += sin(uTime * spd + ph) * 18.0;
        float tw = 0.5 + 0.5 * sin(uTime * 1.5 + ph * 2.0);
        vColor = aCol; vAlpha = (big > 0.5 ? 0.12 : 0.36) * tw; vFlare = 0.0;
        emit(p, aSize);
      }
    `, api.BOKEH_FS);

    api.onFrame(() => {
      api.gl.disable(api.gl.BLEND);
      api.drawQuad(api.setQuad(nebProg.use()));
      api.additive();
      heartGeo.draw(api.setCommon(heartProg.use()));
      ringGeo.draw(api.setCommon(ringProg.use()));
      dustGeo.draw(api.setCommon(dustProg.use()));
    });
  }
};
