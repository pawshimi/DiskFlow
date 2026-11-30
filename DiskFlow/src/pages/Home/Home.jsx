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
  ['/scan', 'sweep', 'SCAN', 'Elevator Algorithm (dari kata "scan"/memindai, bukan singkatan): head menyapu ke satu ujung disk seperti lift, lalu berbalik arah.'],
]

const BASE_IMG = `${import.meta.env.BASE_URL}images/`
const MASCOT_SRC = `${BASE_IMG}hero-mascot.png`
const HERO_BG_SRC = `${BASE_IMG}hero-bg-face.jpg`
const PEEK_SRC = `${BASE_IMG}peeking-mascot.png`
const THINK_SRC = `${BASE_IMG}thinking-mascot.png`
const HAPPY_SRC = `${BASE_IMG}happy-mascot.png`

function runCompare(form) {
  const { reqs, head, max } = parseInputs(form)
  const rows = Object.entries(ALGOS).map(([name, fn]) => {
    const path = fn(reqs, head, max, form.dir)
    return { name, path, total: totalMovement(path) }
  })
  return { rows, max, n: reqs.length }
}

// Maskot hero: melayang halus, miring mengikuti kursor, dan membal saat diklik
function TiltMascot() {
  const stage = useRef(null)
  const [hop, setHop] = useState(false)

  useEffect(() => {
    const el = stage.current
    if (!el) return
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
    const reset = () => {
      el.style.setProperty('--ry', '0deg')
      el.style.setProperty('--rx', '0deg')
    }
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', reset)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', reset)
    }
  }, [])

  return (
    <div
      className="hero-stage"
      ref={stage}
      onClick={() => {
        setHop(true)
        setTimeout(() => setHop(false), 650)
      }}
    >
      <div className="hero-glow" />
      <div className={`hero-tilt${hop ? ' hop' : ''}`}>
        <div className="hero-float">
          <img
            className="hero-img"
            src={MASCOT_SRC}
            alt="Maskot DiskFlow memeluk hard disk"
            draggable="false"
          />
        </div>
      </div>
      <span className="chip-sticker s-a">FCFS • SSTF • SCAN</span>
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
  const [animKey, setAnimKey] = useState(0)

  const compare = () => {
    try {
      setData(runCompare(form))
      setError('')
      setAnimKey((k) => k + 1)
    } catch (e) {
      setError(e.message)
      setData(null)
    }
  }

  const sorted = data && [...data.rows].sort((a, b) => a.total - b.total)
  const best = sorted && sorted[0].total
  const worst = sorted && sorted[sorted.length - 1].total

  return (
    <div className="home-page">
      <section className="hero">
        <img
          className="hero-bg-portrait"
          src={HERO_BG_SRC}
          alt=""
          aria-hidden="true"
          draggable="false"
        />
        <span className="hero-petal p1" aria-hidden="true" />
        <span className="hero-petal p2" aria-hidden="true" />
        <span className="hero-petal p3" aria-hidden="true" />
        <span className="hero-petal p4" aria-hidden="true" />
        <div className="hero-inner">
          <div className="hero-text">
            <span className="hero-badge">
              <Icon name="sparkle" size={14} /> Simulator Penjadwalan Disk
            </span>
            <h1 className="hero-title">
              <span>Disk</span>
              <span>Flow</span>
            </h1>
            <p className="hero-lead">
              Lihat bagaimana head disk bergerak, hitung total head movement otomatis, dan bandingkan
              efisiensi FCFS, SSTF, dan SCAN, lengkap dengan animasi disk 3D dari zaman ke zaman.
            </p>
            <div className="hero-cta">
              <Link className="btn primary bouncy" to="/fcfs">
                Mulai belajar <span aria-hidden="true">→</span>
              </Link>
              <button
                className="btn bouncy"
                onClick={() =>
                  document.getElementById('bandingkan')?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                Bandingkan algoritma
              </button>
            </div>
          </div>
          <TiltMascot />
        </div>
      </section>

      <div className="wave-flow" aria-hidden="true">
        <svg className="wave-layer w1" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0 50 Q180 14 360 50 T720 50 T1080 50 T1440 50 L1440 100 L0 100 Z" fill="rgba(255, 238, 245, 0.28)" stroke="rgba(255, 255, 255, 0.65)" strokeWidth="1.5" />
        </svg>
        <svg className="wave-layer w2" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0 56 Q180 90 360 56 T720 56 T1080 56 T1440 56 L1440 100 L0 100 Z" fill="rgba(255, 255, 255, 0.24)" stroke="rgba(255, 255, 255, 0.78)" strokeWidth="1.6" />
        </svg>
        <svg className="wave-layer w3" viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0 46 Q180 20 360 46 T720 46 T1080 46 T1440 46 L1440 100 L0 100 Z" fill="rgba(242, 248, 244, 0.28)" stroke="rgba(255, 255, 255, 0.88)" strokeWidth="1.8" />
        </svg>
        <div className="wave-stars">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span
              key={i}
              className="wave-star"
              style={{
                '--y': `${Math.sin(i * 1.1) * 10}px`,
                '--d': `${-i * 0.45}s`,
                '--sz': `${12 + (i % 3) * 3}px`,
              }}
            >
              ✦
            </span>
          ))}
        </div>
      </div>

      <section className="home-body">
        <h2 className="sec-title">
          <Icon name="sparkle" size={18} className="sec-sparkle" /> Pilih metode
        </h2>
        <div className="cards">
          {MENU.map(([to, icon, title, desc], idx) => (
            <div key={to} className="card-slot">
              {title === 'SCAN' && (
                <img
                  className="sticker-peek"
                  src={PEEK_SRC}
                  alt="Maskot DiskFlow mengintip"
                  draggable="false"
                />
              )}
              <Link
                to={to}
                className="card reveal-up"
                style={{ animationDelay: `${idx * 90}ms` }}
              >
                <div className="card-icon">
                  <Icon name={icon} size={28} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <span>Grafik + animasi disk 3D →</span>
              </Link>
            </div>
          ))}
        </div>

        <div className="compare-section">
          <div className="compare-main">
            <h2 id="bandingkan" className="sec-title" style={{ marginTop: 44 }}>
              <Icon name="sparkle" size={18} className="sec-sparkle" /> Perbandingan efisiensi
            </h2>
            <p className="lead">
              Isi data di bawah, lalu lihat algoritma mana yang paling hemat gerakan head.
            </p>
            <InputForm form={form} setForm={setForm} useDir />
            <div className="controls">
              <button className="primary bouncy" onClick={compare}>
                <Icon name="bars" /> Bandingkan
              </button>
            </div>
          </div>

          <div className="sticker-think-wrap" aria-hidden="true">
            <div className="think-bubble">
              <span />
              <span />
              <span />
            </div>
            <img
              className="sticker-think"
              src={THINK_SRC}
              alt=""
              draggable="false"
            />
          </div>
        </div>

        {error && <p className="error">{error}</p>}
        {data && (
          <div className="compare-results" key={animKey}>
            <table className="reveal-up">
              <thead>
                <tr>
                  <th>Algoritma</th>
                  <th>Total Head Movement</th>
                  <th>Rata-rata / Request</th>
                  <th>Selisih vs Terbaik</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((r) => (
                  <tr key={r.name} className={r.total === best ? 'best' : ''}>
                    <td>{r.name}</td>
                    <td>{r.total}</td>
                    <td>{(r.total / data.n).toFixed(2)}</td>
                    <td>
                      {r.total === best ? (
                        <>
                          Terbaik <Icon name="check" size={14} />
                        </>
                      ) : (
                        `+${r.total - best} (+${(((r.total - best) / best) * 100).toFixed(1)}%)`
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 className="sec-sub">
              <Icon name="sparkle" size={16} className="sec-sparkle" /> Total Head Movement (makin pendek makin efisien)
            </h3>
            <div className="bars-wrap">
              {sorted.map((r, i) => (
                <div className="bar-row" key={r.name}>
                  <span className="bar-name">{r.name}</span>
                  <div className="bar-track">
                    <div
                      className="bar bar-anim"
                      style={{
                        '--target-w': `${worst ? (r.total / worst) * 82 : 0}%`,
                        background: COLORS[r.name],
                        animationDelay: `${i * 110}ms`,
                      }}
                    />
                    <span className="bar-val">
                      {r.total}
                      {r.total === best ? <Icon name="check" size={14} /> : null}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="sec-sub">Grafik pergerakan (ketiga algoritma)</h3>
            <DiskChart
              max={data.max}
              title="Perbandingan jalur head"
              animate
              series={data.rows.map((r) => ({
                name: r.name,
                path: r.path,
                color: COLORS[r.name],
              }))}
            />
          </div>
        )}
      </section>

      <img
        className="sticker-happy"
        src={HAPPY_SRC}
        alt="Maskot DiskFlow tersenyum"
        draggable="false"
      />
    </div>
  )
}
