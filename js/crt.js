/* Maxi Cart 2 — Pixel-Locked WebGL RGB Subpixel Phosphor CRT Display
 * Constrains every 640x360 game pixel 1-to-1 inside its own [R][G][B] phosphor
 * triad & scanline cell with analytical anti-aliasing (zero moire at any scale).
 */
(function () {
  window.MaxiCart = window.MaxiCart || {};

  var VERT_SRC = [
    'attribute vec2 aPos;',
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);',
    '  gl_Position = vec4(aPos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG_SRC = [
    'precision highp float;',
    'uniform sampler2D uTex;',
    'uniform vec2 uSrcSize;',
    'uniform vec2 uOutSize;',
    'varying vec2 vUv;',
    '',
    '// Exact analytical 1D coverage of [a, b] over pixel footprint [x - hw, x + hw]',
    'float bandCov(float x, float hw, float a, float b) {',
    '  float lo = max(x - hw, a);',
    '  float hi = min(x + hw, b);',
    '  return clamp((hi - lo) / max(2.0 * hw, 1e-5), 0.0, 1.0);',
    '}',
    '',
    'void main() {',
    '  // 1. Lock every fragment strictly to its owning 640x360 game pixel cell',
    '  vec2 gamePos = vUv * uSrcSize;',
    '  vec2 cellIdx = floor(gamePos);',
    '  vec2 cellFrac = fract(gamePos);',
    '  vec2 sampleUv = (cellIdx + 0.5) / uSrcSize;',
    '',
    '  // Sample exact game pixel (NEAREST) & convert sRGB -> linear light',
    '  vec3 src = texture2D(uTex, sampleUv).rgb;',
    '  vec3 lin = pow(max(src, vec3(0.0)), vec3(2.2));',
    '  float luma = dot(lin, vec3(0.2126, 0.7152, 0.0722));',
    '',
    '  // Pixel footprint in game-pixel units for moire-free analytical integration',
    '  vec2 hw = 0.5 * (uSrcSize / max(uOutSize, vec2(1.0)));',
    '',
    '  // 2. Discrete [R | G | B] phosphor subpixel bands constrained inside [0, 1]',
    '  // Small dark shadow-mask gaps separate each phosphor and frame every game pixel.',
    '  float covR = bandCov(cellFrac.x, hw.x, 0.03, 0.31);',
    '  float covG = bandCov(cellFrac.x, hw.x, 0.36, 0.64);',
    '  float covB = bandCov(cellFrac.x, hw.x, 0.69, 0.97);',
    '',
    '  // Subtle intra-cell optical phosphor glow for very bright highlights (white text/sky)',
    '  // Saturated R/G/B pixels remain tightly locked inside their matching subpixel.',
    '  float intraBloom = 0.035 + 0.14 * luma * luma;',
    '  vec3 triadMask = mix(vec3(covR, covG, covB), vec3(0.84), intraBloom);',
    '',
    '  // 3. Luminance-modulated electron beam scanline locked 1:1 to each game row',
    '  // Dark pixels have crisp black scanlines; bright pixels bloom fuller vertically.',
    '  float beamHalf = mix(0.26, 0.39, pow(luma, 0.75));',
    '  float beamCenter = 0.40;',
    '  float scanMain = bandCov(cellFrac.y, hw.y, beamCenter - beamHalf, beamCenter + beamHalf);',
    '  float scanCore = bandCov(cellFrac.y, hw.y, beamCenter - 0.16, beamCenter + 0.16);',
    '  float scanFloor = 0.05 + 0.11 * luma;',
    '  float beamY = scanFloor + scanMain * 0.95 + scanCore * 0.18;',
    '',
    '  // Combine pixel linear color strictly through its own RGB phosphor triad & scanline',
    '  vec3 outLin = lin * triadMask * beamY * 3.15;',
    '',
    '  // Gentle CRT corner vignette (keeps HUD corners crisp and readable)',
    '  vec2 vig = vUv * (1.0 - vUv);',
    '  float vigMask = clamp(pow(vig.x * vig.y * 16.0, 0.12), 0.78, 1.0);',
    '  outLin *= vigMask;',
    '',
    '  // Soft phosphor highlight rolloff & linear -> sRGB output',
    '  outLin = outLin / (1.0 + 0.10 * outLin);',
    '  vec3 outSrgb = pow(clamp(outLin, 0.0, 1.0), vec3(1.0 / 2.2));',
    '  gl_FragColor = vec4(outSrgb, 1.0);',
    '}'
  ].join('\n');

  function compileShader(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      if (window.console && console.warn) {
        console.warn('MaxiCart CRT shader compile error:', gl.getShaderInfoLog(sh));
      }
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function CRTDisplay(glCanvas, srcCanvas) {
    this.glCanvas = glCanvas;
    this.srcCanvas = srcCanvas;
    this.gl = null;
    this.program = null;
    this.tex = null;
    this.uSrcSize = null;
    this.uOutSize = null;
    this.supported = false;
    this.enabled = false;
    this._lastW = 0;
    this._lastH = 0;

    if (!glCanvas || !srcCanvas) return;

    var gl = null;
    try {
      gl = glCanvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance'
      }) || glCanvas.getContext('experimental-webgl', { alpha: false, antialias: false });
    } catch (e) {
      gl = null;
    }
    if (!gl) return;

    var vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      if (window.console && console.warn) {
        console.warn('MaxiCart CRT program link error:', gl.getProgramInfoLog(prog));
      }
      return;
    }

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    var aPos = gl.getAttribLocation(prog, 'aPos');
    gl.useProgram(prog);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);

    this.gl = gl;
    this.program = prog;
    this.tex = tex;
    this.uSrcSize = gl.getUniformLocation(prog, 'uSrcSize');
    this.uOutSize = gl.getUniformLocation(prog, 'uOutSize');
    this.supported = true;

    this.resize();
  }

  CRTDisplay.prototype.resize = function () {
    if (!this.supported || !this.glCanvas) return;
    var rect = this.srcCanvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    // Match exact physical display pixels (at least 1920x1080 so 3x3 RGB triads are always crisp)
    var rawW = Math.round((rect.width || 640) * dpr);
    var rawH = Math.round((rect.height || 360) * dpr);
    var targetW = Math.max(1920, Math.min(3840, rawW));
    var targetH = Math.max(1080, Math.min(2160, rawH));

    // If physical display is larger than 1920x1080, match exact physical pixels 1:1;
    // otherwise use exact 1920x1080 (3x3 per 640x360 pixel) so all 3 RGB subpixels exist.
    if (rawW < 1920) {
      targetW = 1920;
      targetH = 1080;
    }

    if (targetW !== this._lastW || targetH !== this._lastH) {
      this._lastW = targetW;
      this._lastH = targetH;
      this.glCanvas.width = targetW;
      this.glCanvas.height = targetH;
      this.gl.viewport(0, 0, targetW, targetH);
    }
  };

  CRTDisplay.prototype.setEnabled = function (on) {
    this.enabled = !!(on && this.supported);
    if (this.glCanvas) {
      this.glCanvas.classList.toggle('hidden', !this.enabled);
    }
    if (this.enabled) {
      this.resize();
    }
  };

  CRTDisplay.prototype.render = function () {
    if (!this.enabled || !this.supported) return;
    var gl = this.gl;
    this.resize();

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.srcCanvas);

    gl.useProgram(this.program);
    gl.uniform2f(this.uSrcSize, this.srcCanvas.width || 640, this.srcCanvas.height || 360);
    gl.uniform2f(this.uOutSize, this._lastW || 1920, this._lastH || 1080);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };

  window.MaxiCart.CRTDisplay = CRTDisplay;
})();
