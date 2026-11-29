// Kumpulan ikon SVG (menggantikan emoji). Warna mengikuti teks (currentColor).
const P = {
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" />,
  pause: <><rect x="6.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" fill="currentColor" stroke="none" /></>,
  replay: <><path d="M4 12a8 8 0 1 0 2.6-5.9" /><path d="M4 4.5V9h4.5" /></>,
  first: <><path d="M6 5v14" /><path d="M18 6v12l-9-6z" fill="currentColor" /></>,
  prev: <path d="M16 6v12l-9-6z" fill="currentColor" />,
  next: <path d="M8 6v12l9-6z" fill="currentColor" />,
  chart: <><path d="M4 19V5M4 19h16" /><path d="M7 15l4-5 3 3 5-7" /></>,
  disk: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="5.6" opacity=".5" /><circle cx="12" cy="12" r="2.4" /></>,
  cube: <><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" /><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9" /></>,
  flat: <><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M4 12h16M12 4v16" /></>,
  bars: <path d="M6 19v-6M12 19V5M18 19v-9" />,
  queue: <><path d="M4 7h9M4 12h13M4 17h7" /><path d="M16 15.5l3.5 1.5-3.5 1.5" /></>,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>,
  sweep: <><path d="M8 20V5M8 5L5 8M8 5l3 3" /><path d="M16 4v15M16 19l-3-3M16 19l3-3" /></>,
  sparkle: <path d="M12 2c.7 4.9 2.3 8.3 7.5 10-5.2 1.7-6.8 5.1-7.5 10-.7-4.9-2.3-8.3-7.5-10C9.7 10.3 11.3 6.9 12 2z" fill="currentColor" stroke="none" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
}

export default function Icon({ name, size = 18, className = '' }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[name]}
    </svg>
  )
}
