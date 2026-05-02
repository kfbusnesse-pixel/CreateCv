import React from 'react';

const AnimatedLogo = ({ size = 'md' }) => {
  const sizes = {
    sm: { icon: 28, text: 'text-lg' },
    md: { icon: 32, text: 'text-xl' },
    lg: { icon: 42, text: 'text-2xl' },
  };
  const s = sizes[size] || sizes.md;

  return (
    <>
      <style>{`
        @keyframes curricul-glow {
          0%, 100% { box-shadow: 0 0 6px rgba(99,102,241,0.45), 0 0 0px rgba(99,102,241,0); }
          50%       { box-shadow: 0 0 14px rgba(99,102,241,0.85), 0 0 28px rgba(99,102,241,0.25); }
        }
        @keyframes curricul-float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-1.5px); }
        }
        @keyframes curricul-shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes dot-a { 0%,100%{opacity:1}   40%{opacity:0.15} }
        @keyframes dot-b { 0%,100%{opacity:0.15} 40%{opacity:1}   }
        @keyframes dot-c { 0%{opacity:0.5} 70%{opacity:1} 100%{opacity:0.5} }
      `}</style>

      <div className="flex items-center gap-2.5 select-none">
        {/* ── Animated icon ── */}
        <div style={{
          width: s.icon,
          height: s.icon,
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'curricul-glow 3s ease-in-out infinite',
          position: 'relative',
          flexShrink: 0,
        }}>
          {/* Document */}
          <svg
            width={s.icon * 0.54}
            height={s.icon * 0.64}
            viewBox="0 0 18 22"
            fill="none"
            style={{ animation: 'curricul-float 3.2s ease-in-out infinite' }}
          >
            <rect x="1" y="1" width="13" height="17" rx="2.5" fill="white" fillOpacity="0.18" />
            <rect x="3.5" y="4"  width="7" height="1.6" rx="0.8" fill="white" fillOpacity="0.92" />
            <rect x="3.5" y="7"  width="5" height="1.6" rx="0.8" fill="white" fillOpacity="0.92" />
            <rect x="3.5" y="10" width="6" height="1.6" rx="0.8" fill="white" fillOpacity="0.92" />
          </svg>

          {/* AI pulsing dots */}
          <div style={{ position: 'absolute', bottom: 4, right: 4, display: 'flex', gap: 2.5, alignItems: 'center' }}>
            <div style={{ width: 3, height: 3, borderRadius: '50%', background: 'white', animation: 'dot-a 1.4s ease-in-out infinite' }} />
            <div style={{ width: 3, height: 3, borderRadius: '50%', background: 'white', animation: 'dot-b 1.4s ease-in-out infinite' }} />
            <div style={{ width: 3, height: 3, borderRadius: '50%', background: 'white', animation: 'dot-c 1.4s ease-in-out infinite' }} />
          </div>
        </div>

        {/* ── Brand name ── */}
        <span className={`font-bold ${s.text} tracking-tight`} style={{ letterSpacing: '-0.02em' }}>
          Curricul
          <span style={{
            background: 'linear-gradient(90deg, #3b82f6, #6366f1, #8b5cf6, #3b82f6)',
            backgroundSize: '250% auto',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'curricul-shimmer 3s linear infinite',
          }}>AI</span>
        </span>
      </div>
    </>
  );
};

export default AnimatedLogo;
