// Hình các bạn thú ghé vườn, vẽ riêng cho app. Mỗi hình nằm trong khung 40×40.
import type { ReactNode } from 'react';
import type { VisitorId } from '../../core/garden/visitors';

const eye = (x: number, y: number, r = 1.6) => <circle cx={x} cy={y} r={r} fill="#1F1410" />;

export const CRITTERS: Record<VisitorId, ReactNode> = {
  sparrow: (
    <g>
      <path d="M8 24 L1 18 L12 18 Z" fill="#6E4426" />
      <ellipse cx="19" cy="23" rx="12" ry="10" fill="#A8713F" />
      <ellipse cx="22" cy="27" rx="8" ry="6" fill="#F0DDBF" />
      <circle cx="27" cy="15" r="8" fill="#8A552F" />
      <path d="M34 14 L40 17 L33 19 Z" fill="#E5A100" />
      <path d="M10 20 Q18 16 23 26 Q14 29 10 20 Z" fill="#6E4426" />
      {eye(29, 13)}
      <path d="M17 33 V38 M23 33 V38" stroke="#7A4A1E" strokeWidth="2" />
    </g>
  ),
  butterfly: (
    <g stroke="#9A6B00" strokeWidth="1">
      <path d="M20 20 Q2 0 4 18 Q5 26 20 22 Q6 24 9 33 Q15 38 20 24 Z" fill="#FFC531" />
      <path d="M20 20 Q38 0 36 18 Q35 26 20 22 Q34 24 31 33 Q25 38 20 24 Z" fill="#FFD966" />
      <path d="M20 14 V31" stroke="#4A261A" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 14 L15 7 M20 14 L25 7" stroke="#4A261A" fill="none" />
    </g>
  ),
  rabbit: (
    <g fill="#FBF8F3" stroke="#A99F94" strokeWidth="1.2">
      <ellipse cx="17" cy="10" rx="3.5" ry="10" transform="rotate(-8 17 10)" />
      <ellipse cx="27" cy="10" rx="3.5" ry="10" transform="rotate(10 27 10)" />
      <ellipse cx="18" cy="30" rx="13" ry="9" />
      <circle cx="6" cy="29" r="4" />
      <circle cx="23" cy="21" r="9" />
      <g stroke="none">
        {eye(20, 20)}
        {eye(27, 20)}
        <circle cx="24" cy="25" r="1.8" fill="#F28CA6" />
      </g>
    </g>
  ),
  frog: (
    <g>
      <ellipse cx="20" cy="28" rx="16" ry="11" fill="#5DBB4F" />
      <circle cx="11" cy="16" r="6.5" fill="#5DBB4F" />
      <circle cx="29" cy="16" r="6.5" fill="#5DBB4F" />
      <circle cx="11" cy="15" r="4" fill="#fff" />
      <circle cx="29" cy="15" r="4" fill="#fff" />
      {eye(11, 15, 2)}
      {eye(29, 15, 2)}
      <ellipse cx="20" cy="33" rx="9" ry="5" fill="#D7F0B0" />
      <path d="M12 26 Q20 31 28 26" fill="none" stroke="#1F4A1B" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  squirrel: (
    <g>
      <path d="M14 36 Q-4 32 3 16 Q9 2 20 9 Q10 14 14 22 Q18 28 18 34 Z" fill="#C57A3A" />
      <ellipse cx="22" cy="29" rx="8" ry="9" fill="#9C5A2B" />
      <ellipse cx="24" cy="31" rx="4.5" ry="6" fill="#F0DDBF" />
      <circle cx="27" cy="16" r="8" fill="#9C5A2B" />
      <path d="M22 10 L22 2 L28 8 Z" fill="#9C5A2B" />
      {eye(30, 15)}
      <circle cx="35" cy="18" r="1.5" fill="#3A1E10" />
      <ellipse cx="31" cy="27" rx="3.5" ry="4.5" fill="#6B3E1E" />
      <path d="M27 25 H35" stroke="#D9A05B" strokeWidth="2.5" />
    </g>
  ),
  cat: (
    <g>
      <path d="M8 34 Q-1 32 4 20" fill="none" stroke="#8D8F93" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="19" cy="30" rx="12" ry="9" fill="#A6A8AC" />
      <path d="M17 15 L17 2 L25 8 Z M37 15 L37 2 L29 8 Z" fill="#8D8F93" />
      <circle cx="27" cy="17" r="11" fill="#A6A8AC" />
      <path d="M24 7 V11 M27 6 V11 M30 7 V11 M11 24 L14 29 M17 22 L19 27" stroke="#5E6064" strokeWidth="1.6" />
      {eye(23, 16)}
      {eye(31, 16)}
      <path d="M25 21 Q27 23 29 21 M20 21 H13 M20 23 L14 25 M34 21 H40 M34 23 L40 25" fill="none" stroke="#3B3D40" strokeWidth="1" />
    </g>
  ),
  turtle: (
    <g>
      <path d="M8 31 V37 M25 31 V37" stroke="#7DBA63" strokeWidth="5" strokeLinecap="round" />
      <circle cx="33" cy="26" r="6" fill="#8FCB73" />
      {eye(35, 24, 1.4)}
      <path d="M2 31 Q3 11 17 11 Q31 11 31 31 Z" fill="#3F7D4A" />
      <path d="M10 15 L8 31 M23 15 L26 31 M6 22 H28" stroke="#BFD98A" strokeWidth="1.4" fill="none" />
      <path d="M2 31 H31" stroke="#2C5A35" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  crane: (
    <g>
      <path d="M16 28 V39 M22 28 L25 39" stroke="#4B4B4B" strokeWidth="1.6" />
      <path d="M2 27 Q8 14 22 18 Q30 22 24 28 Q12 33 2 27 Z" fill="#FFFFFF" stroke="#8C9498" strokeWidth="1" />
      <path d="M1 28 Q6 22 13 27 Q7 32 1 28 Z" fill="#2E3336" />
      <path d="M23 22 Q34 19 27 8" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M25 20 Q31 17 27 10" fill="none" stroke="#2E3336" strokeWidth="1.5" />
      <circle cx="28" cy="7" r="4" fill="#fff" stroke="#8C9498" strokeWidth="0.8" />
      <path d="M26 4 Q29 1 31 5 Z" fill="#E0433A" />
      <path d="M31 7 L40 11 L30 10 Z" fill="#C9A227" />
      {eye(29, 7, 1)}
    </g>
  ),
  panda: (
    <g>
      <ellipse cx="20" cy="31" rx="13" ry="9" fill="#F7F5F0" />
      <ellipse cx="9" cy="35" rx="6" ry="4.5" fill="#23201F" />
      <ellipse cx="31" cy="35" rx="6" ry="4.5" fill="#23201F" />
      <circle cx="9" cy="7" r="5.5" fill="#23201F" />
      <circle cx="31" cy="7" r="5.5" fill="#23201F" />
      <circle cx="20" cy="17" r="13" fill="#F7F5F0" stroke="#B9B4AC" strokeWidth="0.8" />
      <ellipse cx="14" cy="16" rx="4" ry="5" fill="#23201F" transform="rotate(30 14 16)" />
      <ellipse cx="26" cy="16" rx="4" ry="5" fill="#23201F" transform="rotate(-30 26 16)" />
      <circle cx="15" cy="15" r="1.4" fill="#fff" />
      <circle cx="25" cy="15" r="1.4" fill="#fff" />
      <ellipse cx="20" cy="22" rx="2.6" ry="1.8" fill="#23201F" />
    </g>
  ),
};
