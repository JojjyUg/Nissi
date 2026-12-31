// Two satin ribbons, drawn for Nissi. One curls into a heart, the other folds into an N, both as the visitor scrolls.
// Each .satin element holds a still picture, which stays if the device cannot draw this or the script never runs.
{
  const PI = Math.PI, part = n => Math.max(0, Math.min(1, n)), soft = n => { n = part(n); return n * n * (3 - 2 * n); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Shapes. A shape takes a fold from 0 to 1 and gives the place of a point `u` along the ribbon and `v` across it.
  const heart = (() => {
    // Half a heart, walked from the dip at the top: over the round of it, then straight to the point.
    const rise = 74 * PI / 180, end = -131 * PI / 180, R = .5, turn = .07, arc = (rise - end) * R, N = 90;
    const lean = s => s < turn ? rise * soft(s / turn) : s < turn + arc ? rise + (end - rise) * (s - turn) / arc : end - .1 * Math.sin(Math.min(1, (s - turn - arc) / 1.1) * PI);
    let x = 0, half = 0;
    for (const d = .002; half < turn + arc || x > 0; half += d) x += Math.cos(lean(half)) * d;
    const wide = .74, tip = .5, turnY = -.5, cx = Math.cos(tip), sx = Math.sin(tip), cy = Math.cos(turnY), sy = Math.sin(turnY);
    return {
      long: 200, front: [.80, .17, .15], back: [.60, .10, .10],
      make(f) {
        const line = [[0, 0]], back = [[0, 0]], d = half / N;
        for (let i = 0; i < N; i++) {
          let a = 0, b = 0;
          for (let k = 0; k < 6; k++) { const t = f * lean((i + (k + .5) / 6) * d); a += Math.cos(t) * d / 6; b += Math.sin(t) * d / 6; }
          line.push([line[i][0] + a, line[i][1] + b]); back.push([back[i][0] - a, back[i][1] + b]);
        }
        const all = back.reverse().concat(line.slice(1));
        return (u, v) => {
          const n = u * (all.length - 1), i = Math.min(all.length - 2, Math.floor(n)), k = n - i;
          const X = all[i][0] + (all[i + 1][0] - all[i][0]) * k, Y = all[i][1] + (all[i + 1][1] - all[i][1]) * k, Z = (v - .5) * wide;
          const y = Y * cx - Z * sx, z = Y * sx + Z * cx;
          return [X * cy + z * sy, y, z * cy - X * sy + .62];
        };
      }
    };
  })();

  const banner = (() => {
    const H = 3.7, a = 33 * PI / 180, slant = H / Math.cos(a), L = H * 2 + slant, soften = .34;
    // Lay everything past a crease over by an angle, bent round a small curve as cloth is.
    const crease = (p, at, tilt, angle) => {
      const nx = Math.cos(tilt), ny = Math.sin(tilt), s = (p[0] - at) * nx + p[1] * ny;
      if (s <= 0 || Math.abs(angle) < .001) return p;
      const r = soften / angle, on = Math.min(s, soften), t = on / r, rest = s - on;
      const along = r * Math.sin(t) + rest * Math.cos(angle), up = r * (1 - Math.cos(t)) + rest * Math.sin(angle), z = p[2];
      // p[2] is the height the cloth already has above its own face, so it turns with it.
      const q = on < soften ? t : angle;
      return [p[0] + (along - z * Math.sin(q) - s) * nx, p[1] + (along - z * Math.sin(q) - s) * ny, up + z * Math.cos(q)];
    };
    return {
      long: 220, front: [.10, .43, .47], back: [.36, .68, .72],
      make(f) {
        const one = PI * soft(f / .62), two = -PI * soft((f - .34) / .66), turn = .06 + (PI / 2 - .06) * soft((f - .12) / .88);
        const c = Math.cos(turn), s = Math.sin(turn);
        return (u, v) => {
          let p = [u * L, v - .5, .05 * Math.sin(u * 17 + f * 5) * (1 - f * .6)];
          p = crease(p, H + slant, a / 2, two);
          p = crease(p, H, a / 2, one);
          return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2] + .1];
        };
      }
    };
  })();

  const VERT = `attribute vec3 at;attribute vec3 face;attribute vec3 way;attribute vec2 uv;uniform vec4 fit;uniform vec3 fall;varying vec3 n;varying vec3 t;varying vec2 m;
    void main(){vec3 p=at;p.xy+=fall.xy+fall.z*vec2(.26,-.4)*(max(p.z,0.)*.8+.1);n=face;t=way;m=uv;
    float near=1.+clamp(p.z,-2.,6.)*.022;gl_Position=vec4(p.xy*near*fit.xy+fit.zw,-(p.z-fall.z*.1)*.08,1.);}`;
  const FRAG = `precision mediump float;varying vec3 n;varying vec3 t;varying vec2 m;uniform vec3 front;uniform vec3 back;uniform vec2 weave;uniform float dark;
    void main(){if(dark>0.){gl_FragColor=vec4(.02*dark,.07*dark,.08*dark,dark);return;}
    vec3 k=normalize(n);vec3 c=front;if(k.z<0.){k=-k;c=back;}
    vec3 L=normalize(vec3(-.45,.62,.72)),h=normalize(L+vec3(0.,0.,1.));float d=max(dot(k,L),0.),a=dot(normalize(t),h),shine=pow(max(1.-a*a,0.),14.)*pow(max(dot(k,h),0.),3.);
    float edge=min(m.y,1.-m.y),hem=smoothstep(.028,.04,edge)*(1.-smoothstep(.05,.066,edge));
    float rib=.5+.5*sin(m.x*weave.x);
    c*=.54+.62*d;c+=vec3(1.,.96,.92)*shine*.3;c*=1.-weave.y*rib;c*=1.-.2*hem;c*=mix(.86,1.,smoothstep(0.,.03,edge));
    gl_FragColor=vec4(c,1.);}`;

  const start = box => {
    const shape = box.dataset.satin === 'heart' ? heart : banner, still = box.querySelector('img');
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(type); gl.shaderSource(sh, text); gl.compileShader(sh); gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const U = Object.fromEntries(['fit', 'fall', 'front', 'back', 'weave', 'dark'].map(n => [n, gl.getUniformLocation(prog, n)]));
    const A = shape.long, B = 12, data = new Float32Array((A + 1) * (B + 1) * 11), index = new Uint16Array(A * B * 6);
    for (let i = 0, o = 0; i < A; i++) for (let j = 0; j < B; j++) { const q = i * (B + 1) + j; index.set([q, q + B + 1, q + 1, q + 1, q + B + 1, q + B + 2], o); o += 6; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    [['at', 3, 0], ['face', 3, 12], ['way', 3, 24], ['uv', 2, 36]].forEach(([n, size, off]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 44, off); });
    gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    gl.uniform3fv(U.front, shape.front); gl.uniform3fv(U.back, shape.back);

    const bounds = fn => { let a = 9e9, b = -9e9, c = 9e9, d = -9e9; for (let i = 0; i <= A; i += 2) for (const v of [0, 1]) { const [x, y] = fn(i / A, v); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a, b, c, d]; };
    const done = bounds(shape.make(1));
    let W = 0, H = 0;
    const draw = f => {
      const area = canvas.parentElement.getBoundingClientRect(), place = still.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 1.75);
      const w = Math.round(area.width * ratio), h = Math.round(area.height * ratio);
      if (w !== W || h !== H) { canvas.width = W = w; canvas.height = H = h; gl.viewport(0, 0, w, h); }
      const fn = shape.make(f), e = .002;
      let o = 0;
      for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
        const u = i / A, v = j / B, p = fn(u, v), q = u + e > 1 ? fn(u - e, v) : fn(u + e, v), k = u + e > 1 ? -1 : 1, r = v + .02 > 1 ? fn(u, v - .02) : fn(u, v + .02), l = v + .02 > 1 ? -1 : 1;
        const a = (q[0] - p[0]) * k, b = (q[1] - p[1]) * k, c = (q[2] - p[2]) * k, x = (r[0] - p[0]) * l, y = (r[1] - p[1]) * l, z = (r[2] - p[2]) * l;
        data.set([p[0], p[1], p[2], b * z - c * y, c * x - a * z, a * y - b * x, a, b, c, u, v], o); o += 11;
      }
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      // The finished shape fills the still picture's place; on the way there it is kept centred on it.
      const now = bounds(fn), unit = Math.min(place.width / (done[1] - done[0]), place.height / (done[3] - done[2])) * .84;
      const sx = 2 * unit / area.width, sy = 2 * unit / area.height;
      const px = (place.left + place.width / 2 - area.left) / area.width * 2 - 1, py = 1 - (place.top + place.height / 2 - area.top) / area.height * 2;
      gl.uniform4f(U.fit, sx, sy, px - (now[0] + now[1]) / 2 * sx, py - (now[2] + now[3]) / 2 * sy);
      gl.uniform2f(U.weave, unit * 6, .035);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(U.dark, 0); gl.uniform3f(U.fall, 0, 0, 0); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
      // Shadow: faint copies pushed back from the light. They land on the wall and on any fold beneath.
      gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(U.dark, .019);
      for (let i = 0; i < 26; i++) { const g = i * 2.4, r = .034 * Math.sqrt(i + .5); gl.uniform3f(U.fall, Math.cos(g) * r, Math.sin(g) * r, 1); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0); }
    };

    canvas.setAttribute('aria-hidden', 'true');
    box.append(canvas); box.classList.add('live');
    canvas.addEventListener('webglcontextlost', () => { box.classList.remove('live'); canvas.remove(); });
    let at = null, busy = false, then = 0, size = '';
    const aim = () => { const r = still.getBoundingClientRect(), h = innerHeight; return calm ? 1 : part((h * 1.02 - r.top - r.height / 2) / (h * .56)); };
    const step = now => {
      const r = box.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) { busy = false; at = null; return; }
      const to = aim(), key = r.width + 'x' + r.height, k = 1 - Math.exp(-Math.min(now - then, 50) / 130), was = at;
      then = now; at = at === null ? to : at + (to - at) * k;
      if (Math.abs(to - at) < .0008) at = to;
      if (at !== was || key !== size) { size = key; draw(at); }
      if (at !== to) requestAnimationFrame(step); else busy = false;
    };
    const wake = () => { if (!busy) { busy = true; then = performance.now(); requestAnimationFrame(step); } };
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); new ResizeObserver(wake).observe(box);
    wake();
  };
  // Set up only when one is nearly on screen.
  const near = new IntersectionObserver(list => { for (const e of list) if (e.isIntersecting) { near.unobserve(e.target); start(e.target); } }, { rootMargin: '60% 0px' });
  document.querySelectorAll('.satin').forEach(el => near.observe(el));
}
