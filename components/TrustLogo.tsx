/**
 * T4TRUST brand logo — SVG recreation of the shield + wordmark.
 * Shield: teal gradient with lighter top band, "T4" in white.
 * Wordmark: "TRUST" in navy-white, tagline in teal.
 */

interface Props {
  /** Show only the shield icon (no text) */
  iconOnly?: boolean;
  /** Height of the shield icon in pixels */
  iconSize?: number;
  /** Override text color (defaults to white for dark backgrounds) */
  textColor?: string;
}

export default function TrustLogo({
  iconOnly  = false,
  iconSize  = 44,
  textColor = '#ffffff',
}: Props) {
  return (
    <div className="flex items-center gap-3 select-none">
      {/* ── Shield icon ─────────────────────────────────────────── */}
      <svg
        width={iconSize}
        height={iconSize * 1.18}
        viewBox="0 0 100 118"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: 'drop-shadow(0 0 10px rgba(20,184,166,0.45))' }}
        aria-hidden
      >
        <defs>
          <linearGradient id="t4-shield-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#5EEAD4" />
            <stop offset="38%"  stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
        </defs>

        {/* Shield body — flat top, rounded top-corners, curved base to point */}
        <path
          d="M 15,4 H 85 Q 90,4 90,9 V 65 Q 88,96 50,113 Q 12,96 10,65 V 9 Q 10,4 15,4 Z"
          fill="url(#t4-shield-grad)"
        />

        {/* Top lighter band (~28% of height) */}
        <path
          d="M 15,4 H 85 Q 90,4 90,9 V 36 H 10 V 9 Q 10,4 15,4 Z"
          fill="rgba(255,255,255,0.22)"
        />

        {/* Horizontal separator between top band and main body */}
        <line x1="10" y1="36" x2="90" y2="36" stroke="rgba(255,255,255,0.28)" strokeWidth="0.75" />

        {/* Subtle inner border highlight */}
        <path
          d="M 15,4 H 85 Q 90,4 90,9 V 65 Q 88,96 50,113 Q 12,96 10,65 V 9 Q 10,4 15,4 Z"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.5"
        />

        {/* T4 lettering */}
        <text
          x="50"
          y="85"
          textAnchor="middle"
          fill="white"
          fontWeight="900"
          fontSize="40"
          fontFamily="'Arial Black', 'Arial Bold', Arial, sans-serif"
          letterSpacing="-1"
        >
          T4
        </text>
      </svg>

      {/* ── Wordmark ─────────────────────────────────────────────── */}
      {!iconOnly && (
        <div className="flex flex-col leading-none gap-1">
          <span
            className="font-black tracking-[0.18em] text-xl"
            style={{ color: textColor }}
          >
            TRUST
          </span>
          <span
            className="text-[10px] font-semibold tracking-[0.13em] uppercase"
            style={{ color: '#2DD4BF' }}
          >
            Automate&nbsp;•&nbsp;Innovate&nbsp;•&nbsp;Secure
          </span>
        </div>
      )}
    </div>
  );
}
