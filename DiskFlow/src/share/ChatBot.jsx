import { useState, useRef, useEffect } from 'react';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const GEMINI_MODEL = 'gemini-3-flash-preview';

const SYSTEM_PROMPT = `Kamu adalah Diska, asisten virtual ramah dan cerdas untuk aplikasi DiskFlow (simulator algoritma penjadwalan disk: FCFS, SSTF, dan SCAN). Jawab pertanyaan pengguna seputar konsep sistem operasi, cara kerja algoritma penjadwalan disk, perhitungan total head movement, serta penggunaan simulator DiskFlow secara jelas, ringkas, dan mudah dipahami dalam Bahasa Indonesia.

ATURAN FORMAT JAWABAN (WAJIB DIPATUHI):
1. JANGAN PERNAH menggunakan format LaTeX atau tanda dolar ($...$, \\rightarrow, \\times, dll.). Gunakan simbol matematika biasa seperti →, ←, ×, ÷, ≤, ≥, |x - y|.
2. JANGAN menggunakan heading pagar (#, ##, ###). Gunakan teks tebal (**Judul**) untuk subjudul.`;

function formatMessage(text) {
  // 1. Bersihkan simbol LaTeX umum menjadi simbol Unicode biasa
  let normalized = text
    .replace(/\$\s*\\(rightarrow|to)\s*\$/g, '→')
    .replace(/\$\s*\\(leftarrow|gets)\s*\$/g, '←')
    .replace(/\$\s*\\leftrightarrow\s*\$/g, '↔')
    .replace(/\\(rightarrow|to)\b/g, '→')
    .replace(/\\(leftarrow|gets)\b/g, '←')
    .replace(/\\leftrightarrow\b/g, '↔')
    .replace(/\\times\b/g, '×')
    .replace(/\\div\b/g, '÷')
    .replace(/\\leq?\b/g, '≤')
    .replace(/\\geq?\b/g, '≥')
    .replace(/\\approx\b/g, '≈')
    .replace(/\$([^$\n]+)\$/g, '$1');

  return normalized.split('\n').map((line, lineIdx) => {
    // 2. Ubah heading ### Judul menjadi judul bold tanpa pagar
    const headingMatch = line.match(/^\s*#{1,6}\s+(.*)$/);
    if (headingMatch) {
      return (
        <div
          key={lineIdx}
          style={{
            fontWeight: 800,
            fontSize: '0.98rem',
            marginTop: lineIdx === 0 ? 0 : 6,
            marginBottom: 2,
          }}
        >
          {headingMatch[1].replace(/\*\*/g, '')}
        </div>
      );
    }

    // 3. Ubah bullet * atau - menjadi •
    const cleanLine = line.replace(/^\s*[\*\-]\s+/, '• ');
    const parts = cleanLine.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);

    return (
      <div key={lineIdx} style={{ minHeight: cleanLine === '' ? '0.6em' : 'auto' }}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={partIdx} style={{ fontWeight: 800 }}>
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
              <em key={partIdx} style={{ fontStyle: 'italic' }}>
                {part.slice(1, -1)}
              </em>
            );
          }
          return <span key={partIdx}>{part}</span>;
        })}
      </div>
    );
  });
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Halo, aku Diska! Tanyakan apa saja soal penjadwalan disk (FCFS, SSTF, SCAN) 🌸',
    },
  ]);
  const bottomRef = useRef(null);

  const [chatSize, setChatSize] = useState({ width: 340, height: 440 });
  const resizeState = useRef(null);

  useEffect(() => {
    const onMove = (e) => {
      if (!resizeState.current) return;
      const { startX, startY, startW, startH } = resizeState.current;
      const maxW = Math.min(720, window.innerWidth - 48);
      const maxH = Math.min(760, window.innerHeight - 120);
      const newW = Math.min(maxW, Math.max(300, startW + (startX - e.clientX)));
      const newH = Math.min(maxH, Math.max(360, startH + (startY - e.clientY)));
      setChatSize({ width: newW, height: newH });
    };

    const onUp = () => {
      if (resizeState.current) {
        resizeState.current = null;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
      }
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const handleStartResize = (e) => {
    e.preventDefault();
    resizeState.current = {
      startX: e.clientX,
      startY: e.clientY,
      startW: chatSize.width,
      startH: chatSize.height,
    };
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'nwse-resize';
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async (e) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const updatedMessages = [...messages, { sender: 'user', text: trimmed }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      if (!GEMINI_API_KEY) {
        throw new Error('VITE_GEMINI_API_KEY belum diisi');
      }

      const contents = updatedMessages.slice(1).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: SYSTEM_PROMPT }],
            },
            contents,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        'Maaf, Diska belum mendapat jawaban dari server.';

      setMessages((prev) => [...prev, { sender: 'bot', text: reply }]);
    } catch (err) {
      console.error('Gemini error:', err);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: '⚠️ Gagal terhubung ke AI. Pastikan VITE_GEMINI_API_KEY sudah diatur dengan benar.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: 22, right: 22, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
      {open && (
        <div
          style={{
            position: 'relative',
            width: chatSize.width,
            height: chatSize.height,
            marginBottom: 12,
            background: '#FFF8F0',
            borderRadius: 24,
            border: '2px solid #FBCFE0',
            boxShadow: '0 12px 28px rgba(89, 61, 76, 0.18)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            fontFamily: 'Nunito, sans-serif',
          }}
        >
          {/* Handle resize pojok kiri atas */}
          <div
            onMouseDown={handleStartResize}
            title="Tarik untuk mengubah ukuran"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 24,
              height: 24,
              cursor: 'nwse-resize',
              zIndex: 20,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255, 255, 255, 0.85)',
              fontSize: 12,
            }}
          >
            ↖
          </div>

          <div
            style={{
              padding: '14px 18px',
              background: '#F29AB8',
              color: 'white',
              fontFamily: 'Baloo 2, sans-serif',
              fontWeight: 800,
              fontSize: 17,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ marginLeft: 6 }}>Asisten DiskFlow</span>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'white',
                fontSize: 18,
                cursor: 'pointer',
                fontWeight: 800,
              }}
            >
              ✕
            </button>
          </div>

          <div
            style={{
              flex: 1,
              padding: 14,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  padding: '10px 14px',
                  borderRadius: 18,
                  fontSize: 14,
                  lineHeight: 1.45,
                  background: msg.sender === 'user' ? '#63B382' : '#FFF',
                  color: msg.sender === 'user' ? 'white' : '#4A3B40',
                  border: msg.sender === 'user' ? 'none' : '1.5px solid #FBCFE0',
                }}
              >
                {msg.sender !== 'user' ? formatMessage(msg.text) : msg.text}
              </div>
            ))}
            {loading && (
              <div
                style={{
                  alignSelf: 'flex-start',
                  padding: '8px 14px',
                  borderRadius: 18,
                  fontSize: 13,
                  background: 'white',
                  color: '#9A7F8D',
                  border: '1.5px solid #FBCFE0',
                }}
              >
                Diska sedang mengetik... 🌸
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={sendMessage}
            style={{
              padding: 10,
              background: '#FFF8F0',
              borderTop: '1.5px solid #FBCFE0',
              display: 'flex',
              gap: 8,
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pertanyaan..."
              style={{
                flex: 1,
                padding: '9px 14px',
                borderRadius: 999,
                border: '1.5px solid #FBCFE0',
                outline: 'none',
                fontSize: 14,
                fontFamily: 'Nunito, sans-serif',
                color: '#4A3A46',
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '9px 16px',
                borderRadius: 999,
                border: 'none',
                background: '#F29AB8',
                boxShadow: '0 3px 0 #D9658F',
                color: 'white',
                fontWeight: 800,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              Kirim
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen((prev) => !prev)}
        style={{
          width: 62,
          height: 62,
          borderRadius: '50%',
          background: '#F29AB8',
          border: '2px solid white',
          boxShadow: '0 8px 20px rgba(0,0,0,0.20), 0 5px 0 #D9658F',
          color: 'white',
          fontSize: 24,
          cursor: 'pointer',
        }}
        title="Chat dengan Diska"
      >
        💬
      </button>
    </div>
  );
}