import { useEffect, useRef, useState } from 'react'
import { HERO_PHOTO, sceneDataUrl } from './heroScene.js'

/*
  WebGL「茶漬暈染」
  - 米紙畫面上，游標經過處像茶水滴在紙上暈開，底下的關西畫面浮現；停下後慢慢淡去。
  - 手機：手指點按或滑過的地方暈開，另外每隔幾秒自動滴一滴（2026-12-17 起手機也開啟）。
  - 舊電腦、prefers-reduced-motion、WebGL 失敗 → 改為靜態圖。
*/

function shouldUseStatic() {
  if (typeof window === 'undefined') return true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true
  return false
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// 先試團隊照片，沒有就用手繪場景
async function loadHeroImage() {
  try {
    return await loadImage(import.meta.env.BASE_URL + HERO_PHOTO)
  } catch {
    return loadImage(sceneDataUrl())
  }
}

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main(){ uv = p*0.5+0.5; gl_Position = vec4(p,0.,1.); }`

const NOISE = `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y);
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }`

// 遮罩更新：擴散、淡去、在游標處加一滴
const UPDATE = `
precision highp float;
varying vec2 uv;
uniform sampler2D prev;
uniform vec2 px;
uniform vec2 mouse;
uniform vec2 aspect;
uniform float strength;
uniform float radius;
uniform float time;
${NOISE}
void main(){
  float c = texture2D(prev, uv).r;
  float n = texture2D(prev, uv+vec2(px.x,0.)).r + texture2D(prev, uv-vec2(px.x,0.)).r
          + texture2D(prev, uv+vec2(0.,px.y)).r + texture2D(prev, uv-vec2(0.,px.y)).r;
  // 像水滲進紙纖維：往鄰近擴散，帶一點紙紋的不均勻
  float fiber = fbm(uv*vec2(60.,40.));
  float m = mix(c, max(c, n*0.25), 0.55*fiber);
  m = max(m*0.988 - 0.0025, 0.);
  vec2 d = (uv-mouse)*aspect;
  float edge = fbm(uv*9. + time*0.05)*0.6;
  float drop = 1. - smoothstep(radius*(0.25+edge*0.5), radius*(1.+edge), length(d));
  m = min(1., m + drop*strength);
  gl_FragColor = vec4(m,m,m,1.);
}`

const DISPLAY = `
precision highp float;
varying vec2 uv;
uniform sampler2D mask;
uniform sampler2D photoTex;
uniform vec2 photoScale;
uniform float time;
${NOISE}
void main(){
  vec3 paper = vec3(1.0, 0.976, 0.941);
  float grain = fbm(uv*vec2(420.,260.))*0.035 + fbm(uv*vec2(8.,5.))*0.03;
  paper -= grain;

  float m = texture2D(mask, uv).r;
  float wob = (fbm(uv*14. + vec2(time*0.02, 0.)) - 0.5) * 0.28;
  float mm = m + wob*smoothstep(0.02, 0.3, m);
  float reveal = smoothstep(0.22, 0.6, mm);

  vec2 puv = (uv-0.5)*photoScale+0.5;
  vec3 photo = texture2D(photoTex, vec2(puv.x, 1.-puv.y)).rgb;
  // 暖色、偏舊照片的色調
  float l = dot(photo, vec3(0.299,0.587,0.114));
  photo = mix(photo, vec3(l)*vec3(1.08,0.98,0.84), 0.22);
  photo = mix(photo, paper, (1.-reveal)*0.2);

  // 茶漬邊緣的深色圈：水乾時色素集中在邊緣
  float ring = smoothstep(0.12, 0.24, mm) - smoothstep(0.26, 0.42, mm);
  vec3 tea = vec3(0.69, 0.48, 0.25);
  vec3 col = mix(paper, tea, smoothstep(0.04, 0.3, mm)*0.18);
  col = mix(col, tea*0.9, ring*0.42);
  col = mix(col, photo, reveal);
  gl_FragColor = vec4(col, 1.);
}`

function compile(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
  return s
}

function program(gl, fs) {
  const p = gl.createProgram()
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VERT))
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs))
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
  return p
}

function makeTarget(gl, w, h) {
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const fb = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  return { tex, fb, w, h }
}

function startWebGL(canvas, img) {
  const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: false })
  if (!gl) throw new Error('no webgl')

  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

  const upd = program(gl, UPDATE)
  const disp = program(gl, DISPLAY)

  const photo = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, photo)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  let targets = []
  let W = 0, H = 0
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    W = Math.max(2, Math.round(canvas.clientWidth * dpr))
    H = Math.max(2, Math.round(canvas.clientHeight * dpr))
    canvas.width = W
    canvas.height = H
    const mw = Math.round(W / 3), mh = Math.round(H / 3)
    targets.forEach((t) => { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb) })
    targets = [makeTarget(gl, mw, mh), makeTarget(gl, mw, mh)]
  }
  resize()

  const mouse = { x: -10, y: -10, px: -10, py: -10, active: false, moved: 0 }
  const rectOf = () => canvas.getBoundingClientRect()
  function onMove(e) {
    const r = rectOf()
    mouse.x = (e.clientX - r.left) / r.width
    mouse.y = 1 - (e.clientY - r.top) / r.height
    mouse.active = true
  }
  // 觸控：手指點下或滑動（含捲動中）都算，點一下會留一滴
  const isTouch = window.matchMedia('(pointer: coarse)').matches
  let tap = null
  function toLocal(t) {
    const r = rectOf()
    return { x: (t.clientX - r.left) / r.width, y: 1 - (t.clientY - r.top) / r.height }
  }
  function onTouchStart(e) {
    const t = e.touches[0]
    if (!t) return
    const p = toLocal(t)
    if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) return
    mouse.x = mouse.px = p.x; mouse.y = mouse.py = p.y
    mouse.active = true
    tap = { x: p.x, y: p.y, until: performance.now() + 360 }
  }
  function onTouchMove(e) {
    const t = e.touches[0]
    if (!t) return
    const p = toLocal(t)
    mouse.x = p.x; mouse.y = p.y
    mouse.active = true
  }
  function onTouchEnd() { mouse.active = false; mouse.px = -10 }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('touchstart', onTouchStart, { passive: true })
  window.addEventListener('touchmove', onTouchMove, { passive: true })
  window.addEventListener('touchend', onTouchEnd, { passive: true })
  window.addEventListener('resize', resize)

  // 手機沒有游標：每隔幾秒在畫面上隨機滴一滴，讓效果自己慢慢浮現
  let nextAuto = isTouch ? 2200 : Infinity
  let auto = null

  // 開場自動滴幾滴，提示可以互動
  const intro = [
    { t: 700, x: 0.12, y: 0.3 },
    { t: 1300, x: 0.9, y: 0.82 },
  ]
  const t0 = performance.now()

  let raf = 0
  let cur = 0
  function bindQuad(p) {
    const loc = gl.getAttribLocation(p, 'p')
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  }

  function frame(now) {
    const time = (now - t0) / 1000
    const a = targets[cur], b = targets[1 - cur]

    // 計算這一滴的位置與強度
    let mx = -10, my = -10, strength = 0, radius = 0.05
    const dx = mouse.x - mouse.px, dy = mouse.y - mouse.py
    const speed = Math.hypot(dx, dy)
    if (mouse.active && mouse.px > -5 && speed > 0.0005) {
      mx = mouse.x; my = mouse.y
      strength = Math.min(0.5, 0.09 + speed * 10)
      radius = 0.055 + Math.min(0.05, speed * 0.6)
    }
    mouse.px = mouse.x; mouse.py = mouse.y
    const elapsed = now - t0
    for (const d of intro) {
      if (elapsed > d.t && elapsed < d.t + 420) {
        mx = d.x; my = d.y
        strength = 0.12
        radius = isTouch ? 0.13 : 0.09
      }
    }
    if (elapsed > nextAuto) {
      // 窄螢幕上半部被大照片蓋住，自動滴在下半部看得到的紙面
      const narrow = W / H < 0.8
      auto = { x: 0.12 + Math.random() * 0.76, y: narrow ? 0.08 + Math.random() * 0.4 : 0.15 + Math.random() * 0.7, until: elapsed + 480 }
      nextAuto = elapsed + 2600 + Math.random() * 1800
    }
    if (auto && elapsed < auto.until && strength === 0) {
      mx = auto.x; my = auto.y; strength = 0.11; radius = 0.12
    }
    if (tap && now < tap.until) {
      mx = tap.x; my = tap.y; strength = 0.16; radius = 0.11
    }

    // 更新遮罩
    gl.useProgram(upd)
    bindQuad(upd)
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb)
    gl.viewport(0, 0, b.w, b.h)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, a.tex)
    gl.uniform1i(gl.getUniformLocation(upd, 'prev'), 0)
    gl.uniform2f(gl.getUniformLocation(upd, 'px'), 1 / b.w, 1 / b.h)
    gl.uniform2f(gl.getUniformLocation(upd, 'mouse'), mx, my)
    gl.uniform2f(gl.getUniformLocation(upd, 'aspect'), W / H, 1)
    gl.uniform1f(gl.getUniformLocation(upd, 'strength'), strength)
    gl.uniform1f(gl.getUniformLocation(upd, 'radius'), radius)
    gl.uniform1f(gl.getUniformLocation(upd, 'time'), time)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    cur = 1 - cur

    // 畫到畫面
    gl.useProgram(disp)
    bindQuad(disp)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, W, H)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, b.tex)
    gl.uniform1i(gl.getUniformLocation(disp, 'mask'), 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, photo)
    gl.uniform1i(gl.getUniformLocation(disp, 'photoTex'), 1)
    // 照片 cover 填滿
    const ia = img.width / img.height, ca = W / H
    gl.uniform2f(gl.getUniformLocation(disp, 'photoScale'), ca > ia ? 1 : ca / ia, ca > ia ? ia / ca : 1)
    gl.uniform1f(gl.getUniformLocation(disp, 'time'), time)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    raf = requestAnimationFrame(frame)
  }

  // 畫面不在視窗內時暫停，省電
  let visible = true
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visible) { visible = true; raf = requestAnimationFrame(frame) }
    else if (!e.isIntersecting && visible) { visible = false; cancelAnimationFrame(raf) }
  })
  io.observe(canvas)
  raf = requestAnimationFrame(frame)

  return () => {
    cancelAnimationFrame(raf)
    io.disconnect()
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    window.removeEventListener('resize', resize)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}

export default function TeaStainHero({ className = '' }) {
  const canvasRef = useRef(null)
  const [mode, setMode] = useState(() => (shouldUseStatic() ? 'static' : 'webgl'))
  useEffect(() => {
    if (mode !== 'webgl') return
    let stop = () => {}
    let cancelled = false
    loadHeroImage()
      .then((img) => {
        if (cancelled) return
        try {
          stop = startWebGL(canvasRef.current, img)
        } catch (err) {
          console.warn('WebGL 初始化失敗，改用靜態圖', err)
          setMode('static')
        }
      })
      .catch(() => setMode('static'))
    return () => { cancelled = true; stop() }
  }, [mode])

  // 靜態模式：只留紙面（主視覺照片由首頁另外放）
  if (mode === 'static') return null
  return <canvas ref={canvasRef} className={`teastain ${className}`} aria-hidden="true" />
}
