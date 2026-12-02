// Bảng âm tiết pinyin, cách đặt dấu thanh và tên bản ghi của từng âm.

export type Tone = 1 | 2 | 3 | 4;
export const TONES: readonly Tone[] = [1, 2, 3, 4];

export type SyllableRow = { initial: string; syllables: string[] };
export type SyllableGroup = { id: string; label: string; hint: string; rows: SyllableRow[] };

const row = (initial: string, list: string): SyllableRow => ({
  initial,
  syllables: list.split(' '),
});

/** Âm tiết thường dùng, xếp theo phụ âm đầu. Gợi ý lấy từ docs/04 (chỉ gần đúng). */
export const SYLLABLE_GROUPS: readonly SyllableGroup[] = [
  {
    id: 'nguyen-am',
    label: 'a o e',
    hint: 'e gần “ơ”, lùi sâu. Đuôi -n: đầu lưỡi chạm lợi; -ng: cuống lưỡi nâng.',
    rows: [row('Không có phụ âm đầu', 'a o e ai ei ao ou an en ang eng er')],
  },
  {
    id: 'bpmf',
    label: 'b p m f',
    hint: 'b gần “p” tiếng Việt (không phải “b”); p bật hơi mạnh.',
    rows: [
      row('b', 'ba bo bai bei bao ban ben bang beng bi bie biao bian bin bing bu'),
      row('p', 'pa po pai pei pao pou pan pen pang peng pi pie piao pian pin ping pu'),
      row('m', 'ma mo me mai mei mao mou man men mang meng mi mie miao miu mian min ming mu'),
      row('f', 'fa fo fei fou fan fen fang feng fu'),
    ],
  },
  {
    id: 'dtnl',
    label: 'd t n l',
    hint: 'd gần “t”; t gần “th”. ü: đọc “i” rồi tròn môi.',
    rows: [
      row('d', 'da de dai dei dao dou dan den dang deng dong di die diao diu dian ding du duo dui duan dun'),
      row('t', 'ta te tai tao tou tan tang teng tong ti tie tiao tian ting tu tuo tui tuan tun'),
      row('n', 'na ne nai nei nao nou nan nen nang neng nong ni nie niao niu nian nin niang ning nu nuo nuan nü nüe'),
      row('l', 'la le lai lei lao lou lan lang leng long li lia lie liao liu lian lin liang ling lu luo luan lun lü lüe'),
    ],
  },
  {
    id: 'gkh',
    label: 'g k h',
    hint: 'g gần “c, k”; k là “c” bật hơi (không phải “kh”); h gần “kh” nhẹ.',
    rows: [
      row('g', 'ga ge gai gei gao gou gan gen gang geng gong gu gua guo guai gui guan gun guang'),
      row('k', 'ka ke kai kao kou kan ken kang keng kong ku kua kuo kuai kui kuan kun kuang'),
      row('h', 'ha he hai hei hao hou han hen hang heng hong hu hua huo huai hui huan hun huang'),
    ],
  },
  {
    id: 'jqx',
    label: 'j q x',
    hint: 'Mặt lưỡi, đầu lưỡi chạm sau răng dưới; j gần “ch”, q bật hơi, x gần “x”. Sau j q x, chữ u đọc là ü.',
    rows: [
      row('j', 'ji jia jie jiao jiu jian jin jiang jing jiong ju jue juan jun'),
      row('q', 'qi qia qie qiao qiu qian qin qiang qing qiong qu que quan qun'),
      row('x', 'xi xia xie xiao xiu xian xin xiang xing xiong xu xue xuan xun'),
    ],
  },
  {
    id: 'zhchshr',
    label: 'zh ch sh r',
    hint: 'Uốn lưỡi: zh gần “tr”, ch là “tr” bật hơi, sh gần “s”, r không rung. Chữ i trong zhi chi shi ri đọc gần “ư”.',
    rows: [
      row('zh', 'zhi zha zhe zhai zhei zhao zhou zhan zhen zhang zheng zhong zhu zhua zhuo zhuai zhui zhuan zhun zhuang'),
      row('ch', 'chi cha che chai chao chou chan chen chang cheng chong chu chuo chuai chui chuan chun chuang'),
      row('sh', 'shi sha she shai shei shao shou shan shen shang sheng shu shua shuo shuai shui shuan shun shuang'),
      row('r', 'ri re rao rou ran ren rang reng rong ru ruo rui ruan run'),
    ],
  },
  {
    id: 'zcs',
    label: 'z c s',
    hint: 'Đầu lưỡi sau răng: z như “ts”, c là “ts” bật hơi, s gần “x”. Chữ i trong zi ci si đọc gần “ư”.',
    rows: [
      row('z', 'zi za ze zai zei zao zou zan zen zang zeng zong zu zuo zui zuan zun'),
      row('c', 'ci ca ce cai cao cou can cen cang ceng cong cu cuo cui cuan cun'),
      row('s', 'si sa se sai sao sou san sen sang seng song su suo sui suan sun'),
    ],
  },
  {
    id: 'yw',
    label: 'y w',
    hint: 'y, w là cách viết khi âm tiết bắt đầu bằng i, u, ü: yi đọc như i, wu như u, yu như ü.',
    rows: [
      row('y', 'yi ya ye yao you yan yin yang ying yong yu yue yuan yun'),
      row('w', 'wu wa wo wai wei wan wen wang weng'),
    ],
  },
];

const MARKS: Record<string, string> = {
  a: 'āáǎà',
  e: 'ēéěè',
  i: 'īíǐì',
  o: 'ōóǒò',
  u: 'ūúǔù',
  ü: 'ǖǘǚǜ',
};

/** Nguyên âm mang dấu: a, e trước; "ou" thì o; còn lại là nguyên âm cuối. */
function markedVowel(plain: string): number {
  for (const first of ['a', 'e', 'ou']) {
    const index = plain.indexOf(first);
    if (index >= 0) return index;
  }
  return Math.max(...['i', 'o', 'u', 'ü'].map((vowel) => plain.lastIndexOf(vowel)));
}

/** ("hao", 3) → "hǎo". Thanh nhẹ (5) không có dấu. */
export function markTone(plain: string, tone: number): string {
  const index = markedVowel(plain);
  const mark = MARKS[plain[index] ?? '']?.[tone - 1];
  return mark ? plain.slice(0, index) + mark + plain.slice(index + 1) : plain;
}

/** Tên tiếng trong kho âm thanh: ("lü", 4) → "lv4". */
export function audioKey(plain: string, tone: number): string {
  return `${plain.replace(/ü/g, 'v')}${tone}`;
}

/** Mọi âm tiết thường dùng (không trùng), dạng có ü. Phải khớp content/syllabus/syllables.json. */
export const ALL_SYLLABLES: readonly string[] = [
  ...new Set(SYLLABLE_GROUPS.flatMap((g) => g.rows.flatMap((r) => r.syllables))),
];
