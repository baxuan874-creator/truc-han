// Cảnh vật mở bằng XP (trăng nằm ở SkyLayer). Đặt ở màn đầu của Rừng trúc.
import type { SceneryId } from '../../core/garden/garden';

type Props = { has: (id: SceneryId) => boolean };

/** Vẽ sau cây. */
export function Pavilion({ has }: Props) {
  return (
    <>
      {has('pavilion') && (
        <g transform="translate(108 64)">
          <path d="M-6 30 Q30 22 36 2 Q42 22 78 30 Z" fill="#B8402E" />
          <path d="M4 30 H68 V36 H4 Z" fill="#8E2F22" />
          <path d="M10 36 V80 M62 36 V80 M26 36 V74 M46 36 V74" stroke="#8E2F22" strokeWidth="5" />
          <circle cx="36" cy="3" r="4" fill="#E5A100" />
        </g>
      )}
    </>
  );
}

export function GroundDecor({ has }: Props) {
  return (
    <>
      {has('pond') && (
        <g>
          <ellipse cx="270" cy="192" rx="62" ry="20" fill="#6EC3DD" />
          <ellipse cx="248" cy="190" rx="14" ry="5" fill="#3E9B4F" />
          <ellipse cx="290" cy="198" rx="11" ry="4" fill="#3E9B4F" />
          <path d="M248 188 Q238 178 248 174 Q258 178 248 188 Z" fill="#FF9DB5" />
        </g>
      )}
      {has('bridge') && (
        <g stroke="#8A5A33" strokeLinecap="round" fill="none">
          <path d="M226 188 Q270 154 316 188" strokeWidth="9" />
          <path d="M228 174 Q270 138 314 174" strokeWidth="3" />
          <path d="M232 172 V186 M251 160 V173 M270 156 V169 M290 160 V173 M310 172 V186" strokeWidth="3" />
        </g>
      )}
      {has('stone') && (
        <g>
          <path d="M44 200 Q46 176 68 178 Q90 180 92 200 Z" fill="#98A3A6" />
          <path d="M80 202 Q84 190 96 192 Q108 194 108 202 Z" fill="#7F8B8F" />
        </g>
      )}
    </>
  );
}

export function Lanterns({ glow }: { glow: boolean }) {
  return (
    <g>
      {[96, 258].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            {glow && <circle cy="40" r="30" fill="#FFB347" opacity="0.3" />}
            <path d="M0 0 V26" stroke="#8E2F22" strokeWidth="2" />
            <ellipse cy="40" rx="14" ry="15" fill="#E0433A" />
            <path d="M-8 26 H8 M-8 55 H8" stroke="#E5A100" strokeWidth="4" strokeLinecap="round" />
            <path d="M0 57 V68" stroke="#E5A100" strokeWidth="3" />
          </g>
        ))}
    </g>
  );
}
