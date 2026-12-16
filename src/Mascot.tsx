// "Amal", the app's friendly guide: an original character drawn from the logo colours.
export function Mascot({ mood = 'happy', size = 120, className = '' }: { mood?: 'happy' | 'wave' | 'cheer' | 'sing' | 'calm'; size?: number; className?: string }) {
  return (
    <svg className={`mascot mascot-${mood} ${className}`} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <path className="m-sprout" d="M60 22 C60 12 66 6 75 5 C74 14 68 20 60 22 Z" fill="#79D3F7" />
      <path d="M60 24 V30" stroke="#5B48C2" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 28 C88 28 104 48 104 72 C104 98 84 112 60 112 C36 112 16 98 16 72 C16 48 32 28 60 28 Z" fill="#9D8CF2" />
      <ellipse cx="60" cy="82" rx="28" ry="22" fill="#B7AAF7" />
      {mood === 'calm' ? (
        <>
          <path d="M40 66 Q46 71 52 66" stroke="#2B2840" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M68 66 Q74 71 80 66" stroke="#2B2840" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="46" cy="64" rx="7" ry="9" fill="#2B2840" /><circle cx="48.5" cy="60.5" r="2.6" fill="#fff" />
          <ellipse cx="74" cy="64" rx="7" ry="9" fill="#2B2840" /><circle cx="76.5" cy="60.5" r="2.6" fill="#fff" />
        </>
      )}
      <circle cx="36" cy="78" r="6" fill="#F7A1CF" opacity="0.85" /><circle cx="84" cy="78" r="6" fill="#F7A1CF" opacity="0.85" />
      {mood === 'sing' ? <ellipse cx="60" cy="84" rx="7" ry="8" fill="#5B2C6F" /> : <path d="M50 80 Q60 90 70 80" stroke="#2B2840" strokeWidth="3.5" fill="none" strokeLinecap="round" />}
      {(mood === 'wave' || mood === 'cheer') && <path className="m-arm" d="M100 66 C110 58 113 48 110 40" stroke="#9D8CF2" strokeWidth="9" fill="none" strokeLinecap="round" />}
      {mood === 'cheer' && <path d="M20 66 C10 58 7 48 10 40" stroke="#9D8CF2" strokeWidth="9" fill="none" strokeLinecap="round" />}
      {mood === 'sing' && <text x="94" y="36" fontSize="18">🎵</text>}
    </svg>
  )
}
