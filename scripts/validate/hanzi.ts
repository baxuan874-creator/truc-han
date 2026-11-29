// Bắt các chữ phồn thể hay gặp. Danh sách chưa đầy đủ; từ T25 sẽ đối chiếu danh sách chữ.
// Không thêm chữ vừa là giản thể hợp lệ (ví dụ 著, 乾, 麼).
const TRADITIONAL = new Set(
  '們個這來時說話謝請問嗎國書買賣車電腦見媽愛氣會對沒過還點開關' +
    '學習師歲幾兩萬與業東樂長門間聽讀寫語課認識紅綠藍黃雞魚鳥馬飛' +
    '機場鐘錶現視網頁熱雖為麗華漢體聲號蘋飯麵館錢塊張條輛雙邊裡樣' +
    '給讓從後離遠進運動覺難歡應當經濟試題頭臉腳爺親兒孫貓龍風雲陽' +
    '陰燈畫圖劇戲員醫藥療務處辦廳樓廚衛鄉鎮區縣鐵銀鍵盤筆紙報紹詞' +
    '彙樹葉護環溫慣練範寶貝貴價賓廂辭職崗專傳統節慶禮儀嚴實際發變' +
    '無',
);

export function traditionalChars(text: string): string[] {
  return [...text].filter((char) => TRADITIONAL.has(char));
}
