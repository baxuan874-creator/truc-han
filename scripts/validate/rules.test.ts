// Cố tình làm hỏng bản sao của nội dung thật để chắc rằng từng luật bắt được lỗi.
import { describe, expect, it } from 'vitest';
import { contentFiles } from './files';
import { loadContent, type Content } from './load';
import { validateContent } from './validate';

const original = loadContent(contentFiles).content;

function broken(change: (content: Content) => void): string {
  const copy = structuredClone(original);
  change(copy);
  return validateContent(copy).errors.join('\n');
}
const unit = (c: Content) => c.units[0]!;
const word = (c: Content) => c.words[0]!;
const sentence = (c: Content) => unit(c).sentences[0]!;

describe('luật ngữ pháp', () => {
  const fix = (c: Content) => c.grammar[0]!.fixes[0]!;

  it('câu sai giống câu đúng', () => {
    expect(broken((c) => (fix(c).wrong = ['老师', '好']))).toContain('giống hệt câu đúng');
  });

  it('câu sai dùng từ chưa học', () => {
    expect(broken((c) => (fix(c).wrong = ['好', '也']))).toContain('có từ chưa học: 也');
  });

  it('câu đúng phải thuộc bài dạy ngữ pháp', () => {
    expect(broken((c) => (fix(c).right = 's:hsk1-u01-012'))).toContain('phải là câu của bài');
  });

  it('câu đúng không được có dấu ngắt giữa câu', () => {
    expect(broken((c) => (fix(c).right = 's:hsk1-u01-005'))).toContain('dấu ngắt');
  });
});

describe('luật kiểm tra', () => {
  it('trùng mã từ', () => {
    expect(broken((c) => c.words.push({ ...word(c) }))).toContain('Trùng mã từ');
  });

  it('sai cấp hoặc sai pinyin so với đề cương', () => {
    expect(broken((c) => (word(c).level = 2))).toContain('hsk2.tsv');
    expect(broken((c) => (word(c).pinyin = 'ní'))).toContain('khác đề cương');
  });

  it('chữ phồn thể', () => {
    expect(broken((c) => (sentence(c).zh = '你們好！'))).toContain('phồn thể');
  });

  it('từ chưa học', () => {
    const errors = broken((c) => {
      sentence(c).zh = '我好！';
      sentence(c).tokens = ['我', '好'];
    });
    expect(errors).toContain('từ chưa học tới bài này: 我');
  });

  it('tên riêng đã khai báo được dùng', () => {
    const errors = broken((c) => {
      unit(c).names = [{ zh: '小明', pinyin: 'Xiǎomíng', vi: 'Tiểu Minh' }];
      Object.assign(sentence(c), { zh: '小明好！', tokens: ['小明', '好'], pinyin: 'Xiǎomíng hǎo!' });
    });
    expect(errors).not.toContain('小明');
  });

  it('pinyin của câu', () => {
    expect(broken((c) => (sentence(c).pinyin = 'Nǐ hē!'))).toContain('pinyin không khớp');
    const copy = structuredClone(original);
    sentence(copy).pinyin = 'Nǐ hào!';
    expect(validateContent(copy).warnings.join()).toContain('thanh điệu');
  });

  it('bản dịch không thêm xưng hô, tiếng đệm mà chữ Hán không có', () => {
    expect(broken((c) => (sentence(c).vi = 'Chào bạn ạ!'))).toContain('bản dịch thêm "ạ"');
    const thanks = broken((c) => {
      Object.assign(sentence(c), { zh: '老师好！', tokens: ['老师', '好'], pinyin: 'Lǎoshī hǎo!' });
      sentence(c).vi = 'Em chào thầy/cô!';
    });
    expect(thanks).toContain('bản dịch thêm "em"');
    // 你 có nghĩa "em" nên dịch là "em" được.
    expect(broken((c) => (sentence(c).vi = 'Chào em!'))).not.toContain('bản dịch thêm');
  });

  it('từ mới lặp chưa đủ', () => {
    const errors = broken((c) => {
      unit(c).sentences = unit(c).sentences.filter((s) => !s.tokens.includes('呢'));
    });
    expect(errors).toContain('từ mới "呢" mới có trong 0 câu');
  });

  it('mã tham chiếu không tồn tại', () => {
    expect(broken((c) => unit(c).lessons[0]!.sentences.push('s:x'))).toContain('không tồn tại');
    expect(broken((c) => (c.grammar[0]!.examples[0] = 's:x'))).toContain('ví dụ s:x');
  });

  it('thiếu trường, thừa trường, JSON hỏng', () => {
    const { errors } = loadContent({
      'words/a.json': '[{"id":"w:x","nghia":"y"}]',
      'words/b.json': '[',
    });
    const all = errors.join('\n');
    expect(all).toContain('thiếu trường "hanzi"');
    expect(all).toContain('trường lạ "nghia"');
    expect(all).toContain('JSON hỏng');
  });

  it('truyện: từ chưa học, đáp án sai chỗ, thiếu liên kết', () => {
    const story = (c: Content) => c.stories[0]!;
    expect(
      broken((c) => {
        story(c).lines[0]!.zh = '老师，爸爸好！';
        story(c).lines[0]!.tokens = ['老师', '爸爸', '好'];
      }),
    ).toContain('từ chưa học tới bài này: 爸爸');
    expect(broken((c) => (story(c).questions[0]!.answer = 9))).toContain('nằm ngoài');
    expect(broken((c) => (story(c).questions[0]!.options[1] = story(c).questions[0]!.options[0]!))).toContain(
      'giống nhau',
    );
    expect(broken((c) => delete unit(c).storyId)).toContain('thiếu storyId');
    expect(broken((c) => (story(c).unitId = 'hsk1-u99'))).toContain('không tồn tại');
    const wrong = (c: Content) => story(c).lines.find((l) => l.choice)!.choice!.wrong[0]!;
    expect(
      broken((c) => Object.assign(wrong(c), { zh: '爸爸好！', tokens: ['爸爸', '好'] })),
    ).toContain('từ chưa học tới bài này: 爸爸');
    expect(broken((c) => (wrong(c).zh = story(c).lines.find((l) => l.choice)!.zh))).toContain(
      'trùng với một lựa chọn khác',
    );
    expect(broken((c) => story(c).lines.forEach((l) => delete l.choice))).toContain(
      'ít nhất 1 chỗ chọn lời thoại',
    );
  });
});
