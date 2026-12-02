import { useEffect, useRef, useState } from "react";

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const wrapRef = useRef(null);
  const userChose = useRef(false); // true kalau pengunjung sudah pakai tombol piringan
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.3;

    const events = ["pointerdown", "keydown", "touchend"];

    const removeListeners = () =>
      events.forEach((ev) => window.removeEventListener(ev, startOnInteraction));

    function startOnInteraction(e) {
      if (userChose.current) return removeListeners();
      if (wrapRef.current?.contains(e.target)) return; // klik tombol ditangani toggle
      audio
        .play()
        .then(() => {
          setPlaying(true);
          removeListeners();
        })
        .catch(() => {});
    }

    events.forEach((ev) => window.addEventListener(ev, startOnInteraction));

    // coba autoplay langsung
    audio
      .play()
      .then(() => {
        setPlaying(true);
        removeListeners();
      })
      .catch(() => {});

    return removeListeners;
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    userChose.current = true;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch (err) {
        console.error("Gagal memutar musik:", err);
      }
    }
  };

  const label = playing ? "Jeda musik" : "Putar musik";

  return (
    <div ref={wrapRef} className={`music ${playing ? "is-playing" : ""}`}>
      <audio ref={audioRef} src="/lagu.mp3" loop />
      <button className="music__btn" onClick={toggle} aria-label={label} title={label}>
        <svg className="music__disc" viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="19" fill="#72243E" />
          <circle cx="20" cy="20" r="13" fill="none" stroke="#993556" />
          <circle cx="20" cy="20" r="8" fill="none" stroke="#993556" />
          <circle cx="20" cy="20" r="6" fill="#F4C0D1" />
          <circle cx="20" cy="20" r="2" fill="#72243E" />
        </svg>
      </button>
    </div>
  );
}