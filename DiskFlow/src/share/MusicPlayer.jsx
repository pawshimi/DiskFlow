import { useRef, useState } from "react";

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        audio.volume = 0.3;
        await audio.play();
        setPlaying(true);
      } catch (err) {
        console.error("Gagal memutar musik:", err);
      }
    }
  };

  const label = playing ? "Jeda musik" : "Putar musik";

  return (
    <div className={`music ${playing ? "is-playing" : ""}`}>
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