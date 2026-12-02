import './extras.css'

// Preset kasus uji: satu klik mengisi seluruh kolom, termasuk arah sapuan
const PRESETS = [
  { id: 'buku', label: 'Standar Buku Teks', queue: '98, 183, 37, 122, 14, 124, 65, 67', head: '53', max: '199', dir: 'up',
    desc: 'Contoh klasik dari buku Silberschatz. Acuan hasil: FCFS 640, SSTF 236, SCAN 331 silinder.' },
  { id: 'starvation', label: 'Kasus Starvation SSTF', queue: '48, 52, 50, 47, 53, 49, 195', head: '50', max: '199', dir: 'down',
    desc: 'Request 195 jauh dari kerumunan request di sekitar head, sehingga SSTF melayaninya paling akhir. Acuan hasil: FCFS 167, SSTF 151, SCAN 245 silinder.' },
  { id: 'bolak', label: 'Sapuan Bolak-Balik', queue: '12, 78, 67, 45', head: '10', max: '100', dir: 'up',
    desc: 'Head di dekat ujung bawah, SCAN menyapu naik sampai ujung disk (100) sebelum berbalik. Acuan hasil: FCFS 101, SSTF 68, SCAN 90 silinder.' },
]

// Semua kolom wajib diisi (kosong di awal); placeholder menjelaskan format isiannya
export default function InputForm({ form, setForm, useDir = false }) {
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const apply = (p) => setForm({ ...form, queue: p.queue, head: p.head, max: p.max, dir: p.dir })
  const active = PRESETS.find((p) => form.queue.trim() === p.queue && form.head === p.head && form.max === p.max && (!useDir || form.dir === p.dir))
  return (
    <div className="form">
      <div className="wide presets">
        <span className="presets-label">Preset kasus uji:</span>
        {PRESETS.map((p) => (
          <button type="button" key={p.id} className={`preset-btn${active?.id === p.id ? ' on' : ''}`} onClick={() => apply(p)}>{p.label}</button>
        ))}
        <p className="preset-hint">{active ? active.desc : 'Pilih salah satu preset untuk mengisi data uji dengan satu klik, atau isi sendiri di bawah.'}</p>
      </div>
      <label className="wide">Antrian request <i>*</i>
        <input value={form.queue} onChange={set('queue')}
          placeholder="Isi angka silinder dipisah koma, contoh: 98, 183, 37, 122" />
      </label>
      <label>Posisi awal head <i>*</i>
        <input value={form.head} onChange={set('head')} inputMode="numeric"
          placeholder="Isi satu angka, contoh: 53" />
      </label>
      <label>Silinder maksimum <i>*</i>
        <input value={form.max} onChange={set('max')} inputMode="numeric"
          placeholder="Isi angka silinder terakhir, contoh: 199" />
      </label>
      {useDir && (
        <label>Arah awal sapuan
          <select value={form.dir} onChange={set('dir')}>
            <option value="up">Menuju silinder besar</option>
            <option value="down">Menuju silinder kecil (0)</option>
          </select>
        </label>
      )}
    </div>
  )
}
