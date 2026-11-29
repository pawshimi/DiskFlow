import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../../share/Icon.jsx'
import InputForm from '../../share/InputForm.jsx'
import DiskChart from '../../share/DiskChart.jsx'
import { COLORS, DEFAULTS, parseInputs, totalMovement } from '../../share/utils.js'
import { fcfs } from '../FCFS/fcfs.js'
import { sstf } from '../SSTF/sstf.js'
import { scan } from '../SCAN/scan.js'

const ALGOS = { FCFS: fcfs, SSTF: sstf, SCAN: scan }
const MENU = [
  ['/fcfs', 'queue', 'FCFS', 'First Come First Served: yang datang duluan dilayani duluan.'],
  ['/sstf', 'target', 'SSTF', 'Shortest Seek Time First: selalu pilih request terdekat dari head.'],
  ['/scan', 'sweep', 'SCAN', 'Head menyapu ke satu ujung disk seperti lift, lalu berbalik arah.'],
]

// Gambar stiker maskot dari public/images/hero-mascot.png (path menyesuaikan base Vite)
const MASCOT_SRC = `${import.meta.env.BASE_URL}images/hero-mascot.png`

// Maskot: melayang halus, miring mengikuti kursor, dan membal saat diklik
function TiltMascot() {
  const stage = useRef(null)
  const [hop, setHop] = useState(false)

  useEffect(() => {
    const el = stage.current
    let raf = 0
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)
      const ny = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${Math.max(-1, Math.min(1, nx)) * 14}deg`)
        el.style.setProperty('--rx', `${Math.max(-1, Math.min(1, ny)) * -10}deg`)
      })
    }
    const reset = () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg') }
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', reset)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', reset)
    }
  }, [])

  return (
    <div className="hero-stage" ref={stage} onClick={() => { setHop(true); setTimeout(() => setHop(false), 650) }}>
      <div className="hero-glow" />
      <div className={`hero-tilt${hop ? ' hop' : ''}`}>
        <div className="hero-float">
          <img className="hero-img" src={MASCOT_SRC} alt="Maskot DiskFlow memeluk hard disk" draggable="false" />
        </div>
      </div>
      <span className="chip-sticker s-a">FCFS • SSTF • SCAN</span>
      <span className="chip-sticker s-b">3D Disk Simulator</span>
      <Icon name="sparkle" size={26} className="twinkle t1" />
      <Icon name="sparkle" size={20} className="twinkle t2" />
      <Icon name="sparkle" size={16} className="twinkle t3" />
    </div>
  )
}

// Halaman Beranda: hero dengan maskot, pilih metode, dan perbandingan metrik efisiensi
export default function Home() {
  const [form, setForm] = useState(DEFAULTS)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const compare = () => {
    try {
      const { reqs, head, max } = parseInputs(form)
      const rows = Object.entries(ALGOS).map(([name, fn]) => {
        const path = fn(reqs, head, max, form.dir)
        return { name, path, total: totalMovement(path) }
      })
      setData({ rows, max, n: reqs.length }); setError('')
    } catch (e) { setError(e.message); setData(null) }
  }

  const sorted = data && [...data.rows].sort((a, b) => a.total - b.total)
  const best = sorted && sorted[0].total
  const worst = sorted && sorted[sorted.length - 1].total

  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-text">
            <span className="hero-badge"><Icon name="sparkle" size={14} /> Simulator Penjadwalan Disk</span>
            <h1 className="hero-title"><span>Disk</span><span>Flow</span></h1>
            <p className="hero-lead">
              Lihat bagaimana head disk bergerak, hitung total head movement otomatis, dan bandingkan
              efisiensi FCFS, SSTF, dan SCAN, lengkap dengan animasi disk 3D dari zaman ke zaman.
            </p>
            <div className="hero-cta">
              <Link className="btn primary bouncy" to="/fcfs">Mulai belajar</Link>
              <button className="btn bouncy" onClick={() => document.getElementById('bandingkan')?.scrollIntoView({ behavior: 'smooth' })}>
                Bandingkan algoritma
              </button>
            </div>
          </div>
          <TiltMascot />
        </div>
      </section>
      <svg className="wave" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 52C160 104 330 0 530 46S910 104 1100 48 1340 14 1440 50V90H0Z" fill="#fff8f0" />
      </svg>

      <section className="home-body">
        <h2>Pilih metode</h2>
        <div className="cards">
          {MENU.map(([to, icon, title, desc]) => (
            <Link key={to} to={to} className="card">
              <div className="card-icon"><Icon name={icon} size={30} /></div>
              <h3>{title}</h3>
              <p>{desc}</p>
              <span>Grafik + animasi disk 3D →</span>
            </Link>
          ))}
        </div>

        <h2 id="bandingkan" style={{ marginTop: 40 }}>Perbandingan efisiensi</h2>
        <p className="lead">Isi data di bawah, lalu lihat algoritma mana yang paling hemat gerakan head.</p>
        <InputForm form={form} setForm={setForm} useDir />
        <div className="controls"><button className="primary" onClick={compare}><Icon name="bars" /> Bandingkan</button></div>
        {error && <p className="error">{error}</p>}
        {data && (
          <>
            <table>
              <thead><tr><th>Algoritma</th><th>Total Head Movement</th><th>Rata-rata / Request</th><th>Selisih vs Terbaik</th></tr></thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.name} className={r.total === best ? 'best' : ''}>
                    <td>{r.name}</td><td>{r.total}</td><td>{(r.total / data.n).toFixed(2)}</td>
                    <td>{r.total === best ? <>Terbaik <Icon name="check" size={14} /></> : `+${r.total - best} (+${(((r.total - best) / best) * 100).toFixed(1)}%)`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3>Total Head Movement (makin pendek makin efisien)</h3>
            {sorted.map((r) => (
              <div className="bar-row" key={r.name}>
                <span className="bar-name">{r.name}</span>
                <div className="bar" style={{ width: `${worst ? (r.total / worst) * 75 : 0}%`, background: COLORS[r.name] }} />
                <span>{r.total}{r.total === best ? <Icon name="check" size={14} /> : null}</span>
              </div>
            ))}
            <h3>Grafik pergerakan (ketiga algoritma)</h3>
            <DiskChart max={data.max} title="Perbandingan jalur head"
              series={data.rows.map((r) => ({ name: r.name, path: r.path, color: COLORS[r.name] }))} />
          </>
        )}
      </section>
    </div>
  )
}
