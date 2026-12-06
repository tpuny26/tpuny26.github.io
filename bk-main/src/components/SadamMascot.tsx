import { useId } from 'react';

interface SadamMascotProps {
  cheering?: boolean;
  className?: string;
}

export function SadamMascot({ cheering = false, className = 'w-full h-full' }: SadamMascotProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');

  return (
    <svg
      viewBox="0 0 320 330"
      className={`${className} drop-shadow-xl overflow-visible ${cheering ? 'animate-sadam-cheer' : ''}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Maskot Sadam burung hantu berseragam SMP Negeri 126 Jakarta"
    >
      <defs>
        <linearGradient id={`capBlue_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E40AF" />
        </linearGradient>
        <linearGradient id={`owlBody_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E68A2E" />
          <stop offset="100%" stopColor="#C86A1B" />
        </linearGradient>
        <linearGradient id={`bellyCream_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF3DC" />
          <stop offset="100%" stopColor="#FADBAE" />
        </linearGradient>
        <g id={`emblem126_${uid}`}>
          <path
            d="M-22 -24 C-10 -30, 10 -30, 22 -24 L22 4 C22 18, 0 28, 0 28 C0 28, -22 18, -22 4 Z"
            fill="#1D4ED8"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          <text
            x="0"
            y="-14"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="6.2"
            fontWeight="800"
          >
            SMP NEGERI 126
          </text>
          <path d="M-15 2 Q-18 -8 -6 -6 L-4 8 Q-12 10 -15 2 Z" fill="#FACC15" />
          <path d="M15 2 Q18 -8 6 -6 L4 8 Q12 10 15 2 Z" fill="#FACC15" />
          <path d="M-9 8 L0 11 L9 8 L9 14 L0 17 L-9 14 Z" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.8" />
          <ellipse cx="0" cy="-1" rx="4.5" ry="6.5" fill="#FFFFFF" stroke="#0F172A" strokeWidth="0.9" />
          <circle cx="-1.7" cy="-3" r="1.2" fill="#0F172A" />
          <circle cx="1.7" cy="-3" r="1.2" fill="#0F172A" />
          <path d="M0 -1 L0 4" stroke="#DC2626" strokeWidth="1.8" strokeLinecap="round" />
          <path
            d="M-19 16 Q0 22 19 16 L16 22 Q0 27 -16 22 Z"
            fill="#FFFFFF"
            stroke="#0F172A"
            strokeWidth="1"
          />
          <text
            x="0"
            y="22.5"
            textAnchor="middle"
            fill="#0F172A"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="5.5"
            fontWeight="800"
          >
            JAKARTA
          </text>
        </g>
      </defs>

      <g className="animate-sadam-nod">
        {/* Tas Ransel Biru-Kuning */}
        <g transform="translate(42, 185)">
          <rect x="0" y="0" width="46" height="72" rx="18" fill="#2563EB" stroke="#1E3A8A" strokeWidth="3" />
          <rect x="8" y="14" width="32" height="14" rx="5" fill="#FACC15" />
          <rect x="4" y="42" width="26" height="18" rx="6" fill="#1D4ED8" />
          <rect x="6" y="46" width="16" height="10" rx="3" fill="#FACC15" />
        </g>

        {/* Ekor Kecil */}
        <path d="M85 270 L66 292 L88 288 L76 300 L102 288 Z" fill="#B45309" stroke="#78350F" strokeWidth="2" />

        {/* Kaki / Cakar Kuning */}
        <g fill="#FACC15" stroke="#B45309" strokeWidth="2.5">
          <ellipse cx="122" cy="304" rx="11" ry="8" />
          <ellipse cx="136" cy="307" rx="11" ry="8" />
          <ellipse cx="149" cy="304" rx="10" ry="8" />
          <ellipse cx="176" cy="304" rx="10" ry="8" />
          <ellipse cx="190" cy="307" rx="11" ry="8" />
          <ellipse cx="204" cy="304" rx="11" ry="8" />
        </g>

        {/* Sayap Kanan Melambai */}
        <g className="animate-sadam-wave">
          <path
            d="M214 198 C242 150, 272 118, 286 125 C296 130, 294 158, 276 178 C295 168, 304 176, 298 190 C292 204, 274 212, 274 212 C290 212, 294 224, 284 234 C272 246, 240 248, 214 242 Z"
            fill={`url(#owlBody_${uid})`}
            stroke="#9A3412"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M216 205 C235 174, 255 156, 263 162 C268 166, 260 185, 254 194 C264 192, 267 202, 256 212 C263 216, 260 226, 248 232 C236 238, 218 238, 214 234 Z"
            fill="#FDE6C4"
          />
        </g>

        {/* Tubuh & Perut Krem */}
        <ellipse cx="160" cy="242" rx="68" ry="60" fill={`url(#owlBody_${uid})`} stroke="#9A3412" strokeWidth="3" />
        <ellipse cx="164" cy="248" rx="50" ry="50" fill={`url(#bellyCream_${uid})`} />
        <path d="M135 245 Q148 256 162 245 Q176 256 190 245" fill="none" stroke="#E7C496" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M128 265 Q144 276 160 265 Q176 276 194 265" fill="none" stroke="#E7C496" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M140 284 Q158 294 178 284" fill="none" stroke="#E7C496" strokeWidth="2.5" strokeLinecap="round" />

        {/* Syal Biru Sekolah & Emblem */}
        <path
          d="M100 184 Q160 202 222 184 L228 208 Q210 248 182 252 Q145 242 104 206 Z"
          fill="#1D4ED8"
          stroke="#1E3A8A"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <use href={`#emblem126_${uid}`} transform="translate(185, 222) scale(0.75)" />

        {/* Buku Biru & Sayap Kiri Memegang Buku */}
        <g transform="translate(88, 200) rotate(-14)">
          <rect x="0" y="0" width="58" height="72" rx="8" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="2.5" />
          <path d="M8 6 L50 6 L54 14 L12 14 Z" fill="#F8FAFC" />
          <path d="M50 6 L54 14 L54 68 L48 62 Z" fill="#E2E8F0" />
          <path
            d="M-8 14 C-2 10, 26 22, 34 32 C40 38, 30 44, 20 40 C28 45, 24 53, 14 50 C20 55, 14 63, 4 58 C-8 52, -16 32, -8 14 Z"
            fill={`url(#owlBody_${uid})`}
            stroke="#9A3412"
            strokeWidth="2.5"
          />
        </g>

        {/* Kepala Burung Hantu */}
        <g>
          <path
            d="M82 110 L56 96 L72 118 L50 120 L70 134 L56 144 L80 148 Z"
            fill={`url(#owlBody_${uid})`}
            stroke="#9A3412"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path
            d="M236 105 L260 92 L244 116 L256 124 L236 138 Z"
            fill={`url(#owlBody_${uid})`}
            stroke="#9A3412"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <ellipse cx="160" cy="136" rx="84" ry="66" fill={`url(#owlBody_${uid})`} stroke="#9A3412" strokeWidth="3" />
          <path
            d="M90 136 C88 100, 144 92, 160 122 C176 92, 232 100, 230 136 C230 176, 195 196, 160 196 C125 196, 90 176, 90 136 Z"
            fill="#FFF2DD"
            stroke="#F3D5AA"
            strokeWidth="2"
          />
          <circle cx="128" cy="136" r="28" fill="#FFFFFF" stroke="#5C2D0C" strokeWidth="3.5" />
          <circle cx="130" cy="136" r="21" fill="#3B1D0A" />
          <circle cx="123" cy="128" r="7.5" fill="#FFFFFF" />
          <circle cx="137" cy="144" r="3" fill="#FFFFFF" />

          <circle cx="195" cy="134" r="27" fill="#FFFFFF" stroke="#5C2D0C" strokeWidth="3.5" />
          <circle cx="193" cy="134" r="20" fill="#3B1D0A" />
          <circle cx="186" cy="126" r="7" fill="#FFFFFF" />
          <circle cx="200" cy="142" r="2.8" fill="#FFFFFF" />

          <path
            d="M148 154 Q164 136 182 154 Q178 176 164 186 Q150 176 148 154 Z"
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M153 160 Q164 156 177 160 Q173 176 164 182 Q156 176 153 160 Z" fill="#7F1D1D" />
          <path d="M158 172 Q165 166 172 172 Q168 180 164 181 Q160 180 158 172 Z" fill="#FB7185" />
        </g>

        {/* Topi Biru-Putih SMP Negeri 126 Jakarta */}
        <g transform="translate(0, -4)">
          <circle cx="144" cy="19" r="7" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
          <path
            d="M84 96 C80 42, 118 18, 152 18 L120 88 Z"
            fill={`url(#capBlue_${uid})`}
            stroke="#1E3A8A"
            strokeWidth="2.8"
          />
          <path
            d="M114 82 C116 34, 146 18, 178 20 C212 22, 232 50, 234 78 C200 72, 148 74, 114 82 Z"
            fill="#FFFFFF"
            stroke="#1E3A8A"
            strokeWidth="2.8"
          />
          <use href={`#emblem126_${uid}`} transform="translate(174, 48) scale(0.92)" />
          <path
            d="M100 84 C146 66, 230 66, 256 88 C264 96, 260 110, 246 106 C220 92, 148 92, 106 102 C94 104, 92 88, 100 84 Z"
            fill="#1D4ED8"
            stroke="#1E3A8A"
            strokeWidth="2.8"
          />
        </g>
      </g>
    </svg>
  );
}
