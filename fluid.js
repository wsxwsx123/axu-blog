// PointerRipples from api.poxiao.vip/home/ HomeView-BShpUtYf, standalone mount
(() => {
  var rs = Object.defineProperty;
  var ls = (r, e, s) =>
    e in r
      ? rs(r, e, { enumerable: !0, configurable: !0, writable: !0, value: s })
      : (r[e] = s);
  var z = (r, e, s) => ls(r, typeof e != "symbol" ? e + "" : e, s);
  const ni = `
  precision highp float;

  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;

  uniform vec2 texelSize;

  void main () {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`,
    ri = `
  precision mediump float;
  precision mediump sampler2D;

  varying highp vec2 vUv;
  uniform sampler2D uTexture;
  uniform float value;

  void main () {
    gl_FragColor = value * texture2D(uTexture, vUv);
  }
`,
    li = `
  precision highp float;
  precision highp sampler2D;

  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;

  uniform sampler2D uTexture;
  uniform vec2 texelSize;

  vec3 linearToGamma (vec3 color) {
    color = max(color, vec3(0.0));
    return max(1.055 * pow(color, vec3(0.416666667)) - 0.055, vec3(0.0));
  }

  void main () {
    vec3 color = texture2D(uTexture, vUv).rgb;

    #ifdef SHADING
      vec3 left = texture2D(uTexture, vL).rgb;
      vec3 right = texture2D(uTexture, vR).rgb;
      vec3 top = texture2D(uTexture, vT).rgb;
      vec3 bottom = texture2D(uTexture, vB).rgb;
      float dx = length(right) - length(left);
      float dy = length(top) - length(bottom);
      vec3 normal = normalize(vec3(dx, dy, length(texelSize)));
      float diffuse = clamp(dot(normal, vec3(0.0, 0.0, 1.0)) + 0.72, 0.72, 1.0);
      color *= diffuse;
    #endif

    color = min(linearToGamma(color), vec3(1.0));
    float alpha = clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`,
    ci = `
  precision highp float;
  precision highp sampler2D;

  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;

  void main () {
    vec2 offset = vUv - point;
    offset.x *= aspectRatio;
    vec3 splat = exp(-dot(offset, offset) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat, 1.0);
  }
`,
    ui = `
  precision highp float;
  precision highp sampler2D;

  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform vec2 dyeTexelSize;
  uniform float dt;
  uniform float dissipation;

  vec4 bilerp (sampler2D source, vec2 uv, vec2 size) {
    vec2 coord = uv / size - 0.5;
    vec2 index = floor(coord);
    vec2 weight = fract(coord);
    vec4 a = texture2D(source, (index + vec2(0.5, 0.5)) * size);
    vec4 b = texture2D(source, (index + vec2(1.5, 0.5)) * size);
    vec4 c = texture2D(source, (index + vec2(0.5, 1.5)) * size);
    vec4 d = texture2D(source, (index + vec2(1.5, 1.5)) * size);
    return mix(mix(a, b, weight.x), mix(c, d, weight.x), weight.y);
  }

  void main () {
    #ifdef MANUAL_FILTERING
      vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
      vec4 result = bilerp(uSource, coord, dyeTexelSize);
    #else
      vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
      vec4 result = texture2D(uSource, coord);
    #endif

    gl_FragColor = result / (1.0 + dissipation * dt);
  }
`,
    di = `
  precision mediump float;
  precision mediump sampler2D;

  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;

  void main () {
    float left = texture2D(uVelocity, vL).x;
    float right = texture2D(uVelocity, vR).x;
    float top = texture2D(uVelocity, vT).y;
    float bottom = texture2D(uVelocity, vB).y;
    vec2 center = texture2D(uVelocity, vUv).xy;

    if (vL.x < 0.0) left = -center.x;
    if (vR.x > 1.0) right = -center.x;
    if (vT.y > 1.0) top = -center.y;
    if (vB.y < 0.0) bottom = -center.y;

    float divergence = 0.5 * (right - left + top - bottom);
    gl_FragColor = vec4(divergence, 0.0, 0.0, 1.0);
  }
`,
    hi = `
  precision mediump float;
  precision mediump sampler2D;

  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uVelocity;

  void main () {
    float left = texture2D(uVelocity, vL).y;
    float right = texture2D(uVelocity, vR).y;
    float top = texture2D(uVelocity, vT).x;
    float bottom = texture2D(uVelocity, vB).x;
    float value = right - left - top + bottom;
    gl_FragColor = vec4(0.5 * value, 0.0, 0.0, 1.0);
  }
`,
    fi = `
  precision highp float;
  precision highp sampler2D;

  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;

  void main () {
    float left = texture2D(uCurl, vL).x;
    float right = texture2D(uCurl, vR).x;
    float top = texture2D(uCurl, vT).x;
    float bottom = texture2D(uCurl, vB).x;
    float center = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(top) - abs(bottom), abs(right) - abs(left));
    force /= length(force) + 0.0001;
    force *= curl * center;
    force.y *= -1.0;

    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity += force * dt;
    velocity = clamp(velocity, -1000.0, 1000.0);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`,
    pi = `
  precision mediump float;
  precision mediump sampler2D;

  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;

  void main () {
    float left = texture2D(uPressure, vL).x;
    float right = texture2D(uPressure, vR).x;
    float top = texture2D(uPressure, vT).x;
    float bottom = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (left + right + bottom + top - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`,
    mi = `
  precision mediump float;
  precision mediump sampler2D;

  varying highp vec2 vUv;
  varying highp vec2 vL;
  varying highp vec2 vR;
  varying highp vec2 vT;
  varying highp vec2 vB;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;

  void main () {
    float left = texture2D(uPressure, vL).x;
    float right = texture2D(uPressure, vR).x;
    float top = texture2D(uPressure, vT).x;
    float bottom = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity -= vec2(right - left, top - bottom);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`,
    vi = {
      simResolution: 128,
      dyeResolution: 768,
      densityDissipation: 1.2,
      velocityDissipation: 0.7,
      pressure: 0.8,
      pressureIterations: 20,
      curl: 18,
      splatRadius: 0.38,
      splatForce: 5200,
      shading: !0,
      colorSpeed: 0.055,
      colorStep: 0.012,
      colorSaturation: 0.86,
      colorValue: 1,
      colorIntensity: 0.34,
      trailSpacing: 14,
      maxTrailSplats: 32,
      maxSplatsPerFrame: 10,
      maxPixelRatio: 1.5,
      idleMs: 6500,
    };
  function nt(r) {
    return ((r % 1) + 1) % 1;
  }
  function dt(r, e = 0, s = 1) {
    return Math.min(s, Math.max(e, r));
  }
  function gi(r, e, s) {
    const a = Math.floor(r * 6),
      t = r * 6 - a,
      i = s * (1 - e),
      l = s * (1 - t * e),
      o = s * (1 - (1 - t) * e);
    switch (a % 6) {
      case 0:
        return { r: s, g: o, b: i };
      case 1:
        return { r: l, g: s, b: i };
      case 2:
        return { r: i, g: s, b: o };
      case 3:
        return { r: i, g: l, b: s };
      case 4:
        return { r: o, g: i, b: s };
      default:
        return { r: s, g: i, b: l };
    }
  }
  class yi {
    constructor(e, s) {
      z(this, "canvas");
      z(this, "cfg");
      z(this, "view");
      z(this, "gl");
      z(this, "isGl2");
      z(this, "textures", new Set());
      z(this, "fbos", new Set());
      z(this, "programs", new Set());
      z(this, "shaders", new Set());
      z(this, "buffers", new Set());
      z(this, "inputs", []);
      z(this, "linear", !1);
      z(this, "texType", 0);
      z(this, "rgba", { internal: 0, format: 0 });
      z(this, "rg", { internal: 0, format: 0 });
      z(this, "r", { internal: 0, format: 0 });
      z(this, "prog", null);
      z(this, "dye", null);
      z(this, "velocity", null);
      z(this, "divergence", null);
      z(this, "curlFbo", null);
      z(this, "pressure", null);
      z(this, "frame", 0);
      z(this, "lastTime", 0);
      z(this, "lastInput", 0);
      z(this, "hue", 0.52);
      z(this, "pointer", null);
      z(this, "visible", !0);
      z(this, "active", !1);
      z(this, "dead", !1);
      z(this, "update", (e) => {
        if (((this.frame = 0), this.dead || !this.visible)) return;
        if (e - this.lastInput >= this.cfg.idleMs && this.inputs.length === 0) {
          (this.active = !1), this.clearAll();
          return;
        }
        const s = Math.min(Math.max((e - this.lastTime) / 1e3, 0.001), 1 / 60);
        (this.lastTime = e),
          (this.hue = nt(this.hue + s * this.cfg.colorSpeed)),
          this.resizeCanvas() && this.initFramebuffers(),
          this.applyInputs(),
          this.step(s),
          this.render(),
          (this.frame = this.view.requestAnimationFrame(this.update));
      });
      (this.canvas = e),
        (this.cfg = { ...vi, ...s }),
        (this.view = e.ownerDocument.defaultView ?? window);
      const a = {
          alpha: !0,
          depth: !1,
          stencil: !1,
          antialias: !1,
          premultipliedAlpha: !0,
          preserveDrawingBuffer: !1,
        },
        t = e.getContext("webgl2", a),
        i = t ? null : e.getContext("webgl", a),
        l = t ?? i;
      if (!l) throw new Error("WebGL is unavailable for the fluid cursor");
      (this.gl = l), (this.isGl2 = !!t);
      try {
        this.initFormats(),
          this.initPrograms(),
          this.initQuad(),
          this.resizeCanvas(),
          this.initFramebuffers(),
          this.clearScreen();
      } catch (o) {
        throw (this.releaseGl(), o);
      }
    }
    move(e, s) {
      if (this.dead || !this.visible) return;
      const a = this.toPoint(e, s),
        t = this.pointer;
      if (((this.pointer = a), !t)) {
        this.queue({ ...a, vx: 0, vy: 0, color: this.nextColor() }),
          this.wake();
        return;
      }
      const i = Math.max(this.canvas.clientWidth, 1),
        l = Math.max(this.canvas.clientHeight, 1),
        o = (a.x - t.x) * i,
        u = (a.y - t.y) * l,
        v = Math.hypot(o, u),
        w = dt(
          Math.ceil(v / this.cfg.trailSpacing),
          1,
          this.cfg.maxTrailSplats,
        ),
        _ = this.correctX((a.x - t.x) / w) * this.cfg.splatForce,
        b = this.correctY((a.y - t.y) / w) * this.cfg.splatForce;
      for (let R = 1; R <= w; R += 1) {
        const E = R / w;
        this.queue({
          x: t.x + (a.x - t.x) * E,
          y: t.y + (a.y - t.y) * E,
          vx: _,
          vy: b,
          color: this.nextColor(),
        });
      }
      this.wake();
    }
    splat(e, s) {
      if (this.dead || !this.visible) return;
      const a = this.toPoint(e, s),
        t = this.hue,
        i = Math.min(this.canvas.clientWidth, this.canvas.clientHeight) * 0.1;
      (this.pointer = a),
        this.queue({
          ...a,
          vx: 0,
          vy: 0,
          color: this.makeColor(t, 1.8),
          radius: 0.22,
        });
      for (let l = 0; l < 6; l += 1) {
        const o = (l / 6) * Math.PI * 2,
          u = this.toPoint(e + Math.cos(o) * i, s + Math.sin(o) * i);
        this.queue({
          ...u,
          vx: Math.cos(o) * 180,
          vy: -Math.sin(o) * 180,
          color: this.makeColor(t + l / 6, 3),
          radius: 0.12,
        });
      }
      (this.hue = nt(t + this.cfg.colorStep * 7)), this.wake();
    }
    resize() {
      this.dead ||
        !this.resizeCanvas() ||
        (this.initFramebuffers(), this.active || this.clearScreen());
    }
    setVisible(e) {
      if (!(this.dead || e === this.visible)) {
        if (((this.visible = e), (this.pointer = null), !e)) {
          (this.inputs.length = 0), this.stop(), this.clearAll();
          return;
        }
        (this.active = !1), this.clearScreen();
      }
    }
    destroy() {
      this.dead ||
        ((this.dead = !0),
        this.stop(),
        (this.inputs.length = 0),
        (this.pointer = null),
        this.clearScreen(),
        this.releaseGl());
    }
    initFormats() {
      const e = this.gl;
      if (this.isGl2) {
        const i = e;
        i.getExtension("EXT_color_buffer_float"),
          (this.linear = !!i.getExtension("OES_texture_float_linear")),
          (this.texType = i.HALF_FLOAT);
        const l = this.supportedFormat(i.RGBA16F, i.RGBA, this.texType),
          o = this.supportedFormat(i.RG16F, i.RG, this.texType),
          u = this.supportedFormat(i.R16F, i.RED, this.texType);
        if (!l || !o || !u)
          throw new Error("WebGL2 floating-point framebuffers are unavailable");
        (this.rgba = l), (this.rg = o), (this.r = u);
        return;
      }
      const s = e.getExtension("OES_texture_half_float"),
        a = e.getExtension("OES_texture_float"),
        t = [
          s && {
            type: s.HALF_FLOAT_OES,
            linear: !!e.getExtension("OES_texture_half_float_linear"),
          },
          a && {
            type: e.FLOAT,
            linear: !!e.getExtension("OES_texture_float_linear"),
          },
        ].filter((i) => !!i);
      for (const i of t) {
        const l = this.supportedFormat(e.RGBA, e.RGBA, i.type);
        if (l) {
          (this.texType = i.type),
            (this.linear = i.linear),
            (this.rgba = l),
            (this.rg = l),
            (this.r = l);
          return;
        }
      }
      throw new Error("WebGL1 floating-point framebuffers are unavailable");
    }
    supportedFormat(e, s, a) {
      if (this.renderable(e, s, a)) return { internal: e, format: s };
      if (!this.isGl2) return null;
      const t = this.gl;
      return e === t.R16F
        ? this.supportedFormat(t.RG16F, t.RG, a)
        : e === t.RG16F
          ? this.supportedFormat(t.RGBA16F, t.RGBA, a)
          : null;
    }
    renderable(e, s, a) {
      const t = this.gl,
        i = t.createTexture(),
        l = t.createFramebuffer();
      if (!i || !l)
        return i && t.deleteTexture(i), l && t.deleteFramebuffer(l), !1;
      t.bindTexture(t.TEXTURE_2D, i),
        t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.NEAREST),
        t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.NEAREST),
        t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE),
        t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE),
        t.texImage2D(t.TEXTURE_2D, 0, e, 4, 4, 0, s, a, null),
        t.bindFramebuffer(t.FRAMEBUFFER, l),
        t.framebufferTexture2D(
          t.FRAMEBUFFER,
          t.COLOR_ATTACHMENT0,
          t.TEXTURE_2D,
          i,
          0,
        );
      const o =
        t.checkFramebufferStatus(t.FRAMEBUFFER) === t.FRAMEBUFFER_COMPLETE;
      return t.deleteTexture(i), t.deleteFramebuffer(l), o;
    }
    initPrograms() {
      const e = this.compile(this.gl.VERTEX_SHADER, ni),
        s = (i, l = []) => {
          const o = this.compile(this.gl.FRAGMENT_SHADER, i, l);
          return this.link(e, o);
        },
        a = this.linear ? [] : ["MANUAL_FILTERING"],
        t = this.cfg.shading && this.linear ? ["SHADING"] : [];
      this.prog = {
        clear: s(ri),
        splat: s(ci),
        advection: s(ui, a),
        divergence: s(di),
        curl: s(hi),
        vorticity: s(fi),
        pressure: s(pi),
        gradient: s(mi),
        display: s(li, t),
      };
    }
    compile(e, s, a = []) {
      const t = this.gl,
        i = t.createShader(e);
      if (!i) throw new Error("Unable to create a fluid shader");
      this.shaders.add(i);
      const l = a
        .map(
          (o) => `#define ${o}
`,
        )
        .join("");
      if (
        (t.shaderSource(i, `${l}${s}`),
        t.compileShader(i),
        !t.getShaderParameter(i, t.COMPILE_STATUS))
      ) {
        const o = t.getShaderInfoLog(i) || "Unknown shader compilation error";
        throw (t.deleteShader(i), this.shaders.delete(i), new Error(o));
      }
      return i;
    }
    link(e, s) {
      const a = this.gl,
        t = a.createProgram();
      if (!t) throw new Error("Unable to create a fluid shader program");
      if (
        (this.programs.add(t),
        a.attachShader(t, e),
        a.attachShader(t, s),
        a.bindAttribLocation(t, 0, "aPosition"),
        a.linkProgram(t),
        !a.getProgramParameter(t, a.LINK_STATUS))
      ) {
        const o = a.getProgramInfoLog(t) || "Unknown shader link error";
        throw (a.deleteProgram(t), this.programs.delete(t), new Error(o));
      }
      const i = {},
        l = a.getProgramParameter(t, a.ACTIVE_UNIFORMS);
      for (let o = 0; o < l; o += 1) {
        const u = a.getActiveUniform(t, o);
        u && (i[u.name] = a.getUniformLocation(t, u.name));
      }
      return { raw: t, uniforms: i };
    }
    initQuad() {
      const e = this.gl,
        s = e.createBuffer(),
        a = e.createBuffer();
      if (!s || !a)
        throw (
          (s && e.deleteBuffer(s),
          a && e.deleteBuffer(a),
          new Error("Unable to create fluid geometry buffers"))
        );
      this.buffers.add(s),
        this.buffers.add(a),
        e.bindBuffer(e.ARRAY_BUFFER, s),
        e.bufferData(
          e.ARRAY_BUFFER,
          new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]),
          e.STATIC_DRAW,
        ),
        e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, a),
        e.bufferData(
          e.ELEMENT_ARRAY_BUFFER,
          new Uint16Array([0, 1, 2, 0, 2, 3]),
          e.STATIC_DRAW,
        ),
        e.vertexAttribPointer(0, 2, e.FLOAT, !1, 0, 0),
        e.enableVertexAttribArray(0);
    }
    initFramebuffers() {
      const e = this.gl;
      this.releaseTargets();
      const s = this.resolution(this.cfg.simResolution),
        a = this.resolution(this.linear ? this.cfg.dyeResolution : 256),
        t = this.linear ? e.LINEAR : e.NEAREST;
      e.disable(e.BLEND),
        (this.dye = this.createDoubleFbo(a.width, a.height, this.rgba, t)),
        (this.velocity = this.createDoubleFbo(s.width, s.height, this.rg, t)),
        (this.divergence = this.createFbo(
          s.width,
          s.height,
          this.r,
          e.NEAREST,
        )),
        (this.curlFbo = this.createFbo(s.width, s.height, this.r, e.NEAREST)),
        (this.pressure = this.createDoubleFbo(
          s.width,
          s.height,
          this.r,
          e.NEAREST,
        ));
    }
    createFbo(e, s, a, t) {
      const i = this.gl,
        l = i.createTexture(),
        o = i.createFramebuffer();
      if (!l || !o)
        throw (
          (l && i.deleteTexture(l),
          o && i.deleteFramebuffer(o),
          new Error("Unable to create a fluid framebuffer"))
        );
      return (
        this.textures.add(l),
        this.fbos.add(o),
        i.activeTexture(i.TEXTURE0),
        i.bindTexture(i.TEXTURE_2D, l),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MIN_FILTER, t),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_MAG_FILTER, t),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_S, i.CLAMP_TO_EDGE),
        i.texParameteri(i.TEXTURE_2D, i.TEXTURE_WRAP_T, i.CLAMP_TO_EDGE),
        i.texImage2D(
          i.TEXTURE_2D,
          0,
          a.internal,
          e,
          s,
          0,
          a.format,
          this.texType,
          null,
        ),
        i.bindFramebuffer(i.FRAMEBUFFER, o),
        i.framebufferTexture2D(
          i.FRAMEBUFFER,
          i.COLOR_ATTACHMENT0,
          i.TEXTURE_2D,
          l,
          0,
        ),
        i.viewport(0, 0, e, s),
        i.clearColor(0, 0, 0, 0),
        i.clear(i.COLOR_BUFFER_BIT),
        {
          texture: l,
          raw: o,
          width: e,
          height: s,
          texelX: 1 / e,
          texelY: 1 / s,
        }
      );
    }
    createDoubleFbo(e, s, a, t) {
      const i = {
        read: this.createFbo(e, s, a, t),
        write: this.createFbo(e, s, a, t),
        width: e,
        height: s,
        texelX: 1 / e,
        texelY: 1 / s,
        swap: () => {
          const l = i.read;
          (i.read = i.write), (i.write = l);
        },
      };
      return i;
    }
    releaseTargets() {
      const e = [this.divergence, this.curlFbo],
        s = [this.dye, this.velocity, this.pressure];
      e.forEach((a) => a && this.deleteFbo(a)),
        s.forEach((a) => {
          a && (this.deleteFbo(a.read), this.deleteFbo(a.write));
        }),
        (this.dye = null),
        (this.velocity = null),
        (this.divergence = null),
        (this.curlFbo = null),
        (this.pressure = null);
    }
    deleteFbo(e) {
      this.gl.deleteTexture(e.texture),
        this.gl.deleteFramebuffer(e.raw),
        this.textures.delete(e.texture),
        this.fbos.delete(e.raw);
    }
    resolution(e) {
      const s = this.gl.drawingBufferWidth,
        a = this.gl.drawingBufferHeight,
        t = Math.max(s / Math.max(a, 1), a / Math.max(s, 1)),
        i = Math.round(e),
        l = Math.round(e * t);
      return s > a ? { width: l, height: i } : { width: i, height: l };
    }
    resizeCanvas() {
      const e = Math.min(
          this.view.devicePixelRatio || 1,
          this.cfg.maxPixelRatio,
        ),
        s = this.canvas.clientWidth || this.canvas.width || 1,
        a = this.canvas.clientHeight || this.canvas.height || 1,
        t = Math.max(1, Math.floor(s * e)),
        i = Math.max(1, Math.floor(a * e));
      return this.canvas.width === t && this.canvas.height === i
        ? !1
        : ((this.canvas.width = t), (this.canvas.height = i), !0);
    }
    toPoint(e, s) {
      const a = Math.max(this.canvas.clientWidth, 1),
        t = Math.max(this.canvas.clientHeight, 1);
      return { x: dt(e / a), y: 1 - dt(s / t) };
    }
    correctX(e) {
      const s = this.canvas.width / Math.max(this.canvas.height, 1);
      return s < 1 ? e * s : e;
    }
    correctY(e) {
      const s = this.canvas.width / Math.max(this.canvas.height, 1);
      return s > 1 ? e / s : e;
    }
    correctRadius(e) {
      const s = this.canvas.width / Math.max(this.canvas.height, 1);
      return s > 1 ? e * s : e;
    }
    makeColor(e, s = 1) {
      const a = gi(nt(e), this.cfg.colorSaturation, this.cfg.colorValue),
        t = this.cfg.colorIntensity * s;
      return { r: a.r * t, g: a.g * t, b: a.b * t };
    }
    nextColor(e = 1) {
      const s = this.makeColor(this.hue, e);
      return (this.hue = nt(this.hue + this.cfg.colorStep)), s;
    }
    queue(e) {
      const s = this.cfg.maxTrailSplats * 4;
      this.inputs.length >= s && this.inputs.shift(), this.inputs.push(e);
    }
    wake() {
      (this.lastInput = this.view.performance.now()),
        (this.active = !0),
        !(this.frame || !this.visible) &&
          ((this.lastTime = this.lastInput),
          (this.frame = this.view.requestAnimationFrame(this.update)));
    }
    stop() {
      this.frame && this.view.cancelAnimationFrame(this.frame),
        (this.frame = 0);
    }
    applyInputs() {
      const e = Math.min(this.inputs.length, this.cfg.maxSplatsPerFrame);
      for (let s = 0; s < e; s += 1) {
        const a = this.inputs.shift();
        a && this.applySplat(a);
      }
    }
    applySplat(e) {
      const s = this.needPrograms().splat,
        a = this.needDouble(this.velocity),
        t = this.needDouble(this.dye),
        i = this.gl;
      this.bind(s),
        this.u1f(
          s,
          "aspectRatio",
          this.canvas.width / Math.max(this.canvas.height, 1),
        ),
        this.u2f(s, "point", e.x, e.y),
        this.u1f(
          s,
          "radius",
          this.correctRadius((this.cfg.splatRadius * (e.radius ?? 1)) / 100),
        ),
        this.u1i(s, "uTarget", this.attach(a.read, 0)),
        this.u3f(s, "color", e.vx, e.vy, 0),
        this.blit(a.write),
        a.swap(),
        this.u1i(s, "uTarget", this.attach(t.read, 0)),
        this.u3f(s, "color", e.color.r, e.color.g, e.color.b),
        this.blit(t.write),
        t.swap(),
        i.bindTexture(i.TEXTURE_2D, null);
    }
    step(e) {
      const s = this.gl,
        a = this.needPrograms(),
        t = this.needDouble(this.velocity),
        i = this.needDouble(this.pressure),
        l = this.needDouble(this.dye),
        o = this.needFbo(this.divergence),
        u = this.needFbo(this.curlFbo);
      s.disable(s.BLEND),
        this.bind(a.curl),
        this.u2f(a.curl, "texelSize", t.texelX, t.texelY),
        this.u1i(a.curl, "uVelocity", this.attach(t.read, 0)),
        this.blit(u),
        this.bind(a.vorticity),
        this.u2f(a.vorticity, "texelSize", t.texelX, t.texelY),
        this.u1i(a.vorticity, "uVelocity", this.attach(t.read, 0)),
        this.u1i(a.vorticity, "uCurl", this.attach(u, 1)),
        this.u1f(a.vorticity, "curl", this.cfg.curl),
        this.u1f(a.vorticity, "dt", e),
        this.blit(t.write),
        t.swap(),
        this.bind(a.divergence),
        this.u2f(a.divergence, "texelSize", t.texelX, t.texelY),
        this.u1i(a.divergence, "uVelocity", this.attach(t.read, 0)),
        this.blit(o),
        this.bind(a.clear),
        this.u1i(a.clear, "uTexture", this.attach(i.read, 0)),
        this.u1f(a.clear, "value", this.cfg.pressure),
        this.blit(i.write),
        i.swap(),
        this.bind(a.pressure),
        this.u2f(a.pressure, "texelSize", t.texelX, t.texelY),
        this.u1i(a.pressure, "uDivergence", this.attach(o, 0));
      for (let w = 0; w < this.cfg.pressureIterations; w += 1)
        this.u1i(a.pressure, "uPressure", this.attach(i.read, 1)),
          this.blit(i.write),
          i.swap();
      this.bind(a.gradient),
        this.u2f(a.gradient, "texelSize", t.texelX, t.texelY),
        this.u1i(a.gradient, "uPressure", this.attach(i.read, 0)),
        this.u1i(a.gradient, "uVelocity", this.attach(t.read, 1)),
        this.blit(t.write),
        t.swap(),
        this.bind(a.advection),
        this.u2f(a.advection, "texelSize", t.texelX, t.texelY),
        this.linear ||
          this.u2f(a.advection, "dyeTexelSize", t.texelX, t.texelY);
      const v = this.attach(t.read, 0);
      this.u1i(a.advection, "uVelocity", v),
        this.u1i(a.advection, "uSource", v),
        this.u1f(a.advection, "dt", e),
        this.u1f(a.advection, "dissipation", this.cfg.velocityDissipation),
        this.blit(t.write),
        t.swap(),
        this.linear ||
          this.u2f(a.advection, "dyeTexelSize", l.texelX, l.texelY),
        this.u1i(a.advection, "uVelocity", this.attach(t.read, 0)),
        this.u1i(a.advection, "uSource", this.attach(l.read, 1)),
        this.u1f(a.advection, "dissipation", this.cfg.densityDissipation),
        this.blit(l.write),
        l.swap();
    }
    render() {
      const e = this.gl,
        s = this.needPrograms().display,
        a = this.needDouble(this.dye);
      this.clearScreen(),
        e.blendFunc(e.ONE, e.ONE_MINUS_SRC_ALPHA),
        e.enable(e.BLEND),
        this.bind(s),
        this.u2f(
          s,
          "texelSize",
          1 / e.drawingBufferWidth,
          1 / e.drawingBufferHeight,
        ),
        this.u1i(s, "uTexture", this.attach(a.read, 0)),
        this.blit(null);
    }
    clearAll() {
      const e = [];
      this.dye && e.push(this.dye.read, this.dye.write),
        this.velocity && e.push(this.velocity.read, this.velocity.write),
        this.pressure && e.push(this.pressure.read, this.pressure.write),
        this.divergence && e.push(this.divergence),
        this.curlFbo && e.push(this.curlFbo);
      const s = this.gl;
      s.disable(s.BLEND),
        s.clearColor(0, 0, 0, 0),
        e.forEach((a) => {
          s.viewport(0, 0, a.width, a.height),
            s.bindFramebuffer(s.FRAMEBUFFER, a.raw),
            s.clear(s.COLOR_BUFFER_BIT);
        }),
        this.clearScreen();
    }
    clearScreen() {
      const e = this.gl;
      e.viewport(0, 0, e.drawingBufferWidth, e.drawingBufferHeight),
        e.bindFramebuffer(e.FRAMEBUFFER, null),
        e.disable(e.BLEND),
        e.clearColor(0, 0, 0, 0),
        e.clear(e.COLOR_BUFFER_BIT);
    }
    bind(e) {
      this.gl.useProgram(e.raw);
    }
    attach(e, s) {
      const a = this.gl;
      return (
        a.activeTexture(a.TEXTURE0 + s),
        a.bindTexture(a.TEXTURE_2D, e.texture),
        s
      );
    }
    blit(e) {
      const s = this.gl;
      e
        ? (s.viewport(0, 0, e.width, e.height),
          s.bindFramebuffer(s.FRAMEBUFFER, e.raw))
        : (s.viewport(0, 0, s.drawingBufferWidth, s.drawingBufferHeight),
          s.bindFramebuffer(s.FRAMEBUFFER, null)),
        s.drawElements(s.TRIANGLES, 6, s.UNSIGNED_SHORT, 0);
    }
    uniform(e, s) {
      return e.uniforms[s];
    }
    u1i(e, s, a) {
      const t = this.uniform(e, s);
      t != null && this.gl.uniform1i(t, a);
    }
    u1f(e, s, a) {
      const t = this.uniform(e, s);
      t != null && this.gl.uniform1f(t, a);
    }
    u2f(e, s, a, t) {
      const i = this.uniform(e, s);
      i != null && this.gl.uniform2f(i, a, t);
    }
    u3f(e, s, a, t, i) {
      const l = this.uniform(e, s);
      l != null && this.gl.uniform3f(l, a, t, i);
    }
    needPrograms() {
      if (!this.prog) throw new Error("Fluid programs are not initialized");
      return this.prog;
    }
    needDouble(e) {
      if (!e) throw new Error("Fluid framebuffer is not initialized");
      return e;
    }
    needFbo(e) {
      if (!e) throw new Error("Fluid framebuffer is not initialized");
      return e;
    }
    releaseGl() {
      const e = this.gl;
      this.releaseTargets(),
        this.textures.forEach((s) => e.deleteTexture(s)),
        this.fbos.forEach((s) => e.deleteFramebuffer(s)),
        this.programs.forEach((s) => e.deleteProgram(s)),
        this.shaders.forEach((s) => e.deleteShader(s)),
        this.buffers.forEach((s) => e.deleteBuffer(s)),
        this.textures.clear(),
        this.fbos.clear(),
        this.programs.clear(),
        this.shaders.clear(),
        this.buffers.clear(),
        e.bindTexture(e.TEXTURE_2D, null),
        e.bindFramebuffer(e.FRAMEBUFFER, null),
        e.bindBuffer(e.ARRAY_BUFFER, null),
        e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, null),
        e.useProgram(null),
        (this.prog = null);
    }
  }
  function wi(r, e = {}) {
    return new yi(r, e);
  }
  const e = { value: document.getElementById("waves") },
    s = {
      simResolution: 128,
      dyeResolution: 1024,
      densityDissipation: 2.4,
      velocityDissipation: 1.5,
      pressure: 0.2,
      curl: 4,
      splatRadius: 0.14,
      splatForce: 6e3,
      colorIntensity: 0.42,
      idleMs: 4200,
    },
    a = {
      ...s,
      simResolution: 96,
      dyeResolution: 512,
      pressureIterations: 14,
      maxSplatsPerFrame: 7,
      maxPixelRatio: 1,
    };
  let t = null,
    i = null,
    l = null;
  function o(R) {
    var m;
    const E = (m = e.value) == null ? void 0 : m.getBoundingClientRect();
    return {
      x: R.clientX - ((E == null ? void 0 : E.left) ?? 0),
      y: R.clientY - ((E == null ? void 0 : E.top) ?? 0),
    };
  }
  function u(R) {
    var d;
    if (!t || !R.isPrimary) return;
    const E = (d = R.getCoalescedEvents) == null ? void 0 : d.call(R),
      m = E != null && E.length ? E : [R];
    for (const M of m) {
      const { x: f, y } = o(M);
      t.move(f, y);
    }
  }
  function v(R) {
    if (!t || !R.isPrimary) return;
    const { x: E, y: m } = o(R);
    t.splat(E, m);
  }
  function w() {
    t == null || t.resize();
  }
  function _() {
    t == null || t.setVisible(!document.hidden);
  }
  function b() {
    t == null || t.destroy(), (t = null);
    const R = e.value;
    if (!(!R || (i != null && i.matches)))
      try {
        (t = wi(R, l != null && l.matches ? a : s)),
          t.setVisible(!document.hidden);
      } catch (E) {
        console.warn("[PointerRipples] WebGL fluid cursor unavailable", E);
      }
  }
  (i = window.matchMedia("(prefers-reduced-motion: reduce)")),
    (l = window.matchMedia("(pointer: coarse)")),
    i.addEventListener("change", b),
    l.addEventListener("change", b),
    window.addEventListener("pointermove", u, { passive: !0 }),
    window.addEventListener("pointerdown", v, { passive: !0 }),
    window.addEventListener("resize", w),
    document.addEventListener("visibilitychange", _),
    b();
})();
