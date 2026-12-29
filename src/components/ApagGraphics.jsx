// Crisp vector SVG artwork matching the APAG reference Certificate of Analysis PDF.

export function ApagLogoSvg({ width = 122 }) {
  return (
    <img
      src="/apag-logo.png"
      alt="APAG logo"
      width={width}
      style={{
        width: `${width}px`,
        height: 'auto',
        display: 'block',
        objectFit: 'contain',
      }}
    />
  );
}

export function ApagStampSvg({
  companyName = 'Agro Processors & Atmospheric Gases Ltd.',
  size = 94,
  includeSignature = true,
}) {
  const cleaned = (companyName || 'Agro Processors & Atmospheric Gases').replace(/\s*Ltd\.?\s*$/i, '').trim();
  const label = (cleaned || 'AGRO PROCESSORS & ATMOSPHERIC GASES').toUpperCase().slice(0, 38);
  const pathId = 'apagStampArc';

  return (
    <svg
      width={Math.round(size * 1.18)}
      height={size}
      viewBox="0 0 118 100"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', overflow: 'visible' }}
      aria-label="Company QA stamp with blue signature"
    >
      <defs>
        <path id={pathId} d="M 18,62 A 34,34 0 1,1 82,62" fill="none" />
      </defs>
      <g opacity="0.88">
        <circle cx="50" cy="50" r="46" stroke="#1E3A8A" strokeWidth="2.1" fill="none" />
        <circle cx="50" cy="50" r="42.5" stroke="#1E3A8A" strokeWidth="1" fill="none" />
        <circle cx="50" cy="50" r="30.5" stroke="#1E3A8A" strokeWidth="1.2" fill="none" />
        <text fill="#1E3A8A" fontSize="7.4" fontWeight="700" letterSpacing="0.55" fontFamily="Calibri, Arial, sans-serif">
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            {label}
          </textPath>
        </text>
        <g fill="#1E3A8A" fontSize="7.9" fontWeight="700" fontFamily="Calibri, Arial, sans-serif" textAnchor="middle">
          <text x="50" y="38.5">F/392,</text>
          <text x="50" y="47.5">SITE.</text>
          <text x="50" y="56.5">Karachi-75700</text>
          <text x="50" y="65.5">Pakistan</text>
        </g>
        <polygon
          points="50,80.5 51.3,84.0 55.0,84.2 52.1,86.5 53.1,90.1 50,88.0 46.9,90.1 47.9,86.5 45.0,84.2 48.7,84.0"
          fill="#1E3A8A"
        />
      </g>

      {includeSignature && (
        <image
          href="/signature.png"
          x="24"
          y="9.2"
          width="72"
          height="79.8"
          preserveAspectRatio="xMinYMax meet"
        />
      )}
    </svg>
  );
}

export function FooterBrandBadgesSvg() {
  return (
    <svg width="156" height="40" viewBox="0 0 132 34" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      {/* Smart */}
      <rect x="0" y="8" width="38" height="19" rx="3.5" fill="#4A2F58" />
      <text
        x="19"
        y="21"
        textAnchor="middle"
        fill="#DFB961"
        fontSize="10.5"
        fontWeight="700"
        fontStyle="italic"
        fontFamily="Georgia, serif"
      >
        Smart
      </text>

      {/* Soya Supreme */}
      <g transform="translate(46, 2)">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x="3" y={6 + i * 3.5} width="28" height="1.5" fill="#226843" />
        ))}
        <polygon points="17,1 34,16 17,31 0,16" fill="#226843" />
        <rect x="6" y="2" width="22" height="5.5" rx="1.2" fill="#DEC88B" />
        <text x="17" y="6" textAnchor="middle" fill="#226843" fontSize="2.7" fontWeight="700" fontFamily="Calibri, Arial, sans-serif">
          SOYA SUPREME
        </text>
        <text x="17" y="15.5" textAnchor="middle" fill="#DFB961" fontSize="5.4" fontWeight="700" fontFamily="Calibri, Arial, sans-serif">
          SOYA
        </text>
        <text x="17" y="21.5" textAnchor="middle" fill="#DFB961" fontSize="4.6" fontWeight="700" fontFamily="Calibri, Arial, sans-serif">
          SUPREME
        </text>
      </g>

      {/* Malta */}
      <ellipse cx="109" cy="17.5" rx="20" ry="10" fill="#C83E41" />
      <ellipse cx="109" cy="17.5" rx="18.6" ry="8.8" stroke="#E7E0CF" strokeWidth="0.7" fill="none" />
      <text x="109" y="20.7" textAnchor="middle" fill="#FFFFFF" fontSize="9.2" fontWeight="800" fontFamily="Calibri, Arial, sans-serif">
        MALTA
      </text>
    </svg>
  );
}

export function FooterIcon({ type }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, marginTop: '1px' }}
    >
      <rect x="0.7" y="0.7" width="10.6" height="10.6" rx="1.6" stroke="#C61D23" strokeWidth="0.9" />
      {type === 'pin' && (
        <>
          <circle cx="6" cy="4.9" r="1.9" fill="#C61D23" />
          <path d="M4.3 5.5 L6 9.3 L7.7 5.5 Z" fill="#C61D23" />
          <circle cx="6" cy="4.9" r="0.75" fill="#fff" />
        </>
      )}
      {type === 'phone' && (
        <path
          d="M3.6 3.2 C3.8 6.4 5.6 8.2 8.8 8.4"
          stroke="#C61D23"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      {type === 'fax' && (
        <>
          <rect x="2.9" y="5.1" width="6.2" height="3.8" rx="0.6" fill="#C61D23" />
          <rect x="4.1" y="2.8" width="3.8" height="2.4" fill="#C61D23" />
          <rect x="4.2" y="6.2" width="3.6" height="1.5" fill="#fff" />
        </>
      )}
      {type === 'mail' && (
        <>
          <rect x="2.6" y="3.5" width="6.8" height="5" stroke="#C61D23" strokeWidth="0.95" />
          <path d="M2.6 3.7 L6 6.4 L9.4 3.7" stroke="#C61D23" strokeWidth="0.9" />
        </>
      )}
    </svg>
  );
}
