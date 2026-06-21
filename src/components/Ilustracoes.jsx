export const PinguimLogo = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
    <ellipse cx="20" cy="24" rx="9" ry="11" fill="#F0F4F8"/>
    <ellipse cx="20" cy="26" rx="5.5" ry="7" fill="#1B2F4E"/>
    <circle cx="20" cy="12" r="8" fill="#1a1a2e"/>
    <circle cx="17.5" cy="11" r="1.5" fill="#F0F4F8"/>
    <circle cx="22.5" cy="11" r="1.5" fill="#F0F4F8"/>
    <circle cx="17.8" cy="11.3" r="0.7" fill="#1a1a2e"/>
    <circle cx="22.8" cy="11.3" r="0.7" fill="#1a1a2e"/>
    <path d="M18.5 14.5 L20 16.5 L21.5 14.5 Z" fill="#F5A623"/>
    <ellipse cx="10.5" cy="23" rx="2.5" ry="6" fill="#1a1a2e" transform="rotate(-10 10.5 23)"/>
    <ellipse cx="29.5" cy="23" rx="2.5" ry="6" fill="#1a1a2e" transform="rotate(10 29.5 23)"/>
    <ellipse cx="17" cy="35" rx="3" ry="1.5" fill="#F5A623"/>
    <ellipse cx="23" cy="35" rx="3" ry="1.5" fill="#F5A623"/>
    <path d="M4 36 Q20 18 36 36" stroke="#A8C8E8" strokeWidth="1.2" fill="none" opacity="0.35"/>
  </svg>
)

export const PinguimCostas = ({ size = 80 }) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 80 60" fill="none">
    <ellipse cx="40" cy="38" rx="13" ry="16" fill="#1a1a2e"/>
    <circle cx="40" cy="20" r="11" fill="#1a1a2e"/>
    <line x1="0" y1="55" x2="80" y2="55" stroke="rgba(168,200,232,0.2)" strokeWidth="1"/>
    <path d="M0 40 Q20 35 40 38 Q60 41 80 36" stroke="rgba(168,200,232,0.12)" strokeWidth="4" fill="none" strokeLinecap="round"/>
  </svg>
)

export const IgluHero = () => (
  <svg viewBox="0 0 320 320" fill="none" width="100%" style={{ maxWidth: 320 }}>
    <ellipse cx="160" cy="285" rx="130" ry="18" fill="rgba(168,200,232,0.08)"/>
    <ellipse cx="160" cy="290" rx="100" ry="10" fill="rgba(0,0,0,0.2)"/>
    <path d="M60 220 Q60 100 160 100 Q260 100 260 220 Z" fill="rgba(168,200,232,0.10)" stroke="rgba(168,200,232,0.25)" strokeWidth="1.5"/>
    <path d="M80 200 Q80 130 160 130 Q240 130 240 200" stroke="rgba(168,200,232,0.12)" strokeWidth="1" fill="none"/>
    <path d="M95 215 Q95 150 160 150 Q225 150 225 215" stroke="rgba(168,200,232,0.10)" strokeWidth="1" fill="none"/>
    <line x1="120" y1="170" x2="110" y2="210" stroke="rgba(168,200,232,0.08)" strokeWidth="1"/>
    <line x1="145" y1="155" x2="140" y2="210" stroke="rgba(168,200,232,0.08)" strokeWidth="1"/>
    <line x1="160" y1="150" x2="160" y2="210" stroke="rgba(168,200,232,0.08)" strokeWidth="1"/>
    <line x1="175" y1="155" x2="180" y2="210" stroke="rgba(168,200,232,0.08)" strokeWidth="1"/>
    <line x1="200" y1="170" x2="210" y2="210" stroke="rgba(168,200,232,0.08)" strokeWidth="1"/>
    <rect x="60" y="218" width="200" height="12" rx="6" fill="rgba(168,200,232,0.12)" stroke="rgba(168,200,232,0.2)" strokeWidth="1"/>
    <path d="M130 230 Q130 210 160 210 Q190 210 190 230 L190 235 L130 235 Z" fill="rgba(27,47,78,0.9)" stroke="rgba(168,200,232,0.2)" strokeWidth="1"/>
    <ellipse cx="160" cy="195" rx="35" ry="28" fill="rgba(245,166,35,0.07)"/>
    <g transform="translate(138, 155) scale(0.55)">
      <ellipse cx="20" cy="24" rx="9" ry="11" fill="rgba(240,244,248,0.5)"/>
      <ellipse cx="20" cy="26" rx="5.5" ry="7" fill="rgba(27,47,78,0.6)"/>
      <circle cx="20" cy="12" r="8" fill="rgba(26,26,46,0.7)"/>
      <circle cx="17.5" cy="11" r="1.5" fill="rgba(240,244,248,0.7)"/>
      <circle cx="22.5" cy="11" r="1.5" fill="rgba(240,244,248,0.7)"/>
      <path d="M18.5 14.5 L20 16.5 L21.5 14.5 Z" fill="#F5A623" opacity="0.7"/>
    </g>
    <circle cx="85" cy="80" r="1.5" fill="rgba(240,244,248,0.4)"/>
    <circle cx="240" cy="65" r="1" fill="rgba(240,244,248,0.3)"/>
    <circle cx="270" cy="95" r="1.5" fill="rgba(240,244,248,0.25)"/>
    <circle cx="50" cy="120" r="1" fill="rgba(240,244,248,0.2)"/>
    <path d="M30 90 Q80 70 130 80 Q180 90 230 70 Q260 60 300 75" stroke="rgba(168,200,232,0.12)" strokeWidth="8" fill="none" strokeLinecap="round"/>
    <path d="M20 110 Q70 90 120 100 Q170 110 220 90" stroke="rgba(245,166,35,0.06)" strokeWidth="5" fill="none" strokeLinecap="round"/>
  </svg>
)