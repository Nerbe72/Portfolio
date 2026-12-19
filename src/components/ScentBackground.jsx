import { useEffect, useRef } from 'react'
import './ScentBackground.css'

const DEFAULT_TINT_A = [0.68, 0.36, 0.28]
const DEFAULT_TINT_B = [0.78, 0.60, 0.42]

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`

const FRAG_SRC = `
  precision highp float;
  varying vec2 v_uv;

  uniform vec2 u_res;
  uniform float u_time;
  uniform vec3 u_tintA;
  uniform vec3 u_tintB;
  uniform float u_intensity;
  uniform float u_contour;
  uniform float u_motes;
  uniform vec4 u_trail[22];
  uniform vec3 u_bloom;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 5; i++) {
      v += amp * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_res.x / max(u_res.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    float t = u_time * 0.14;
    vec2 drift = vec2(sin(t * 0.6) * 0.18, -t * 0.55);

    vec2 q = vec2(
      fbm(p * 2.1 + drift),
      fbm(p * 2.1 + vec2(5.2, 1.3) + drift * 0.8)
    );

    vec2 r = vec2(
      fbm(p * 2.4 + 2.2 * q + vec2(1.7, 9.2) - t * 0.35),
      fbm(p * 2.4 + 2.2 * q + vec2(8.3, 2.8) - t * 0.25)
    );

    float veil = fbm(p * 2.0 + 2.0 * r);

    float ribbon = smoothstep(0.40, 0.86, veil);
    float wisps = smoothstep(0.56, 0.94, length(q) * 0.72 + veil * 0.45);

    vec3 baseCol = vec3(0.168, 0.153, 0.141);
    vec3 deepCol = vec3(0.140, 0.126, 0.116);

    float rightBias = smoothstep(-0.6, 0.9, p.x * 0.8 + p.y * 0.5);
    vec3 scentCol = mix(u_tintB, u_tintA, smoothstep(0.2, 0.85, r.x));

    // 1. Subtler ambient diffusion
    vec3 col = mix(deepCol, baseCol, 0.68 + 0.32 * uv.y);
    col += scentCol * ribbon * (0.085 + 0.08 * rightBias) * u_intensity;
    col += mix(u_tintA, vec3(0.92, 0.87, 0.80), 0.35) * wisps * 0.055 * u_intensity;

    // 1b. Signature detail: whisper-faint silky topographic contour waves on mist crests
    float contourWave = abs(fract(veil * 6.5 - u_time * 0.03) - 0.5);
    float contourLine = smoothstep(0.032, 0.0, contourWave) * smoothstep(0.46, 0.78, veil);
    col += mix(u_tintA, vec3(0.96, 0.90, 0.82), 0.45) * contourLine * 0.085 * u_intensity * u_contour;

    // 1c. Signature detail: ultra-fine floating amber scent/ember motes drifting with the mist
    vec2 moteUV = p * 7.5 + vec2(q.x * 0.65, -u_time * 0.14 + q.y * 0.5);
    vec2 cell = floor(moteUV);
    vec2 local = fract(moteUV) - 0.5;
    float rnd = hash(cell);
    vec2 offset = vec2(hash(cell + 17.3) - 0.5, hash(cell + 31.7) - 0.5) * 0.62;
    float moteDist = length(local - offset);
    float twinkle = 0.5 + 0.5 * sin(u_time * (1.2 + rnd * 1.8) + rnd * 6.2831);
    float mote = smoothstep(0.055, 0.008, moteDist) * step(0.84, rnd) * twinkle;
    col += mix(u_tintB, vec3(0.98, 0.92, 0.82), 0.55) * mote * 0.28 * (0.6 + 0.4 * u_intensity) * u_motes;

    // 2 & 3. Slim, continuous, smoothly fading-in cursor scent ribbon
    float plumeSum = 0.0;
    for (int i = 0; i < 22; i++) {
      vec4 tr = u_trail[i];
      if (tr.z < 3.2 && tr.w > 0.01) {
        vec2 tp = vec2((tr.x - 0.5) * aspect, tr.y - 0.5);
        tp.y += tr.z * 0.036;
        vec2 warpedDelta = (p - tp) + (q - 0.5) * (0.08 + tr.z * 0.06);
        // Balanced airy ribbon radius, expanding softly as it dissipates
        float rad = 0.068 + tr.z * 0.075;
        // Smooth fade-in (attack) + gentle exponential decay = zero staccato popping
        float attack = smoothstep(0.0, 0.38, tr.z);
        float decay = exp(-tr.z * 1.35);
        float fade = attack * decay * tr.w;
        float glow = exp(-dot(warpedDelta, warpedDelta) / (rad * rad));
        plumeSum += glow * fade;
      }
    }
    col += mix(u_tintA, vec3(0.95, 0.89, 0.80), 0.25) * min(plumeSum, 1.05) * 0.17 * u_intensity;

    // Soft click bloom (also smoothly fades in)
    if (u_bloom.z < 4.5) {
      vec2 bp = vec2((u_bloom.x - 0.5) * aspect, u_bloom.y - 0.5);
      vec2 bd = (p - bp) + (r - 0.5) * (0.14 * u_bloom.z);
      float dist = length(bd);
      float waveR = u_bloom.z * 0.22;
      float ring = exp(-pow((dist - waveR) / (0.08 + u_bloom.z * 0.05), 2.0));
      float core = exp(-dist * dist / (0.03 + u_bloom.z * 0.07));
      float bAttack = smoothstep(0.0, 0.25, u_bloom.z);
      float bFade = bAttack * exp(-u_bloom.z * 1.05);
      col += mix(u_tintB, vec3(0.96, 0.91, 0.84), 0.4) * (ring * 0.15 + core * 0.11) * bFade * u_intensity;
    }

    float g = (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.012;
    col += g;

    gl_FragColor = vec4(col, 1.0);
  }
`

export default function ScentBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const compile = (type, src) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      return shader
    }

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC)
    const prog = gl.createProgram()
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      canvas.hidden = true
      return
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )
    const posLoc = gl.getAttribLocation(prog, 'a_pos')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'u_res')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uTintA = gl.getUniformLocation(prog, 'u_tintA')
    const uTintB = gl.getUniformLocation(prog, 'u_tintB')
    const uInt = gl.getUniformLocation(prog, 'u_intensity')
    const uContour = gl.getUniformLocation(prog, 'u_contour')
    const uMotes = gl.getUniformLocation(prog, 'u_motes')
    const uTrail = gl.getUniformLocation(prog, 'u_trail')
    const uBloom = gl.getUniformLocation(prog, 'u_bloom')

    const MAX_TRAIL = 22
    const trail = Array.from({ length: MAX_TRAIL }, () => ({
      x: 0.65,
      y: 0.35,
      age: 10.0,
      strength: 0.0,
    }))
    let trailHead = 0
    let lastTrailTime = 0
    let lastEmitX = -1
    let lastEmitY = -1

    const rawMouse = { x: 0.5, y: 0.5, active: false }
    const smoothMouse = { x: 0.5, y: 0.5, initialized: false }

    const bloom = { x: 0.72, y: 0.32, age: 10.0 }
    let savedA = DEFAULT_TINT_A
    let savedB = DEFAULT_TINT_B
    let targetTintA = [...DEFAULT_TINT_A]
    let targetTintB = [...DEFAULT_TINT_B]
    const curTintA = [...DEFAULT_TINT_A]
    const curTintB = [...DEFAULT_TINT_B]
    let targetIntensity = 0.52
    let curIntensity = 0.52
    let targetContour = 1.0
    let curContour = 1.0
    let targetMotes = 1.0
    let curMotes = 1.0

    const pushTrail = (nx, ny, strength = 0.55) => {
      trail[trailHead] = { x: nx, y: ny, age: 0.0, strength }
      trailHead = (trailHead + 1) % MAX_TRAIL
    }

    const spritzCenter = () => {
      bloom.x = 0.68 + (Math.random() - 0.5) * 0.18
      bloom.y = 0.58 + (Math.random() - 0.5) * 0.16
      bloom.age = 0.0
      pushTrail(bloom.x, bloom.y, 0.9)
    }

    const onResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth<760 ? 1 : 1.5)
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr))
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }

    const onMouseMove = (e) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1)
      const ny = 1.0 - e.clientY / Math.max(window.innerHeight, 1)
      rawMouse.x = nx
      rawMouse.y = ny
      rawMouse.active = true
      if (!smoothMouse.initialized) {
        smoothMouse.x = nx
        smoothMouse.y = ny
        smoothMouse.initialized = true
        lastEmitX = nx
        lastEmitY = ny
      }
    }

    const onMouseLeave = () => {
      rawMouse.active = false
    }

    const onClick = (e) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1)
      const ny = 1.0 - e.clientY / Math.max(window.innerHeight, 1)
      bloom.x = nx
      bloom.y = ny
      bloom.age = 0.0
      pushTrail(nx, ny, 0.95)
    }

    const onMood = (e) => {
      targetTintA = e.detail?.tintA ?? savedA
      targetTintB = e.detail?.tintB ?? savedB
    }

    const onIntensity = (e) => {
      targetIntensity = e.detail?.mode === 'rich' ? 0.95 : 0.52
    }

    const onSpritz = () => spritzCenter()

    const onBlend = (e) => {
      const b = e.detail
      if (!b) {
        targetTintA = savedA = DEFAULT_TINT_A
        targetTintB = savedB = DEFAULT_TINT_B
        targetIntensity = 0.52
        targetContour = 1
        targetMotes = 1
        return
      }
      if (b.tintA) targetTintA = savedA = [...b.tintA]
      if (b.tintB) targetTintB = savedB = [...b.tintB]
      if (typeof b.intensity === 'number') targetIntensity = b.intensity
      if (typeof b.contour === 'number') targetContour = b.contour
      if (typeof b.motes === 'number') targetMotes = b.motes
    }

    window.addEventListener('resize', onResize)
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseleave', onMouseLeave)
    window.addEventListener('click', onClick, { passive: true })
    window.addEventListener('scent:mood', onMood)
    window.addEventListener('scent:intensity', onIntensity)
    window.addEventListener('scent:spritz', onSpritz)
    window.addEventListener('scent:blend', onBlend)
    onResize()

    const initialBloomTimer = setTimeout(spritzCenter, 450)

    let rafId = 0
    let prev = performance.now()
    let elapsed = 0
    const flatTrail = new Float32Array(MAX_TRAIL * 4)

    const loop = (now) => {
      if(document.hidden || (window.innerWidth < 760 && now-prev<32)){
        rafId=requestAnimationFrame(loop)
        return
      }
      const dt = Math.min((now - prev) / 1000, 0.05)
      prev = now
      elapsed += dt

      // Smoothly glide cursor follower and emit slim, continuous trail nodes
      if (smoothMouse.initialized) {
        const lerp = Math.min(1, dt * 8.5)
        smoothMouse.x += (rawMouse.x - smoothMouse.x) * lerp
        smoothMouse.y += (rawMouse.y - smoothMouse.y) * lerp

        const moved = Math.hypot(smoothMouse.x - lastEmitX, smoothMouse.y - lastEmitY)
        if (rawMouse.active && moved > 0.012 && now - lastTrailTime > 28) {
          pushTrail(smoothMouse.x, smoothMouse.y, 0.52)
          lastEmitX = smoothMouse.x
          lastEmitY = smoothMouse.y
          lastTrailTime = now
        }
      }

      for (let k = 0; k < 3; k++) {
        curTintA[k] += (targetTintA[k] - curTintA[k]) * 0.1
        curTintB[k] += (targetTintB[k] - curTintB[k]) * 0.1
      }
      curIntensity += (targetIntensity - curIntensity) * 0.1
      curContour += (targetContour - curContour) * 0.1
      curMotes += (targetMotes - curMotes) * 0.1

      for (let i = 0; i < MAX_TRAIL; i++) {
        trail[i].age += dt
        flatTrail[i * 4 + 0] = trail[i].x
        flatTrail[i * 4 + 1] = trail[i].y
        flatTrail[i * 4 + 2] = trail[i].age
        flatTrail[i * 4 + 3] = trail[i].strength
      }
      bloom.age += dt

      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, elapsed)
      gl.uniform3fv(uTintA, curTintA)
      gl.uniform3fv(uTintB, curTintB)
      gl.uniform1f(uInt, curIntensity)
      gl.uniform1f(uContour, curContour)
      gl.uniform1f(uMotes, curMotes)
      gl.uniform4fv(uTrail, flatTrail)
      gl.uniform3f(uBloom, bloom.x, bloom.y, bloom.age)

      gl.drawArrays(gl.TRIANGLES, 0, 6)
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(initialBloomTimer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      window.removeEventListener('click', onClick)
      window.removeEventListener('scent:mood', onMood)
      window.removeEventListener('scent:intensity', onIntensity)
      window.removeEventListener('scent:spritz', onSpritz)
      window.removeEventListener('scent:blend', onBlend)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <div className="scent-bg-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="scent-bg-canvas" />
      <div className="scent-bg-vignette" />
      <div className="scent-bg-frame" />
    </div>
  )
}
