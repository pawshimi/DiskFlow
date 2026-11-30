// Latar dekoratif: blob warna lembut + bentuk geometris + cakram 3D melayang.
export default function Backdrop() {
  const sparkle = 'M12 2c.7 4.9 2.3 8.3 7.5 10-5.2 1.7-6.8 5.1-7.5 10-.7-4.9-2.3-8.3-7.5-10C9.7 10.3 11.3 6.9 12 2z'
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="blob b1" /><span className="blob b2" /><span className="blob b3" /><span className="blob b4" />
      <svg className="shape ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="2 11" strokeLinecap="round" /></svg>
      <svg className="shape rings" viewBox="0 0 120 120">
        {[54, 42, 30, 18].map((r) => <circle key={r} cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="2" />)}
      </svg>
      <svg className="shape squig" viewBox="0 0 200 40"><path d="M5 20 Q30 0 55 20 T105 20 T155 20 T195 20" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg>
      <svg className="shape plus p1" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
      <svg className="shape plus p2" viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>
      <svg className="shape star st1" viewBox="0 0 24 24"><path d={sparkle} fill="currentColor" /></svg>
      <svg className="shape star st2" viewBox="0 0 24 24"><path d={sparkle} fill="currentColor" /></svg>
      <svg className="shape disc" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="46" fill="#fff" fillOpacity=".35" stroke="#f0b9cd" strokeWidth="1.5" />
        {[36, 28, 20].map((r) => <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="#f0b9cd" strokeWidth=".8" />)}
        <circle cx="50" cy="50" r="8" fill="#f0b9cd" /><path d="M50 50L90 38" stroke="#f0b9cd" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <svg className="shape disc-float d1" viewBox="0 0 120 72">
        <ellipse cx="60" cy="40" rx="52" ry="22" fill="#e8e2ea" opacity=".75" />
        <ellipse cx="60" cy="34" rx="52" ry="22" fill="#fff" stroke="#d9cfd9" strokeWidth="2" />
        <ellipse cx="60" cy="34" rx="34" ry="14" fill="none" stroke="#e5dce5" strokeWidth="1.5" />
        <ellipse cx="60" cy="34" rx="14" ry="6" fill="#e9dff0" stroke="#cfc5d8" strokeWidth="1.5" />
      </svg>
      <svg className="shape disc-float d2" viewBox="0 0 120 72">
        <ellipse cx="60" cy="40" rx="52" ry="22" fill="#e8e2ea" opacity=".75" />
        <ellipse cx="60" cy="34" rx="52" ry="22" fill="#fff" stroke="#d9cfd9" strokeWidth="2" />
        <ellipse cx="60" cy="34" rx="34" ry="14" fill="none" stroke="#e5dce5" strokeWidth="1.5" />
        <ellipse cx="60" cy="34" rx="14" ry="6" fill="#f7dde8" stroke="#e4bfd0" strokeWidth="1.5" />
      </svg>
    </div>
  )
}
