import Icon from './Icon.jsx'
import './extras.css'

const B = ({ children }) => <b className="narr-n">{children}</b>
const abs = (a, b) => Math.abs(a - b)
const side = (d) => (d > 0 ? 'silinder besar' : 'silinder kecil')
const nums = (a, sep = ', ') => a.map((c, k) => <span key={k}>{k ? sep : ''}<B>{c}</B></span>)
const withDist = (a) => a.map(({ c, d }, k) => <span key={k}>{k ? ', ' : ''}<B>{c}</B> (jarak {d})</span>)

// arah sapuan awal = arah menuju request pertama yang posisinya berbeda dari head
function firstDir(path) {
  for (let k = 1; k < path.length; k++) { const d = path[k].cyl - path[0].cyl; if (d) return Math.sign(d) }
  return 1
}

// Menyusun narasi keputusan untuk langkah ke-(upto-1). upto = jumlah titik yang sudah tampil.
function explain(name, path, max, upto, done) {
  const L = path.length - 1
  const reqs = path.slice(1).filter((p) => p.req).map((p) => p.cyl)
  const total = path.slice(1).reduce((s, p, k) => s + abs(p.cyl, path[k].cyl), 0)
  const i = Math.max(0, Math.min(upto, path.length) - 1)
  const extra = []
  let main

  if (i === 0) {                                   // sebelum head bergerak
    const x = path[0].cyl
    if (name === 'FCFS') {
      main = <>Posisi awal head berada di silinder <B>{x}</B>. FCFS melayani request persis sesuai urutan kedatangan (FIFO), jadi head akan menuju silinder <B>{reqs[0]}</B> lebih dulu.</>
      extra.push(<>Urutan antrean: {nums(reqs, ' → ')}.</>)
    } else if (name === 'SSTF') {
      const c = reqs.map((q) => ({ c: q, d: abs(q, x) })).sort((a, b) => a.d - b.d).slice(0, 6)
      main = <>Posisi awal head berada di silinder <B>{x}</B>. SSTF selalu memilih request dengan jarak terdekat dari posisi head saat ini.</>
      extra.push(<>Jarak ke tiap request: {withDist(c)}{reqs.length > 6 ? ', dan seterusnya' : ''}.</>)
    } else {
      const d = firstDir(path)
      main = <>Posisi awal head berada di silinder <B>{x}</B>. SCAN menyapu ke arah {side(d)} sambil melayani semua request yang dilewati sampai ujung disk (silinder <B>{d > 0 ? max : 0}</B>), lalu berbalik arah seperti lift.</>
      extra.push(<>Antrean yang menunggu: {nums(reqs)}.</>)
    }
  } else {
    const from = path[i - 1].cyl, to = path[i].cyl, dist = abs(to, from), isReq = path[i].req
    const pendingAfter = path.slice(i + 1).filter((p) => p.req).map((p) => p.cyl)
    const pendingBefore = path.slice(i).filter((p) => p.req).map((p) => p.cyl)
    const served = path.slice(1, i + 1).filter((p) => p.req).length
    const formula = <>|<B>{to}</B> − <B>{from}</B>| = <B>{dist}</B> silinder</>
    const progress = isReq && <>Request ke-{served} dari {reqs.length} terlayani. </>

    if (name === 'FCFS') {
      main = dist === 0
        ? <>Request pada silinder <B>{to}</B> berada tepat di posisi head (jarak 0), sehingga langsung dilayani sesuai urutan antrean (FIFO).</>
        : <>Head berpindah dari silinder <B>{from}</B> ke silinder <B>{to}</B> (jarak {formula}) karena <B>{to}</B> adalah request berikutnya dalam antrean berdasarkan urutan kedatangan (FIFO).</>
      extra.push(<>{progress}{pendingAfter.length ? <>Sisa antrean: {nums(pendingAfter, ' → ')}.</> : 'Antrean sudah habis.'}</>)
    } else if (name === 'SSTF') {
      const idx = pendingBefore.indexOf(to)
      const others = pendingBefore.filter((_, k) => k !== idx).map((c) => ({ c, d: abs(c, from) })).sort((a, b) => a.d - b.d)
      main = dist === 0
        ? <>Request pada silinder <B>{to}</B> berada tepat di posisi head (jarak 0), sehingga menjadi pilihan terdekat dan langsung dilayani.</>
        : <>Dari posisi <B>{from}</B>, head memilih silinder <B>{to}</B> (jarak {formula}) karena memiliki jarak paling dekat dibanding sisa antrean lainnya.</>
      extra.push(<>{progress}{others.length ? <>Pembanding dari silinder {from}: {withDist(others.slice(0, 5))}{others.length > 5 ? ', dan seterusnya' : ''}.</> : 'Tidak ada pembanding lagi.'}</>)
      if (pendingAfter.length >= 2) {
        const far = pendingAfter.reduce((a, c) => (abs(c, to) > abs(a, to) ? c : a), pendingAfter[0])
        if (abs(far, to) >= max * 0.5) extra.push(<>Request <B>{far}</B> masih menunggu karena letaknya jauh dari head. SSTF mendahulukan request yang lebih dekat, sehingga request jauh berpotensi mengalami starvation.</>)
      }
    } else {
      const sgn = dist ? Math.sign(to - from) : 0
      const prevEnd = !path[i - 1].req
      if (!isReq) {
        main = <>Head terus menyapu ke arah {side(sgn)} dan menyentuh ujung disk di silinder <B>{to}</B> (jarak {formula}). Ujung ini hanya batas sapuan, bukan request, tetapi jaraknya tetap dihitung.</>
        extra.push(path[i + 1] ? <>Setelah ini head berbalik arah seperti lift menuju silinder <B>{path[i + 1].cyl}</B> untuk melayani request yang tertinggal.</> : 'Tidak ada request tersisa di arah berlawanan, sehingga sapuan berakhir.')
      } else if (prevEnd) {
        main = <>Setelah menyentuh ujung disk di silinder <B>{from}</B>, head berbalik arah seperti lift dan bergerak ke arah {side(sgn)} menuju silinder <B>{to}</B> (jarak {formula}) untuk melayani request yang tertinggal.</>
      } else if (dist === 0) {
        main = <>Request pada silinder <B>{to}</B> berada tepat di posisi head (jarak 0), sehingga langsung dilayani.</>
      } else {
        main = <>Head menyapu ke arah {side(sgn)} dari silinder <B>{from}</B> menuju <B>{to}</B> (jarak {formula}) karena <B>{to}</B> adalah request terdekat berikutnya yang searah sapuan.</>
      }
      if (isReq) {
        const ahead = pendingAfter.filter((c) => (c - to) * sgn >= 0 && sgn !== 0)
        const behind = pendingAfter.filter((c) => !ahead.includes(c))
        const parts = []
        if (ahead.length) parts.push(<>Request searah yang menyusul: {nums(ahead)}. </>)
        if (behind.length) parts.push(<>Request di belakang head menunggu sapuan balik: {nums(behind)}. </>)
        if ((to === 0 || to === max) && pendingAfter.length) parts.push(<>Silinder <B>{to}</B> adalah ujung disk, jadi head akan berbalik arah setelah request ini.</>)
        extra.push(<>{progress}{parts}</>)
      }
    }
    if (done) extra.push(<>Semua request telah dilayani. Total head movement: <B>{total}</B> silinder.</>)
  }
  return { i, L, main, extra }
}

// Kotak penjelasan yang mengikuti langkah aktif (Awal, Mundur, Maju, Putar)
export default function StepNarration({ name, path, max, upto, done }) {
  const { i, L, main, extra } = explain(name, path, max, upto, done)
  return (
    <div className="narr" role="status" aria-live="polite">
      <div className="narr-head">
        <Icon name="sparkle" size={15} /> {i === 0 ? 'Penjelasan awal' : `Penjelasan langkah ${i} dari ${L}`}
        <span className="narr-tag">{name}</span>
      </div>
      <p className="narr-body" key={`${name}-${i}`}>{main}</p>
      {extra.map((e, k) => <p className="narr-sub" key={`${i}-${k}`}>{e}</p>)}
    </div>
  )
}
