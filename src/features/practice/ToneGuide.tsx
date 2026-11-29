import styles from './practice.module.css';

// Nội dung lấy từ docs/04.
const GUIDE = [
  { name: 'Thanh 1 (ā)', pitch: '5→5', tip: 'Cao, giữ đều; cao hơn thanh ngang.' },
  { name: 'Thanh 2 (á)', pitch: '3→5', tip: 'Đi lên, gần thanh sắc giọng Bắc.' },
  {
    name: 'Thanh 3 (ǎ)',
    pitch: '2→1→4',
    tip: 'Đọc riêng gần thanh hỏi; trong câu thường chỉ xuống thấp.',
  },
  {
    name: 'Thanh 4 (à)',
    pitch: '5→1',
    tip: 'Rơi nhanh, dứt khoát; tiếng Việt không có thanh trùng khớp.',
  },
  { name: 'Thanh nhẹ', pitch: 'ngắn', tip: 'Đọc lướt.' },
];

export function ToneGuide() {
  return (
    <details className={styles.guide}>
      <summary>Bốn thanh điệu đọc thế nào?</summary>
      <ul>
        {GUIDE.map((tone) => (
          <li key={tone.name}>
            <strong>{tone.name}</strong> · cao độ {tone.pitch} (1 thấp, 5 cao). {tone.tip}
          </li>
        ))}
      </ul>
      <p>
        Biến điệu: hai thanh 3 liền nhau thì chữ đầu đọc thành thanh 2, ví dụ nǐ hǎo đọc là ní
        hǎo.
      </p>
    </details>
  );
}
