import React from "react";

/**
 * Recriação vetorial (SVG) fiel à logo oficial @breakr2025:
 * Tipografia geométrica inclinada em negrito com linhas de velocidade
 * superiores e inferiores, garantindo nitidez máxima em qualquer tela.
 */
export default function BreakrLogo({
  className = "h-9 w-auto",
  showClubBadge = true,
}: {
  className?: string;
  showClubBadge?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-1.5 sm:gap-2.5 select-none shrink-0">
      <svg
        viewBox="14 4 202 66"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} shrink-0`}
        aria-label="BREAKR"
      >
        <g transform="rotate(-7 115 37)">
          {/* Linhas de velocidade superiores */}
          <polygon points="34,11 168,9 140,12.5" fill="#FFFFFF" opacity="0.85" />
          <polygon points="18,17 204,14.5 182,18.5" fill="#FFFFFF" />

          {/* Tipografia principal BREAKR inclinada */}
          <text
            x="114"
            y="49"
            textAnchor="middle"
            fill="#FFFFFF"
            fontStyle="italic"
            fontWeight="900"
            fontSize="36"
            letterSpacing="1.5"
            style={{
              fontFamily: "'Arial Black', 'Segoe UI Black', Impact, sans-serif",
            }}
          >
            BREAKR
          </text>

          {/* Linhas de velocidade inferiores */}
          <polygon points="24,57 208,55 46,59.5" fill="#FFFFFF" />
          <polygon points="58,63.5 186,61.5 88,65" fill="#D2FF00" />
        </g>
      </svg>

      {showClubBadge && (
        <span className="bg-breakr-lime text-black text-[9px] sm:text-[10px] font-black tracking-[0.16em] sm:tracking-[0.2em] px-1.5 sm:px-2 py-0.5 uppercase leading-tight shrink-0">
          CLUB
        </span>
      )}
    </span>
  );
}
