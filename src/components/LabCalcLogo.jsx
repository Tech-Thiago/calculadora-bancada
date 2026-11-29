import { useId } from "react";

export default function LabCalcLogo({ className = "" }) {
  const id = useId();
  const liqGradId = `${id}-liq`;
  const cavityClipId = `${id}-cavity`;

  return (
    <svg
      viewBox="0 0 32 32"
      className={`w-9 h-9 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={liqGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#4f46e5" stopOpacity="0.48" />
        </linearGradient>
        <clipPath id={cavityClipId}>
          <path d="M 13.3 5.5 V 11.8 L 7 23.2 Q 6.1 25.1 8.3 25.1 H 23.7 Q 25.9 25.1 25 23.2 L 18.7 11.8 V 5.5 Z" />
        </clipPath>
      </defs>

      {/* Liquido contido estritamente na cavidade interna */}
      <g clipPath={`url(#${cavityClipId})`}>
        <rect x="5" y="17.6" width="22" height="9" fill={`url(#${liqGradId})`} />
        <path
          d="M 8 17.6 H 24"
          className="stroke-sky-600 dark:stroke-sky-400"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>

      {/* Marcas de graduacao discretas na parede direita */}
      <path
        d="M 19.3 15.8 H 21.1 M 21.2 19.8 H 23.2"
        className="stroke-slate-400 dark:stroke-slate-500"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Contorno vetorial do Erlenmeyer */}
      <path
        d="M 13.2 5.2 V 11.8 L 6.8 23.2 Q 5.8 25.4 8.2 25.4 H 23.8 Q 26.2 25.4 25.2 23.2 L 18.8 11.8 V 5.2"
        fill="none"
        className="stroke-slate-800 dark:stroke-slate-100"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 11.5 5.2 H 20.5"
        fill="none"
        className="stroke-slate-800 dark:stroke-slate-100"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}
