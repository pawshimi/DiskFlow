import './extras.css'

const SEEK_MS_PER_CYL = 0.1 // asumsi waktu seek tiap silinder (ms)

// Estimasi waktu akses disk dari RPM + total head movement. Ikut berubah saat RPM diganti.
export default function AccessTimeCard({ rpm, total, n }) {
  const latency = (0.5 * 60000) / rpm        // rata-rata rotational latency = setengah putaran
  const seek = total * SEEK_MS_PER_CYL       // total waktu seek
  const rotation = n * latency               // tiap request menunggu rata-rata setengah putaran
  const f = (v) => v.toFixed(2)
  return (
    <div className="at-card">
      <div className="at-title">Estimasi waktu akses disk <span>pada {rpm.toLocaleString('id-ID')} RPM</span></div>
      <div className="at-grid">
        <div><small>Rotational latency rata-rata</small><b>{f(latency)} ms</b><em>½ × 60.000 ÷ {rpm}</em></div>
        <div><small>Total seek time</small><b>{f(seek)} ms</b><em>{total} silinder × 0,1 ms</em></div>
        <div><small>Total waktu rotasi</small><b>{f(rotation)} ms</b><em>{n} request × {f(latency)} ms</em></div>
        <div className="hl"><small>Estimasi total akses</small><b>{f(seek + rotation)} ms</b><em>seek + rotasi</em></div>
      </div>
      <p className="at-note">Asumsi: seek 0,1 ms per silinder, setiap request menunggu rata-rata setengah putaran, waktu transfer data diabaikan.</p>
    </div>
  )
}
