// Các nhóm cặp âm người Việt dễ nhầm (E11). Hai âm trong cặp đọc cùng một thanh.

export type SoundPair = readonly [string, string];
export type PairGroup = { id: string; title: string; tip: string; pairs: readonly SoundPair[] };

const pairs = (list: string): SoundPair[] =>
  list.split(', ').map((pair) => {
    const [left = '', right = ''] = pair.split(' ');
    return [left, right];
  });

export const PAIR_GROUPS: readonly PairGroup[] = [
  {
    id: 'bat-hoi',
    title: 'Bật hơi: b–p, d–t, g–k…',
    tip: 'Âm thứ hai trong cặp đẩy hơi mạnh. Để tờ giấy trước miệng, âm bật hơi làm giấy rung.',
    pairs: pairs('ba pa, bi pi, da ta, di ti, ge ke, gu ku, ji qi, zi ci, zhi chi, zha cha'),
  },
  {
    id: 'uon-luoi',
    title: 'Uốn lưỡi: zh–z, ch–c, sh–s',
    tip: 'zh ch sh cong đầu lưỡi lên; z c s để đầu lưỡi thẳng, sau răng.',
    pairs: pairs('zhi zi, zha za, zhu zu, chi ci, cha ca, shi si, sha sa, shu su'),
  },
  {
    id: 'mat-luoi',
    title: 'j q x và zh ch sh',
    tip: 'j q x: đầu lưỡi chạm sau răng dưới. zh ch sh: đầu lưỡi cong lên.',
    pairs: pairs('ji zhi, qi chi, xi shi, jiao zhao, qiao chao, xiao shao, xin shen'),
  },
  {
    id: 'duoi-mui',
    title: 'Đuôi -n và -ng',
    tip: '-n: đầu lưỡi chạm lợi. -ng: cuống lưỡi nâng, miệng hơi mở.',
    pairs: pairs('ban bang, fan fang, shan shang, fen feng, men meng, xin xing, jin jing'),
  },
  {
    id: 'u-uy',
    title: 'u và ü',
    tip: 'ü: đọc “i” rồi tròn môi. yu đọc như ü, wu đọc như u.',
    pairs: pairs('lu lü, nu nü, wu yu'),
  },
  {
    id: 'n-l-r',
    title: 'n, l và r',
    tip: 'n đi qua mũi; l hơi thoát hai bên lưỡi; r uốn lưỡi, không rung.',
    pairs: pairs('na la, ni li, nan lan, le re, li ri, lan ran'),
  },
];
