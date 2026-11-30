import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const R = 3, R_IN = 0.9, COL_X = R + 1.5
const rad = (f) => R - 0.2 - f * (R - 0.2 - R_IN)


export default function DiskScene3D({ path, max, pos, reached, spinning, rpm = 7200, platters = 3 }) {
  const mountRef = useRef(null)
  const api = useRef({})
  const live = useRef({})
  live.current = { pos, reached, spinning, rpm, max }

   useEffect(() => {
    const el = mountRef.current
    const gap = platters === 1 ? 0 : Math.min(1.1, 3.4 / (platters - 1))
    const ys = Array.from({ length: platters }, (_, i) => (i - (platters - 1) / 2) * gap)
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      el.textContent = 'Browser kamu tidak mendukung WebGL. Gunakan tampilan 2D.'
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(6.5, 5, 8)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(1, 0, 0)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.minDistance = 5
    controls.maxDistance = 20
    controls.update()

    // Lighting: realistic 3-point + environment hint
    const ambientLight = new THREE.AmbientLight(0xfff5ee, 0.42)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6)
    keyLight.position.set(5, 12, 7)
    keyLight.castShadow = false
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xcce0ff, 0.5)
    fillLight.position.set(-6, 4, -3)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffeedd, 0.4)
    rimLight.position.set(0, 2, -10)
    scene.add(rimLight)

    // Subtle hemisphere for ambient sky/ground bounce
    const hemi = new THREE.HemisphereLight(0xddeeff, 0x444422, 0.3)
    scene.add(hemi)

    const rotor = new THREE.Group()
    scene.add(rotor)

    // --- Realistic platter: polished chrome mirror ---
    const platterMat = new THREE.MeshStandardMaterial({
      color: 0xd8dfe3,
      metalness: 0.95,
      roughness: 0.08,
      envMapIntensity: 1.4,
    })
    // Generate a simple cube environment map for reflections
    const envScene = new THREE.Scene()
    envScene.background = new THREE.Color(0xc8d4dc)
    // Top = lighter, bottom = darker
    const cubeTarget = new THREE.WebGLCubeRenderTarget(128)
    const cubeCamera = new THREE.CubeCamera(0.1, 100, cubeTarget)
    envScene.add(new THREE.Mesh(
      new THREE.SphereGeometry(40, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xd0dce4,
        side: THREE.BackSide,
      })
    ))
    cubeCamera.update(renderer, envScene)
    platterMat.envMap = cubeTarget.texture

    // Hub: brushed dark steel
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0x50606a,
      metalness: 0.88,
      roughness: 0.28,
    })
    hubMat.envMap = cubeTarget.texture

    // Track rings: subtle grooves etched into platter
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xb8c4cc,
      metalness: 0.8,
      roughness: 0.14,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    })

    // Active sector: glass-like blue highlight
    const sectorMat = new THREE.MeshStandardMaterial({
      color: 0x64b5f6,
      metalness: 0.3,
      roughness: 0.15,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    })

    ys.forEach((y) => {
      const platter = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.08, 96), platterMat)
      platter.position.y = y
      rotor.add(platter)

      // Edge bevel ring
      const bevel = new THREE.Mesh(
        new THREE.TorusGeometry(R, 0.025, 8, 96),
        new THREE.MeshStandardMaterial({ color: 0x9eaab2, metalness: 0.9, roughness: 0.12 })
      )
      bevel.rotation.x = Math.PI / 2
      bevel.position.y = y + 0.04
      rotor.add(bevel)

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(R_IN - 0.15, R_IN - 0.15, 0.12, 48), hubMat)
      hub.position.y = y
      rotor.add(hub)

      // Hub cap highlight
      const hubCap = new THREE.Mesh(
        new THREE.CylinderGeometry(R_IN - 0.3, R_IN - 0.3, 0.13, 48),
        new THREE.MeshStandardMaterial({ color: 0x38505e, metalness: 0.92, roughness: 0.1 })
      )
      hubCap.position.y = y
      rotor.add(hubCap)

      for (let t = 0; t <= 10; t++) {
        const r = rad(t / 10)
        const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.008, r + 0.008, 96), ringMat)
        ring.rotation.x = -Math.PI / 2
        ring.position.y = y + 0.045
        rotor.add(ring)
      }
    
      const sector = new THREE.Mesh(new THREE.RingGeometry(R_IN, R - 0.05, 48, 1, 0, 0.5), sectorMat)
      sector.rotation.x = -Math.PI / 2
      sector.position.y = y + 0.046
      rotor.add(sector)
    })

    // Spindle: dark polished steel
    const spindle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, (platters - 1) * gap + 1.6, 32),
      new THREE.MeshStandardMaterial({ color: 0x263238, metalness: 0.92, roughness: 0.12 })
    )
    rotor.add(spindle)

    // Arm column: brushed aluminum
    const column = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, (platters - 1) * gap + 1.4, 0.62),
      new THREE.MeshStandardMaterial({ color: 0x37474f, metalness: 0.75, roughness: 0.22 })
    )
    column.position.set(COL_X, 0, 0)
    scene.add(column)

    // Arm: sleek steel
    const armMat = new THREE.MeshStandardMaterial({
      color: 0x546e7a,
      metalness: 0.82,
      roughness: 0.18,
    })

    // Read/write head: amber glow
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xf4951b,
      metalness: 0.65,
      roughness: 0.22,
      emissive: 0x9f5a00,
      emissiveIntensity: 0.45,
    })

    const arms = ys.map((y) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.14), armMat)
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.2), headMat)
      scene.add(arm, head)
      return { arm, head, y }
    })

    api.current = { rotor, markers: [], top: ys[ys.length - 1], bottom: ys[0] }

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)

    let raf
    let last = performance.now()
    const loop = (now) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const s = live.current
      if (s.spinning) rotor.rotation.y -= dt * (s.rpm / 7200) * 0.8 * Math.PI * 2

      const hx = rad(s.pos / s.max)
      arms.forEach(({ arm, head, y }) => {
        const len = COL_X - hx
        arm.scale.x = len
        arm.position.set(hx + len / 2, y + 0.16, 0)
        head.position.set(hx, y + 0.1, 0)
      })

      api.current.markers.forEach((m) => {
        const done = m.i <= s.reached
        if (done !== m.done) {
          m.done = done
          m.box.material.color.set(done ? 0x2ecc71 : 0xef5350)
          m.box.material.emissive.set(done ? 0x0d4f26 : 0x661111)
          m.box.material.emissiveIntensity = done ? 0.5 : 0.65
        }
      })
      controls.update()
      renderer.render(scene, camera)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      controls.dispose()
      cubeTarget.dispose()
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
      renderer.dispose()
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
    }
  }, [platters])

  // Pasang request di piringan teratas (kotak merah -> hijau saat dilayani)
  useEffect(() => {
    const { rotor } = api.current
    if (!rotor) return
    const group = new THREE.Group()
    rotor.add(group)
    const markers = []
    path.forEach((p, i) => {
      if (i === 0 || !p.req) return
      const a = (i * 137.5 * Math.PI) / 180
      const r = rad(p.cyl / max)
      const x = r * Math.cos(a), z = r * Math.sin(a)
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.1, 0.17),
        new THREE.MeshStandardMaterial({
          color: 0xef5350,
          metalness: 0.4,
          roughness: 0.35,
          emissive: 0x661111,
          emissiveIntensity: 0.65,
        })
      )
      box.position.set(x, api.current.top + 0.08, z)
      box.rotation.y = -a
      group.add(box)
      // garis putus-putus vertikal = satu silinder menembus semua piringan
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, api.current.top, z), new THREE.Vector3(x, api.current.bottom, z)]),
        new THREE.LineDashedMaterial({ color: 0x78909c, dashSize: 0.1, gapSize: 0.08, linewidth: 1 }))
      line.computeLineDistances()
      group.add(line)
      markers.push({ box, i, done: false })
    })
    api.current.markers = markers
    return () => {
      api.current.markers = []
      rotor.remove(group)
      group.traverse((o) => { o.geometry?.dispose(); o.material?.dispose() })
    }
  }, [path, max, platters])

  return (
    <div className="scene3d-wrap">
      <div ref={mountRef} className="scene3d" />
      <div className="scene3d-hud">Head di silinder {Math.round(pos)}</div>
      <div className="scene3d-hint">Geser = putar kamera · scroll = zoom</div>
      <div className="legend">
        <span><i style={{ background: '#d8dfe3' }} />Platter</span>
        <span><i style={{ background: '#263238' }} />Spindle</span>
        <span><i style={{ background: '#546e7a' }} />Arm</span>
        <span><i style={{ background: '#f4951b' }} />Read-write head</span>
        <span><i style={{ background: '#64b5f6' }} />Sector</span>
        <span><i style={{ background: '#ef5350' }} />Request</span>
        <span><i style={{ background: '#2ecc71' }} />Terlayani</span>
      </div>
    </div>
  )
}
