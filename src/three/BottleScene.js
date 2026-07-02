import * as THREE from 'three'

// Three r128 scene for the pinned scent-morph section: a faceted crystal
// flacon that spins with scroll while its liquid, label, glow and caustics
// crossfade through the four scents. Everything is a deterministic function
// of setProgress(p) so scrubbing backwards stays in sync.
//
// r128 notes, learned the hard way in this scene:
// - `transmission` samples a scene-behind buffer an alpha canvas doesn't
//   provide → transmissive surfaces render black.
// - a PMREM envMap on lit materials also renders black here → no envMap at
//   all; the crystal look comes from a multi-light rig + flat-shaded facets.

function makeLabelTexture(scent) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 640
  const g = c.getContext('2d')
  g.clearRect(0, 0, c.width, c.height)

  // plate
  const pad = 26
  g.fillStyle = scent.labelBg
  g.fillRect(pad, pad, c.width - pad * 2, c.height - pad * 2)
  g.strokeStyle = scent.accent
  g.globalAlpha = 0.9
  g.lineWidth = 3
  g.strokeRect(pad + 8, pad + 8, c.width - (pad + 8) * 2, c.height - (pad + 8) * 2)
  g.globalAlpha = 1

  g.textAlign = 'center'
  g.fillStyle = scent.labelInk

  g.font = '400 34px Jost, sans-serif'
  if ('letterSpacing' in g) g.letterSpacing = '10px'
  g.fillText(`№ ${scent.number}`, c.width / 2, 130)

  g.font = '500 118px "Cormorant Garamond", Georgia, serif'
  if ('letterSpacing' in g) g.letterSpacing = '6px'
  g.fillText(scent.name.toUpperCase(), c.width / 2, 360)

  // rule
  g.strokeStyle = scent.labelInk
  g.globalAlpha = 0.55
  g.lineWidth = 2
  g.beginPath()
  g.moveTo(c.width / 2 - 90, 420)
  g.lineTo(c.width / 2 + 90, 420)
  g.stroke()
  g.globalAlpha = 1

  g.font = '300 30px Jost, sans-serif'
  if ('letterSpacing' in g) g.letterSpacing = '12px'
  g.fillText('LUMIÈRE', c.width / 2, 500)
  g.font = '300 22px Jost, sans-serif'
  g.fillText('PARIS', c.width / 2, 548)

  const tex = new THREE.CanvasTexture(c)
  tex.anisotropy = 8
  tex.encoding = THREE.sRGBEncoding
  return tex
}

// r128 treats hex material colors as linear while the renderer outputs sRGB —
// convert every authored color or the whole scene renders gamma-lifted.
const srgb = (hex) => new THREE.Color(hex).convertSRGBToLinear()

function makeCausticTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.clearRect(0, 0, 512, 512)
  g.strokeStyle = 'rgba(255,244,214,0.5)'
  g.shadowColor = 'rgba(255,244,214,0.9)'
  g.shadowBlur = 6
  let seed = 7
  const rnd = () => {
    // deterministic LCG so the texture is stable across mounts
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 46; i++) {
    g.lineWidth = 1 + rnd() * 2.4
    g.globalAlpha = 0.25 + rnd() * 0.5
    const x = rnd() * 512
    const y = rnd() * 512
    const r = 30 + rnd() * 90
    g.beginPath()
    g.arc(x, y, r, rnd() * Math.PI * 2, rnd() * Math.PI * 1.4)
    g.stroke()
  }
  g.globalAlpha = 1
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

function makeGlowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, 'rgba(255,255,255,0.85)')
  grad.addColorStop(0.4, 'rgba(255,255,255,0.28)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export class BottleScene {
  constructor(canvas, { scents, onScent } = {}) {
    this.canvas = canvas
    this.scents = scents
    this.onScent = onScent
    this.progress = 0
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 }
    this.running = false
    this.raf = 0
    this.currentSegment = -1
    this.dominant = -1

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputEncoding = THREE.sRGBEncoding
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    this.renderer = renderer

    const scene = new THREE.Scene()
    this.scene = scene
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 2.15, 10.6)
    camera.lookAt(0, 1.32, 0)
    this.camera = camera

    // ---- bottle group ----
    const group = new THREE.Group()
    scene.add(group)
    this.group = group

    const bodyPts = [
      [0.0, 0.0], [0.58, 0.0], [0.76, 0.05], [0.85, 0.3], [0.88, 0.95], [0.87, 1.55],
      [0.8, 1.95], [0.62, 2.14], [0.34, 2.24], [0.27, 2.36], [0.26, 2.62], [0.3, 2.66], [0.0, 2.66],
    ].map(([x, y]) => new THREE.Vector2(x, y))

    // bake an elliptical cross-section — a decanter, not a barrel
    const OVAL = 0.62
    const glassGeo = new THREE.LatheGeometry(bodyPts, 12)
    glassGeo.scale(1, 1, OVAL)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: srgb(0xf4efe4),
      metalness: 0,
      roughness: 0.08,
      transparent: true,
      opacity: 0.22,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
      flatShading: true,
      depthWrite: false,
    })
    const glass = new THREE.Mesh(glassGeo, glassMat)
    glass.renderOrder = 3
    group.add(glass)

    const liquidPts = [
      [0.0, 0.05], [0.5, 0.05], [0.67, 0.1], [0.75, 0.32], [0.78, 0.92], [0.77, 1.45],
      [0.7, 1.78], [0.5, 1.9], [0.0, 1.9],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    const liquidMat = new THREE.MeshStandardMaterial({
      color: srgb(scents[0].liquid),
      metalness: 0,
      roughness: 0.24,
      emissive: srgb(scents[0].glow),
      emissiveIntensity: 0.5,
    })
    const liquidGeo = new THREE.LatheGeometry(liquidPts, 48)
    liquidGeo.scale(1, 1, OVAL)
    const liquid = new THREE.Mesh(liquidGeo, liquidMat)
    liquid.renderOrder = 1
    group.add(liquid)
    this.liquidMat = liquidMat

    // labels ×2 for crossfade — attached to the bottle so they spin with it;
    // crossfades peak at full turns, exactly when the label faces front again
    const labelGeo = new THREE.CylinderGeometry(0.92, 0.92, 1.02, 32, 1, true, -0.62, 1.24)
    labelGeo.scale(1, 1, OVAL)
    const mkLabel = () => {
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      const mesh = new THREE.Mesh(labelGeo, mat)
      mesh.position.y = 1.02
      mesh.renderOrder = 2
      group.add(mesh)
      return mesh
    }
    this.labelA = mkLabel()
    this.labelB = mkLabel()
    this.labelTextures = scents.map(() => null) // built lazily (fonts must load first)

    // stopper: faceted crystal gem + gold collar
    const gem = new THREE.Mesh(new THREE.IcosahedronGeometry(0.33, 0), glassMat.clone())
    gem.material.opacity = 0.6
    gem.material.depthWrite = true
    gem.position.y = 2.98
    gem.scale.set(1, 1.3, 0.8)
    gem.renderOrder = 3
    group.add(gem)
    this.gem = gem
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.31, 0.14, 24),
      // metals need an envmap to read — fake gilt with part-metalness instead
      new THREE.MeshStandardMaterial({ color: srgb(0xd9b34a), metalness: 0.5, roughness: 0.3 }),
    )
    collar.position.y = 2.68
    group.add(collar)

    // ---- environment dressing (not in the spin group) ----
    const causticTex = makeCausticTexture()
    causticTex.repeat.set(2, 2)
    const mkCaustic = (scale, opacity) => {
      const mat = new THREE.MeshBasicMaterial({
        map: causticTex,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        color: srgb(scents[0].accent),
      })
      const m = new THREE.Mesh(new THREE.CircleGeometry(2.7, 48), mat)
      m.rotation.x = -Math.PI / 2
      m.position.y = 0.015
      m.scale.setScalar(scale)
      scene.add(m)
      return m
    }
    this.caustic1 = mkCaustic(1, 0.14)
    this.caustic2 = mkCaustic(1.4, 0.07)

    const glowMat = new THREE.SpriteMaterial({
      map: makeGlowTexture(),
      color: srgb(scents[0].glow),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const glow = new THREE.Sprite(glowMat)
    glow.position.set(0, 1.35, -1.8)
    glow.scale.setScalar(8)
    scene.add(glow)
    this.glowMat = glowMat

    // drifting gold dust
    const N = 130
    const pos = new Float32Array(N * 3)
    this.dustSpeed = new Float32Array(N)
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 7
      pos[i * 3 + 1] = Math.random() * 4.6
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.5
      this.dustSpeed[i] = 0.0012 + Math.random() * 0.003
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    const dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        map: makeGlowTexture(),
        color: 0xe8c877,
        size: 0.055,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    scene.add(dust)
    this.dust = dust

    // lights (env map carries most of it)
    scene.add(new THREE.AmbientLight(0xfff4e0, 0.18))
    this.key = new THREE.PointLight(0xffe8c4, 0.75, 50)
    this.key.position.set(3, 4, 4.5)
    scene.add(this.key)
    const rim = new THREE.DirectionalLight(0x9db8ff, 0.35)
    rim.position.set(-4, 3, -5)
    scene.add(rim)
    const front = new THREE.DirectionalLight(0xfff6e4, 0.2)
    front.position.set(0, 2, 8)
    scene.add(front)
    const kick = new THREE.PointLight(0xffd9a0, 0.3, 30)
    kick.position.set(-3.5, 1.2, 3)
    scene.add(kick)

    // label text uses webfonts — build textures once they're ready
    this._colA = new THREE.Color()
    this._colB = new THREE.Color()
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (this.disposed) return
        this.labelTextures = this.scents.map((s) => makeLabelTexture(s))
        this.currentSegment = -1
        this.setProgress(this.progress)
      })
    } else {
      this.labelTextures = this.scents.map((s) => makeLabelTexture(s))
    }

    this.setProgress(0)
    this.renderOnce()
  }

  setSize(w, h) {
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderOnce()
  }

  setMouse(x, y) {
    this.mouse.x = x
    this.mouse.y = y
  }

  // p in [0,1] across the pinned section → 3 full turns, noir→blanc→rouge→azur
  setProgress(p) {
    this.progress = p
    const f = Math.min(Math.max(p, 0), 1) * 3
    const seg = Math.min(Math.floor(f), 2)
    const local = f - seg
    // crossfade in the final quarter of each turn
    const blend = THREE.MathUtils.smoothstep(local, 0.75, 1)

    this.group.rotation.y = f * Math.PI * 2

    const a = this.scents[seg]
    const b = this.scents[Math.min(seg + 1, 3)]
    const mix = (ca, cb) =>
      this._colA.set(ca).convertSRGBToLinear().lerp(this._colB.set(cb).convertSRGBToLinear(), blend)
    this.liquidMat.color.copy(mix(a.liquid, b.liquid))
    this.liquidMat.emissive.copy(mix(a.glow, b.glow))
    this.glowMat.color.copy(mix(a.glow, b.glow))
    this.caustic1.material.color.copy(mix(a.accent, b.accent))
    this.caustic2.material.color.copy(this.caustic1.material.color)

    if (seg !== this.currentSegment && this.labelTextures[0]) {
      this.currentSegment = seg
      this.labelA.material.map = this.labelTextures[seg]
      this.labelB.material.map = this.labelTextures[Math.min(seg + 1, 3)]
      this.labelA.material.needsUpdate = true
      this.labelB.material.needsUpdate = true
    }
    this.labelA.material.opacity = 1 - blend
    this.labelB.material.opacity = blend

    const dominant = blend < 0.5 ? seg : Math.min(seg + 1, 3)
    if (dominant !== this.dominant) {
      this.dominant = dominant
      this.onScent?.(dominant)
    }

    // scrub must repaint even when the rAF loop is off (hidden-tab gotcha)
    if (!this.running) this.renderOnce()
  }

  renderOnce() {
    this.renderer.render(this.scene, this.camera)
  }

  tick = (t) => {
    this.raf = requestAnimationFrame(this.tick)
    const m = this.mouse
    m.sx += (m.x - m.sx) * 0.06
    m.sy += (m.y - m.sy) * 0.06

    // mouse: subtle tilt + light follows cursor
    this.group.rotation.x = m.sy * 0.1
    this.group.rotation.z = m.sx * -0.03
    this.group.position.x = m.sx * 0.18
    this.key.position.x = 3 + m.sx * 2.6
    this.key.position.y = 4 - m.sy * 2

    // idle life
    this.group.position.y = Math.sin(t * 0.0009) * 0.05
    this.gem.rotation.y = t * 0.0003
    this.caustic1.rotation.z = t * 0.00005
    this.caustic2.rotation.z = -t * 0.000034

    const posAttr = this.dust.geometry.attributes.position
    for (let i = 0; i < this.dustSpeed.length; i++) {
      let y = posAttr.getY(i) + this.dustSpeed[i]
      if (y > 4.8) y = -0.2
      posAttr.setY(i, y)
    }
    posAttr.needsUpdate = true

    this.renderer.render(this.scene, this.camera)
  }

  setActive(v) {
    if (v && !this.running) {
      this.running = true
      this.raf = requestAnimationFrame(this.tick)
    } else if (!v && this.running) {
      this.running = false
      cancelAnimationFrame(this.raf)
    }
  }

  dispose() {
    this.disposed = true
    this.setActive(false)
    this.scene.traverse((o) => {
      o.geometry?.dispose?.()
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach((m) => {
        if (!m) return
        m.map?.dispose?.()
        m.dispose?.()
      })
    })
    this.labelTextures.forEach((t) => t?.dispose?.())
    this.renderer.dispose()
  }
}
