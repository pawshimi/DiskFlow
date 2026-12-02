import { useState } from 'react'
import Icon from './Icon.jsx'
import DiskScene from './DiskScene.jsx'
import DiskScene3D from './DiskScene3D.jsx'
import AccessTimeCard from './AccessTimeCard.jsx'
import { EraPicker, EraInfo } from './EraPanel.jsx'
import { ERAS } from './eras.js'
import { totalMovement } from './utils.js'

// Tampilan animasi: kartu estimasi waktu akses (mengikuti RPM), lalu 3D (pilih zaman) atau 2D berlabel
export default function DiskView({ overlay, rpm, ...scene }) {
  const [mode, setMode] = useState('3d')
  const [eraId, setEraId] = useState('sekarang-desktop')
  const era = ERAS.find((e) => e.id === eraId)
  const total = totalMovement(scene.path)
  const n = scene.path.filter((p, i) => i > 0 && p.req).length
  return (
    <div>
      <AccessTimeCard rpm={rpm} total={total} n={n} />
      <div className="view-switch">
        <button className={mode === '3d' ? 'on' : ''} onClick={() => setMode('3d')}><Icon name="cube" /> Tampilan 3D</button>
        <button className={mode === '2d' ? 'on' : ''} onClick={() => setMode('2d')}><Icon name="flat" /> 2D + label algoritma</button>
      </div>
      {mode === '3d' && <EraPicker eraId={eraId} setEraId={setEraId} />}
      {mode === '3d'
        ? <DiskScene3D {...scene} rpm={rpm} platters={era.visual} />
        : <DiskScene {...scene} overlay={overlay} />}
      {mode === '3d' && <EraInfo era={era} />}
    </div>
  )
}
