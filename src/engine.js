/* Lumen — tiny WebGL particle engine with HDR bloom, ACES tone-mapping, vignette & grain.
   No dependencies. Shared by every scene; inlined into each HTML by build.js */
(function (global) {
  'use strict';

  const M4 = {
    perspective(fovy, aspect, near, far) {
      const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
      return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
    },
    lookAt(eye, at, up) {
      let zx = eye[0] - at[0], zy = eye[1] - at[1], zz = eye[2] - at[2];
      let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
      let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
      l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return new Float32Array([
        xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
        -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
        -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
        -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1
      ]);
    }
  };

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  const NOISE_GLSL = `
  float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
  float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.-2.*f);
    return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
  float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); vec3 u = f*f*(3.-2.*f);
    float a = mix(mix(hash13(i), hash13(i+vec3(1,0,0)), u.x), mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), u.x), u.y);
    float b = mix(mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), u.x), mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), u.x), u.y);
    return mix(a, b, u.z); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++){ s += a*vnoise(p); p = p*2.03 + vec2(1.7, 9.2); a *= .5; } return s; }
  float fbm3(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 6; i++){ s += a*vnoise3(p); p = p*2.02 + vec3(1.7, 9.2, 3.1); a *= .5; } return s; }
  // tiny starfield: returns brightness of point stars on a grid
  float stars(vec2 uv, float density, float t){
    vec2 g = floor(uv*density), f = fract(uv*density) - .5;
    float h = hash12(g); if (h < .965) return 0.;
    vec2 o = vec2(hash12(g+3.1), hash12(g+7.7)) - .5;
    float d = length(f - o*.7);
    float tw = .6 + .4*sin(t*(1.+h*4.) + h*60.);
    return smoothstep(.06, 0., d) * (h - .965) / .035 * tw;
  }`;

  const QUAD_VS = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`;

  const DOWN_FS = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 texel;
  void main(){
    vec4 c = texture2D(t, vUv + texel*vec2(-1.,-1.)) + texture2D(t, vUv + texel*vec2(1.,-1.))
           + texture2D(t, vUv + texel*vec2(-1.,1.))  + texture2D(t, vUv + texel*vec2(1.,1.));
    gl_FragColor = c*0.25;
  }`;

  const BLUR_FS = `precision highp float; varying vec2 vUv; uniform sampler2D t; uniform vec2 dir;
  void main(){
    vec4 c = texture2D(t, vUv) * 0.2270270;
    c += texture2D(t, vUv + dir*1.3846153) * 0.3162162;
    c += texture2D(t, vUv - dir*1.3846153) * 0.3162162;
    c += texture2D(t, vUv + dir*3.2307692) * 0.0702702;
    c += texture2D(t, vUv - dir*3.2307692) * 0.0702702;
    gl_FragColor = c;
  }`;

  function compositeFS(bgGLSL) {
    return `precision highp float; varying vec2 vUv;
  uniform sampler2D tScene, tB0, tB1, tB2, tB3, tB4;
  uniform vec2 res; uniform float time, bloom, exposure, grain, vignette, fade, uYaw, uPitch;
  ${NOISE_GLSL}
  ${bgGLSL || 'vec3 background(vec2 uv, vec2 asp){ return vec3(0.); }'}
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0., 1.); }
  void main(){
    vec2 asp = vec2(res.x/res.y, 1.);
    vec3 bg = background(vUv, asp);
    vec3 s = texture2D(tScene, vUv).rgb;
    vec3 b = (texture2D(tB0, vUv).rgb*0.5 + texture2D(tB1, vUv).rgb*0.6 + texture2D(tB2, vUv).rgb*0.75
           + texture2D(tB3, vUv).rgb*0.9 + texture2D(tB4, vUv).rgb*1.1) / 3.85;
    vec3 col = bg + (s + b*bloom) * exposure;
    col = aces(col);
    float v = length((vUv-0.5)*asp*vec2(0.8,1.0));
    col *= mix(1.0, smoothstep(1.15, 0.2, v), vignette);
    col += (hash12(vUv*res + fract(time*7.13)*313.7) - 0.5) * grain;
    gl_FragColor = vec4(col*fade, 1.);
  }`;
  }

  // particle fragment: crisp core + soft halo, optional 4-point flare
  const POINT_FS = `precision highp float;
  varying vec3 vColor; varying float vAlpha; varying float vFlare;
  void main(){
    vec2 p = gl_PointCoord*2.0 - 1.0;
    float d2 = dot(p,p);
    if (d2 > 1.0 || vAlpha <= 0.001) discard;
    float core = exp(-d2*16.0);
    float halo = exp(-d2*4.0)*0.18;
    if (vFlare > 0.0) {
      float fx = exp(-abs(p.y)*40.0) * pow(max(0.,1.0-abs(p.x)), 2.5);
      float fy = exp(-abs(p.x)*40.0) * pow(max(0.,1.0-abs(p.y)), 2.5);
      core = exp(-d2*70.0)*1.4 + (fx + fy)*vFlare*0.9;
      halo = exp(-d2*10.0)*0.25;
    }
    gl_FragColor = vec4(vColor * (core + halo) * vAlpha, 1.0);
  }`;

  // out-of-focus bokeh disc
  const BOKEH_FS = `precision highp float;
  varying vec3 vColor; varying float vAlpha; varying float vFlare;
  void main(){
    vec2 p = gl_PointCoord*2.0 - 1.0;
    float d = length(p);
    if (d > 1.0 || vAlpha <= 0.001) discard;
    float disc = smoothstep(1.0, 0.82, d);
    float rim = smoothstep(0.7, 0.95, d) * disc * 0.6;
    gl_FragColor = vec4(vColor * (disc*0.55 + rim) * vAlpha, 1.0);
  }`;

  // glossy sphere ornament (premultiplied alpha → use api.premulBlend())
  const SPHERE_FS = `precision highp float;
  varying vec3 vColor; varying float vAlpha; varying float vFlare;
  void main(){
    vec2 p = gl_PointCoord*2.0 - 1.0; p.y = -p.y;
    float d2 = dot(p,p);
    if (d2 > 1.0 || vAlpha <= 0.001) discard;
    vec3 n = vec3(p, sqrt(1.0 - d2));
    vec3 L = normalize(vec3(-0.45, 0.6, 0.65));
    float diff = max(dot(n, L), 0.0);
    float spec = pow(max(dot(reflect(-L, n), vec3(0,0,1)), 0.0), 38.0);
    float fres = pow(1.0 - n.z, 2.5);
    vec3 c = vColor * (0.18 + 0.9*diff) + vec3(1.0,0.95,0.97)*spec*1.6 + vColor*fres*0.9;
    float edge = smoothstep(1.0, 0.9, d2);
    gl_FragColor = vec4(c * edge * vAlpha, edge * vAlpha);
  }`;

  const GLSL_COMMON = `
  uniform mat4 uProj, uView; uniform float uTime, uPR, uFocal; uniform vec3 uEye;
  float sat(float x){ return clamp(x,0.,1.); }
  float easeOut(float t){ t = sat(t); return 1.0 - pow(1.0 - t, 3.0); }
  float easeInOut(float t){ t = sat(t); return t*t*(3.0-2.0*t); }
  float hash(float n){ return fract(sin(n)*43758.5453123); }
  vec3 rotY(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
  vec3 rotX(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(p.x, c*p.y - s*p.z, s*p.y + c*p.z); }
  vec3 rotZ(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z); }
  float camDist(vec3 world){ return -(uView * vec4(world,1.0)).z; }
  void emit(vec3 world, float size){
    vec4 mv = uView * vec4(world, 1.0);
    gl_Position = uProj * mv;
    gl_PointSize = clamp(size * uFocal * uPR / max(0.001, -mv.z), 0.0, 120.0 * uPR);
  }`;

  const QUAD_COMMON = `precision highp float; varying vec2 vUv;
  uniform vec2 res; uniform float uTime; uniform vec3 uEye, uRight, uUp, uFwd; uniform float uTanHalf;
  ${NOISE_GLSL}
  vec3 viewRay(){ vec2 p = (vUv*2.-1.); p.x *= res.x/res.y; return normalize(uFwd + (p.x*uRight + p.y*uUp)*uTanHalf); }
  `;

  function Engine(canvas, opt) {
    opt = Object.assign({
      bloom: 1.0, exposure: 1.0, grain: 0.03, vignette: 0.75, background: null,
      fov: 36, near: 2, far: 20000,
      camera: { yaw: 0, pitch: 0.1, dist: 900, target: [0, 0, 0] },
      autoRotate: 0.06, minDist: 300, maxDist: 3000, minPitch: -0.3, maxPitch: 1.0
    }, opt || {});

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, premultipliedAlpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    if (!gl) { document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;inset:0;display:grid;place-items:center;color:#aaa;font:14px sans-serif;z-index:9">当前浏览器不支持 WebGL，请使用最新版 Chrome / Edge / Safari 打开</div>'); return null; }

    const extHF = gl.getExtension('OES_texture_half_float');
    gl.getExtension('OES_texture_half_float_linear');
    gl.getExtension('EXT_color_buffer_half_float');
    let texType = gl.UNSIGNED_BYTE;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(s);
        console.error(log + '\n' + src.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n'));
        throw new Error(log);
      }
      return s;
    }
    function program(vs, fs) {
      const p = gl.createProgram();
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const uc = {};
      const prog = {
        p,
        use() { gl.useProgram(p); return prog; },
        loc(n) { if (!(n in uc)) uc[n] = gl.getUniformLocation(p, n); return uc[n]; },
        f(n, v) { const l = prog.loc(n); if (l) gl.uniform1f(l, v); return prog; },
        i(n, v) { const l = prog.loc(n); if (l) gl.uniform1i(l, v); return prog; },
        v2(n, a, b) { const l = prog.loc(n); if (l) gl.uniform2f(l, a, b); return prog; },
        v3(n, v) { const l = prog.loc(n); if (l) gl.uniform3f(l, v[0], v[1], v[2]); return prog; },
        m4(n, m) { const l = prog.loc(n); if (l) gl.uniformMatrix4fv(l, false, m); return prog; }
      };
      return prog;
    }

    function makeTarget(w, h, type) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, type, null);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { tex, fb, w, h, ok };
    }
    if (extHF) { const t = makeTarget(4, 4, extHF.HALF_FLOAT_OES); if (t.ok) texType = extHF.HALF_FLOAT_OES; }

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const pDown = program(QUAD_VS, DOWN_FS);
    const pBlur = program(QUAD_VS, BLUR_FS);
    const pComp = program(QUAD_VS, compositeFS(opt.background));

    function drawQuad(prog) {
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const loc = gl.getAttribLocation(prog.p, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(loc);
    }

    function points(attrs) {
      const bufs = {};
      let count = 0;
      for (const k in attrs) {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, attrs[k].data, gl.STATIC_DRAW);
        bufs[k] = { b, size: attrs[k].size };
        count = attrs[k].data.length / attrs[k].size;
      }
      return {
        count,
        draw(prog, n) {
          const locs = [];
          for (const k in bufs) {
            const loc = gl.getAttribLocation(prog.p, k);
            if (loc < 0) continue;
            gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k].b);
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, bufs[k].size, gl.FLOAT, false, 0, 0);
            locs.push(loc);
          }
          gl.drawArrays(gl.POINTS, 0, n == null ? count : n);
          locs.forEach(l => gl.disableVertexAttribArray(l));
        }
      };
    }

    // Builder: collect particles into typed arrays
    function builder() {
      const P = [], S = [], C = [], Z = [];
      return {
        add(x, y, z, r, g, b, size, s0, s1, s2, s3) { P.push(x, y, z); C.push(r, g, b); Z.push(size); S.push(s0, s1, s2, s3); },
        get count() { return Z.length; },
        build() {
          return points({ aPos: { data: new Float32Array(P), size: 3 }, aCol: { data: new Float32Array(C), size: 3 }, aSize: { data: new Float32Array(Z), size: 1 }, aSeed: { data: new Float32Array(S), size: 4 } });
        }
      };
    }

    function pointProgram(vsBody, fs) {
      const vs = `precision highp float;\n${GLSL_COMMON}\nattribute vec3 aPos; attribute vec3 aCol; attribute float aSize; attribute vec4 aSeed;\nvarying vec3 vColor; varying float vAlpha; varying float vFlare;\n${vsBody}`;
      return program(vs, fs || POINT_FS);
    }
    function quadProgram(fsBody) { return program(QUAD_VS, QUAD_COMMON + fsBody); }

    let W = 0, H = 0, PR = 1, scene = null, mips = [], tmp = [];
    function resize() {
      PR = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(2, Math.floor(canvas.clientWidth * PR));
      H = Math.max(2, Math.floor(canvas.clientHeight * PR));
      canvas.width = W; canvas.height = H;
      scene = makeTarget(W, H, texType);
      mips = []; tmp = [];
      let w = W, h = H;
      for (let i = 0; i < 5; i++) {
        w = Math.max(2, w >> 1); h = Math.max(2, h >> 1);
        mips.push(makeTarget(w, h, texType));
        tmp.push(makeTarget(w, h, texType));
      }
    }
    window.addEventListener('resize', resize);
    resize();

    const cam = Object.assign({}, opt.camera);
    cam.target = cam.target.slice();
    const goal = { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist };
    let dragging = false, lx = 0, ly = 0, vel = 0, lastInteract = -1e9;
    canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      goal.yaw -= dx * 0.005; vel = -dx * 0.005;
      goal.pitch = Math.max(opt.minPitch, Math.min(opt.maxPitch, goal.pitch + dy * 0.004));
      lastInteract = performance.now();
    });
    const end = () => { dragging = false; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      goal.dist = Math.max(opt.minDist, Math.min(opt.maxDist, goal.dist * (1 + e.deltaY * 0.001)));
    }, { passive: false });

    const params = new URLSearchParams(location.search);
    let timeOffset = parseFloat(params.get('t') || '0') || 0;
    let t0 = performance.now(), last = t0;
    let drawFn = null;
    const api = {
      gl, opt, cam, goal, rng, M4, POINT_FS, BOKEH_FS, SPHERE_FS,
      program, pointProgram, quadProgram, points, builder, drawQuad,
      W: () => W, H: () => H, PR: () => PR,
      proj: null, view: null, eye: [0, 0, 0], time: 0, basis: null,
      restart() { t0 = performance.now(); timeOffset = 0; },
      setCommon(prog) {
        const focal = (H / PR) / (2 * Math.tan(opt.fov * Math.PI / 360));
        prog.m4('uProj', api.proj).m4('uView', api.view).f('uTime', api.time).f('uPR', PR).f('uFocal', focal).v3('uEye', api.eye);
        return prog;
      },
      setQuad(prog) {
        const b = api.basis;
        prog.v2('res', W, H).f('uTime', api.time).v3('uEye', api.eye).v3('uRight', b.r).v3('uUp', b.u).v3('uFwd', b.f)
          .f('uTanHalf', Math.tan(opt.fov * Math.PI / 360));
        return prog;
      },
      additive() { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); },
      premulBlend() { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); },
      onFrame(fn) { drawFn = fn; }
    };

    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = (now - t0) / 1000 + timeOffset;
      api.time = t;

      if (!dragging) {
        vel *= 0.94;
        goal.yaw += vel * 0.35;
        if ((now - lastInteract) / 1000 > 2.5) goal.yaw -= opt.autoRotate * dt;
      }
      const k = 1 - Math.pow(0.004, dt);
      cam.yaw += (goal.yaw - cam.yaw) * k;
      cam.pitch += (goal.pitch - cam.pitch) * k;
      cam.dist += (goal.dist - cam.dist) * k;
      const cp = Math.cos(cam.pitch);
      api.eye = [
        cam.target[0] + Math.sin(cam.yaw) * cp * cam.dist,
        cam.target[1] + Math.sin(cam.pitch) * cam.dist,
        cam.target[2] + Math.cos(cam.yaw) * cp * cam.dist
      ];
      api.proj = M4.perspective(opt.fov * Math.PI / 180, W / H, opt.near, opt.far);
      const v = api.view = M4.lookAt(api.eye, cam.target, [0, 1, 0]);
      api.basis = { r: [v[0], v[4], v[8]], u: [v[1], v[5], v[9]], f: [-v[2], -v[6], -v[10]] };

      gl.bindFramebuffer(gl.FRAMEBUFFER, scene.fb);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      api.additive();
      if (drawFn) drawFn(t, dt);
      gl.disable(gl.BLEND);

      let src = scene;
      for (let i = 0; i < mips.length; i++) {
        const m = mips[i];
        gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb); gl.viewport(0, 0, m.w, m.h);
        gl.activeTexture(gl.TEXTURE0);
        pDown.use().i('t', 0).v2('texel', 0.5 / src.w, 0.5 / src.h);
        gl.bindTexture(gl.TEXTURE_2D, src.tex);
        drawQuad(pDown);
        pBlur.use().i('t', 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, tmp[i].fb);
        pBlur.v2('dir', 1 / m.w, 0); gl.bindTexture(gl.TEXTURE_2D, m.tex); drawQuad(pBlur);
        gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb);
        pBlur.v2('dir', 0, 1 / m.h); gl.bindTexture(gl.TEXTURE_2D, tmp[i].tex); drawQuad(pBlur);
        src = m;
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, W, H);
      pComp.use()
        .v2('res', W, H).f('time', t).f('bloom', opt.bloom).f('exposure', opt.exposure)
        .f('grain', opt.grain).f('vignette', opt.vignette).f('fade', Math.min(1, Math.max(0, t) / 1.5))
        .f('uYaw', cam.yaw).f('uPitch', cam.pitch);
      const texs = [scene, ...mips];
      ['tScene', 'tB0', 'tB1', 'tB2', 'tB3', 'tB4'].forEach((n, i) => {
        gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[i].tex); pComp.i(n, i);
      });
      drawQuad(pComp);
      gl.activeTexture(gl.TEXTURE0);
    }
    requestAnimationFrame(frame);
    return api;
  }

  global.Lumen = { Engine, rng, M4 };
})(window);
