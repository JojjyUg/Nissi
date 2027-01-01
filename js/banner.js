// The banner. A crimson satin cloth unrolls down the screen with the scroll, sways, and comes to rest.
// The verse is printed on it: its letters are drawn into the cloth, so they bend and shade with the folds. The real text stays in the page for reading aloud, searching and copying.
// If the device cannot draw this, or motion is off, the section keeps the picture of the cloth set in css/site.css.
{
  const cloth = document.querySelector('.cloth'), verse = cloth.querySelector('.verse'), words = cloth.querySelector('.woven');
  const part = n => Math.max(0, Math.min(1, n));

  const VERT = 'attribute vec2 at;void main(){gl_Position=vec4(at,0.,1.);}';
  const FRAG = `precision highp float;
    uniform vec2 size;uniform float tall,len,phase,ratio;uniform sampler2D print;
    // How far the cloth stands off the wall. It is held along the top and hangs freer towards the hem.
    float fold(vec2 p){
      float free=.34+.66*smoothstep(0.,.95,p.y),x=p.x+.10*sin(p.y*2.3+phase*.6)*free;
      float a=x*4.3+.8*sin(p.y*1.5+phase*.5)+phase;
      float h=.074*sin(a+.5*sin(a))+.030*sin(x*9.7+p.y*1.9-phase*.7+1.3+.6*sin(x*9.7+p.y*1.9-phase*.7))+.012*sin(x*19.+p.y*3.1+phase*1.2+.5*sin(x*6.))+.0035*sin(x*43.-p.y*5.+phase);
      return free*h+.012*sin(p.y*6.+x*2.4+phase*.8)*free;
    }
    void main(){
      vec2 px=vec2(gl_FragCoord.x/ratio,size.y-gl_FragCoord.y/ratio),p=vec2(px.x-size.x*.5,px.y)/tall;
      float e=.0016,h=fold(p),hx=(fold(p+vec2(e,0.))-h)/e,hy=(fold(p+vec2(0.,e))-h)/e;
      float hem=len+h*tall*.30,below=px.y-hem;
      if(below>.8){ // its shadow on the wall
        float s=.34*exp(-below/(16.+max(h,0.)*260.))*smoothstep(0.,60.,len);gl_FragColor=vec4(.05*s,.01*s,.01*s,s);return;
      }
      vec3 n=normalize(vec3(-hx*1.5,hy*1.5,1.)),L=normalize(vec3(-.55,.42,.72)),H=normalize(L+vec3(0.,0.,1.)),T=normalize(vec3(.12,1.,hy));
      float d=max(dot(n,L),0.),across=dot(T,H),sheen=pow(max(1.-across*across,0.),5.)*pow(max(dot(n,H),0.),22.);
      float deep=smoothstep(-.10,.09,h);
      vec3 c=mix(vec3(.25,.018,.032),vec3(.69,.085,.085),d*d*.72+d*.22);
      c*=.70+.30*deep;c+=vec3(1.,.42,.36)*sheen*.30;
      c*=.985+.03*sin(px.y*2.1)*sin(px.x*2.1);
      float ink=texture2D(print,(px-vec2(hx,hy)*tall*.009)/size).a;
      c=mix(c,vec3(1.,.965,.93)*(.60+.50*d)+sheen*.12,ink);
      float seam=smoothstep(1.6,.4,abs(below+20.))*.30+smoothstep(4.,0.,-below)*.35;
      c*=1.-seam;
      float a=1.-smoothstep(-.8,.8,below);gl_FragColor=vec4(c*a,a);
    }`;

  const start = () => {
    const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, 'at'); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['size', 'tall', 'len', 'phase', 'ratio'].map(n => [n, gl.getUniformLocation(prog, n)]));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

    canvas.setAttribute('aria-hidden', 'true');
    cloth.prepend(canvas);

    let W = 0, H = 0, tall = 0;
    // The letters, drawn where the page has set each word.
    const print = () => {
      const box = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 1.5), ink = document.createElement('canvas'), c = ink.getContext('2d');
      W = box.width; H = box.height; tall = cloth.offsetHeight;
      canvas.width = ink.width = Math.round(W * ratio); canvas.height = ink.height = Math.round(H * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const s = getComputedStyle(verse), text = verse.firstChild, range = document.createRange();
      c.scale(ratio, ratio); c.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff';
      if ('letterSpacing' in c) c.letterSpacing = s.letterSpacing;
      for (const m of text.data.matchAll(/\S+/g)) {
        range.setStart(text, m.index); range.setEnd(text, m.index + m[0].length);
        const r = range.getBoundingClientRect(), f = c.measureText(m[0]);
        c.fillText(m[0], r.left - box.left, r.top - box.top + (r.height - f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2 + f.fontBoundingBoxAscent);
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ink);
      gl.uniform2f(U.size, W, H); gl.uniform1f(U.tall, tall); gl.uniform1f(U.ratio, ratio);
    };

    let len = null, phase = 0, stir = 0, busy = false, then = 0, was = scrollY;
    const step = now => {
      const r = cloth.getBoundingClientRect(), h = innerHeight, dt = Math.min(now - then, 50) / 1000;
      then = now;
      if (r.bottom < tall - H - 20 || r.top > h + 20) { busy = false; len = null; return; }
      // The hem runs a little above the bottom of the screen on the way in, then drops out of sight: from there the cloth is one sheet down to the tear.
      const f = part((h - r.top) / h), to = tall * .84 * f + (H + 160 - tall * .84) * f ** 7;
      len = len === null ? to : len + (to - len) * (1 - Math.exp(-dt / .12));
      if (Math.abs(to - len) < .2) len = to;
      // Scrolling moves the air; the cloth goes on swaying for a few seconds and then hangs still.
      stir = Math.min(1, stir + Math.abs(scrollY - was) / h * 1.4) * Math.exp(-dt / 1.3); was = scrollY;
      phase += dt * 1.15 * stir;
      gl.uniform1f(U.len, len); gl.uniform1f(U.phase, phase); gl.drawArrays(gl.TRIANGLES, 0, 3);
      words.style.clipPath = `inset(0 0 ${Math.max(0, tall - len).toFixed(0)}px)`;
      if (stir > .012 || len !== to) requestAnimationFrame(step); else busy = false;
    };
    const wake = () => { if (!busy) { busy = true; then = performance.now(); was = scrollY; requestAnimationFrame(step); } };
    const fresh = () => { print(); wake(); };
    canvas.addEventListener('webglcontextlost', () => { cloth.classList.remove('live'); canvas.remove(); words.style.clipPath = ''; removeEventListener('scroll', nudge); });
    const nudge = () => { const y = was; wake(); was = y; };
    cloth.classList.add('live');
    document.fonts ? document.fonts.ready.then(fresh) : fresh();
    addEventListener('scroll', nudge, { passive: true });
    new ResizeObserver(fresh).observe(cloth);
  };
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const near = new IntersectionObserver(list => { if (list.some(e => e.isIntersecting)) { near.disconnect(); (window.requestIdleCallback || setTimeout)(start, { timeout: 600 }); } }, { rootMargin: '250% 0px' });
    near.observe(cloth);
  }
}
