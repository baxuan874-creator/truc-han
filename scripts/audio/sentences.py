"""Tạo kho tiếng của app, chạy trong Actions của kho truc-han-audio:

    python app/scripts/audio/sentences.py app/content site kokoro-cache [source]

Từ (content/words), câu (units, stories) và từng chữ trong câu: Kokoro, một giọng nữ.
Âm tiết pinyin (scripts/audio/syllables.json): bản ghi người thật của hugolpz/audio-cmn
(thư mục `source`, lấy 64k/syllabs) nếu có; âm nào nguồn thiếu thì Kokoro đọc bù.
Ghi site/clips/, site/syllables/, site/index.json (loại 2) và hai trang nghe thử.
File Kokoro đã tạo nằm trong kokoro-cache/ nên lần sau chỉ tạo phần mới hoặc đổi.
"""
import hashlib
import html
import json
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

REPO_ID = "hexgrad/Kokoro-82M-v1.1-zh"
REVISION = "01e7505bd6a7a2ac4975463114c3a7650a9f7218"  # cố định bản model
WEIGHTS = "kokoro-v1_1-zh.pth"
FEMALE_VOICE = "zf_001"  # giọng nữ duy nhất (người dùng chọn 03/12; trước đó 75% nam)
SPEED = 0.9  # chậm hơn bình thường một chút cho người học
RECIPE = "3"  # tăng khi đổi cách tạo tiếng, để mọi file được tạo lại với tên mới
RATE = 24000
SAMPLES = 20

# Giống hệt clipKey trong src/core/audio/clips.ts.
LEADING = re.compile(r"^[\s“”\"'‘’（(《]+")
TRAILING = re.compile(r"[\s。！？，、；：.!?,;:“”\"'‘’）)》…]+$")


def clip_key(text: str) -> str:
    return TRAILING.sub("", LEADING.sub("", unicodedata.normalize("NFC", text)))


# ---------- Giọng ----------

def voice_for(text: str, speaker: str | None = None) -> str:
    """Mọi câu và từ dùng một giọng nữ; giữ tham số speaker để chỗ gọi không phải đổi."""
    return FEMALE_VOICE


# ---------- Âm tiết pinyin -> âm vị của Kokoro tiếng Trung ----------

# Bảng ZH_MAP của misaki/zh_frontend.py (misaki 0.9.4), chỉ phần dùng cho âm tiết.
# kokoro_synth() kiểm tra lại với bản misaki đang cài.
ZH_MAP = {
    "b": "ㄅ", "p": "ㄆ", "m": "ㄇ", "f": "ㄈ", "d": "ㄉ", "t": "ㄊ", "n": "ㄋ", "l": "ㄌ",
    "g": "ㄍ", "k": "ㄎ", "h": "ㄏ", "j": "ㄐ", "q": "ㄑ", "x": "ㄒ", "zh": "ㄓ", "ch": "ㄔ",
    "sh": "ㄕ", "r": "ㄖ", "z": "ㄗ", "c": "ㄘ", "s": "ㄙ",
    "a": "ㄚ", "o": "ㄛ", "e": "ㄜ", "ie": "ㄝ", "ai": "ㄞ", "ei": "ㄟ", "ao": "ㄠ", "ou": "ㄡ",
    "an": "ㄢ", "en": "ㄣ", "ang": "ㄤ", "eng": "ㄥ", "er": "ㄦ", "i": "ㄧ", "u": "ㄨ", "v": "ㄩ",
    "ii": "ㄭ", "iii": "十", "ve": "月", "ia": "压", "ian": "言", "iang": "阳", "iao": "要",
    "in": "阴", "ing": "应", "iong": "用", "iou": "又", "ong": "中", "ua": "穵", "uai": "外",
    "uan": "万", "uang": "王", "uei": "为", "uen": "文", "ueng": "瓮", "uo": "我", "van": "元",
    "vn": "云",
    "1": "1", "2": "2", "3": "3", "4": "4", "5": "5",
}
INITIALS = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h",
            "j", "q", "x", "r", "z", "c", "s"]


def split_syllable(key: str) -> tuple[str, str, str]:
    """"hao3" -> ("h", "ao", "3"). ü viết là v ("lv4"). Giống cách pypinyin tách ở chế độ strict."""
    if not re.fullmatch(r"[a-z]+[1-5]", key):
        raise ValueError(f"Không phải âm tiết: {key}")
    base, tone = key[:-1], key[-1]
    if base[0] in "yw":  # y, w không phải phụ âm đầu
        rest = base[1:]
        if base[0] == "y":
            if rest[0] == "u":
                final = "v" + rest[1:]  # yu yue yuan yun
            elif rest[0] == "i":
                final = rest  # yi yin ying
            elif rest == "ou":
                final = "iou"
            else:
                final = "i" + rest  # ya ye yao yan yang yong
        else:
            final = "u" if rest == "u" else "u" + rest  # wu / wa wo wai wei wan wen wang weng
        return "", final, tone
    initial = next((i for i in INITIALS if base.startswith(i)), "")
    final = base[len(initial):]
    if initial in ("j", "q", "x") and final.startswith("u"):
        final = "v" + final[1:]  # ju jue juan jun
    elif final == "iu":
        final = "iou"
    elif final == "ui":
        final = "uei"
    elif final == "un":
        final = "uen"
    elif final == "i" and initial in ("zh", "ch", "sh", "r"):
        final = "iii"
    elif final == "i" and initial in ("z", "c", "s"):
        final = "ii"
    return initial, final, tone


def syllable_phonemes(key: str) -> str:
    initial, final, tone = split_syllable(key)
    parts = [p for p in (initial, final, tone) if p]
    missing = [p for p in parts if p not in ZH_MAP]
    if missing:
        raise ValueError(f"Âm tiết {key}: chưa có âm vị cho {missing}")
    return "".join(ZH_MAP[p] for p in parts)


def audio_key(plain: str, tone: int) -> str:
    """Giống audioKey trong src/core/phonics/syllables.ts: ("lü", 4) -> "lv4"."""
    return f"{plain.replace('ü', 'v')}{tone}"


# ---------- Đọc nội dung ----------

def read_syllables(content: Path | None = None) -> list[str]:
    data = json.loads((Path(__file__).parent / "syllables.json").read_text("utf-8"))
    return [audio_key(plain, tone) for plain in data["syllables"] for tone in (1, 2, 3, 4)]


def human_syllables(source: Path | None) -> dict[str, Path]:
    """Âm tiết có bản ghi người thật trong audio-cmn: khóa ("hao3") -> file. Không có nguồn thì rỗng."""
    if source is None:
        return {}
    found: dict[str, Path] = {}
    for path in sorted((source / "64k" / "syllabs").glob("cmn-*.mp3")):
        match = re.fullmatch(r"cmn-([a-z]+[1-5])\.mp3", path.name)
        if match:
            found[match.group(1)] = path
    # Nguồn đặt tên jù là "jv4" (ü viết v), app dùng "ju4".
    if "jv4" in found and "ju4" not in found:
        found["ju4"] = found.pop("jv4")
    return found


def read_texts(content: Path) -> dict[str, dict]:
    """Khóa tra cứu -> {"text", "speaker"}: câu, từ, từng chữ trong câu, tên riêng."""
    found: dict[str, dict] = {}

    def add(text: str, speaker: str | None = None) -> None:
        key = clip_key(text)
        if not key:
            return
        entry = found.setdefault(key, {"text": text, "speaker": None})
        if speaker and not entry["speaker"]:
            entry["speaker"] = speaker

    for path in sorted((content / "words").glob("*.json")):
        for word in json.loads(path.read_text("utf-8")):
            add(word["hanzi"])
    for path in sorted((content / "units").glob("*.json")):
        unit = json.loads(path.read_text("utf-8"))
        speakers = {
            line["sentence"]: line["speaker"]
            for lesson in unit["lessons"]
            for line in lesson.get("dialogue", [])
        }
        for sentence in unit["sentences"]:
            add(sentence["zh"], speakers.get(sentence["id"]))
            for token in sentence["tokens"]:
                add(token)
        for name in unit.get("names", []):
            add(name["zh"])
    for path in sorted((content / "stories").glob("*.json")):
        story = json.loads(path.read_text("utf-8"))
        for line in story["lines"]:
            add(line["zh"], line.get("speaker"))
            for token in line["tokens"]:
                add(token)
            # Lời thoại sai ở chỗ chọn cũng cần tiếng (nghe được từng chữ, cả câu).
            for wrong in line.get("choice", {}).get("wrong", []):
                add(wrong["zh"], line.get("speaker"))
                for token in wrong["tokens"]:
                    add(token)
        for name in story.get("names", []):
            add(name["zh"])
    return found


def file_name(voice: str, text: str) -> str:
    """Tên đổi khi đổi chữ, giọng hay cách tạo, nên máy người học không phát nhầm file cũ."""
    recipe = "|".join([RECIPE, REVISION, voice, str(SPEED), text])
    return hashlib.sha256(recipe.encode("utf-8")).hexdigest()[:16] + ".mp3"


def make_jobs(
    texts: dict[str, dict], syllables: list[str], human: dict[str, Path] | None = None
) -> dict[str, dict]:
    """Tên file (kèm thư mục) -> việc Kokoro cần làm. Âm tiết đã có người thật thì bỏ qua."""
    human = human or {}
    jobs: dict[str, dict] = {}
    for key, entry in texts.items():
        voice = voice_for(entry["text"], entry["speaker"])
        jobs[f"clips/{file_name(voice, key)}"] = {
            "key": key, "voice": voice, "text": key, "phonemes": None,
        }
    for key in syllables:
        if key in human:
            continue
        ps = syllable_phonemes(key)
        jobs[f"syllables/{file_name(FEMALE_VOICE, 'ps:' + key + ':' + ps)}"] = {
            "key": key, "voice": FEMALE_VOICE, "text": key, "phonemes": ps,
        }
    return jobs


# ---------- Kokoro ----------

def kokoro_synth():
    """Nạp model một lần; trả về hàm (giọng, câu, âm vị) -> các mẫu âm thanh float32."""
    import numpy
    from huggingface_hub import hf_hub_download
    from kokoro import KModel, KPipeline
    from misaki.zh_frontend import ZH_MAP as MISAKI_ZH_MAP

    for symbol, mapped in ZH_MAP.items():  # bản misaki khác bảng đã chép thì dừng, đừng tạo tiếng sai
        if MISAKI_ZH_MAP.get(symbol) != mapped:
            raise RuntimeError(f"ZH_MAP của misaki khác bảng trong script ở '{symbol}'.")

    def fetch(name: str) -> str:
        return hf_hub_download(repo_id=REPO_ID, filename=name, revision=REVISION)

    model = KModel(repo_id=REPO_ID, config=fetch("config.json"), model=fetch(WEIGHTS)).eval()
    pipeline = KPipeline(lang_code="z", repo_id=REPO_ID, model=model)

    def speed(length: int) -> float:
        # Câu dài model hay đọc gấp nên giảm dần (theo mẫu samples/make_zh.py của model).
        return SPEED * max(0.8, min(1.0, 1 - (length - 83) / 500))

    def synth(voice: str, text: str, phonemes: str | None):
        voice_path = fetch(f"voices/{voice}.pt")
        if phonemes is not None:
            pack = pipeline.load_voice(voice_path)
            result = KPipeline.infer(model, phonemes, pack, SPEED)
            parts = [result.audio.numpy()]
        else:
            results = pipeline(text, voice=voice_path, speed=speed)
            parts = [r.audio.numpy() for r in results if r.audio is not None]
        if not parts:
            raise RuntimeError(f"Không tạo được tiếng cho: {text}")
        return numpy.concatenate(parts).astype(numpy.float32)

    return synth


def encode_mp3(samples, target: Path) -> None:
    """Ghi MP3 một kênh 64 kbps; chỉ đặt tên thật khi ffmpeg xong hẳn."""
    target.parent.mkdir(parents=True, exist_ok=True)
    partial = target.with_suffix(".part")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
         "-i", "pipe:0", "-b:a", "64k", "-f", "mp3", str(partial)],
        input=samples.tobytes(),
        check=True,
    )
    partial.replace(target)


# ---------- Trang nghe thử ----------

PAGE = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<style>
body {{ font-family: system-ui, sans-serif; margin: 0 auto; max-width: 40rem; padding: 1rem; }}
li {{ margin-bottom: 1.5rem; }}
.zh {{ font-size: 1.5rem; }}
audio {{ display: block; width: 100%; }}
</style>
</head>
<body>
<h1>{title}</h1>
<p>{note}</p>
<ol>
{items}
</ol>
<script>
// Mỗi lúc chỉ phát một câu.
document.addEventListener('play', (event) => {{
  for (const audio of document.querySelectorAll('audio')) {{
    if (audio !== event.target) audio.pause();
  }}
}}, true);
</script>
</body>
</html>
"""

ITEM = """<li>
<div class="zh" lang="zh-CN">{head}</div>
<div>{detail}</div>
<audio controls preload="none" src="{src}"></audio>
</li>"""

# Cặp âm hay nhầm và vài âm khó, để nghe đủ bốn thanh.
SYLLABLE_SAMPLES = ["ma", "ba", "ni", "shi", "zhi", "ju", "lv", "xue", "wo", "yi", "chong", "hao"]


def page(title: str, note: str, rows: list[tuple[str, str, str]]) -> str:
    items = "\n".join(
        ITEM.format(head=html.escape(h), detail=html.escape(d), src=s) for h, d, s in rows
    )
    return PAGE.format(title=title, note=note, items=items)


def listening_pages(
    clips: dict[str, str], jobs: dict[str, dict], texts: dict[str, dict], human: dict[str, Path]
):
    longest = sorted(texts, key=lambda k: -len(k))[:SAMPLES]
    rows = [(key, FEMALE_VOICE, clips[key]) for key in sorted(longest, key=list(texts).index)]
    sentences = page(
        f"Nghe thử {len(rows)} câu",
        "Ghi lại số câu đọc sai chữ, sai thanh, bị cụt hoặc có tiếng lạ. Dòng nhỏ là giọng đã dùng.",
        rows,
    )
    wanted = [audio_key(plain, tone) for plain in SYLLABLE_SAMPLES for tone in (1, 2, 3, 4)]
    srows = [
        (k, "người thật (audio-cmn)" if k in human else f"{syllable_phonemes(k)} · {FEMALE_VOICE}",
         clips[k])
        for k in wanted
        if k in clips
    ]
    sylls = page(
        "Nghe thử âm tiết lẻ",
        "Mỗi âm có đủ bốn thanh. Nghe xem thanh 1, 2, 3, 4 có khác nhau rõ không.",
        srows,
    )
    return sentences, sylls


def build(
    content: Path, site: Path, cache: Path, load_synth=kokoro_synth, source: Path | None = None
) -> dict:
    texts = read_texts(content)
    if not texts:
        raise RuntimeError("Không tìm thấy từ hoặc câu nào trong content.")
    syllables = read_syllables(content)
    human = human_syllables(source)
    jobs = make_jobs(texts, syllables, human)

    cache.mkdir(parents=True, exist_ok=True)
    synth = None
    made = 0
    for path, job in jobs.items():
        name = path.replace("/", "_")
        saved = cache / name
        if not saved.exists():
            synth = synth or load_synth()
            audio = synth(job["voice"], job["text"], job["phonemes"])
            if len(audio) < RATE // 5:  # ngắn hơn 0,2 giây là hỏng
                raise RuntimeError(f"Tiếng quá ngắn ({job['voice']}): {job['text']}")
            encode_mp3(audio, saved)
            made += 1
            print(f"[{made}] {job['voice']} {job['text']}", flush=True)
        target = site / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(saved, target)

    # Bỏ file không còn dùng để bộ nhớ đệm không phình mãi.
    keep = {path.replace("/", "_") for path in jobs}
    for old in cache.iterdir():
        if old.name not in keep:
            old.unlink()

    clips = {job["key"]: path for path, job in jobs.items()}
    for key in syllables:  # bản người thật chép nguyên, đặt tên theo âm tiết
        if key in human:
            target = site / "syllables" / f"{key}.mp3"
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(human[key], target)
            clips[key] = f"syllables/{key}.mp3"
    site.mkdir(parents=True, exist_ok=True)
    (site / "index.json").write_text(
        json.dumps({"version": 2, "clips": clips}, ensure_ascii=False), "utf-8"
    )
    sentences, sylls = listening_pages(clips, jobs, texts, human)
    (site / "nghe-thu.html").write_text(sentences, "utf-8")
    (site / "nghe-thu-am-tiet.html").write_text(sylls, "utf-8")
    (site / "index.html").write_text(CREDITS_HUMAN if human else CREDITS, "utf-8")
    return {"clips": len(clips), "syllables": len(syllables), "human": len(human), "made": made}


CREDITS = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kho âm thanh Trúc Hán</title>
</head>
<body>
<h1>Kho âm thanh Trúc Hán</h1>
<p>Từ và câu do máy tạo bằng
<a href="https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh">Kokoro-82M-v1.1-zh</a>
(giấy phép Apache 2.0; dữ liệu tiếng Trung do LongMaoData cung cấp).</p>
<ul>
<li><a href="nghe-thu.html">Nghe thử câu</a></li>
<li><a href="nghe-thu-am-tiet.html">Nghe thử âm tiết</a></li>
</ul>
</body>
</html>
"""

CREDITS_HUMAN = CREDITS.replace(
    "<ul>",
    """<p>Âm tiết pinyin lẻ: bản ghi người thật lấy từ
<a href="https://github.com/hugolpz/audio-cmn">hugolpz/audio-cmn</a>, giấy phép CC BY-SA
(âm tiết: Chen Wang; nén và đặt tên file: Hugo Lopez). Thay đổi ở đây: chép bản 64 kbps
và bỏ tiền tố "cmn-" trong tên file; không sửa âm thanh. Âm tiết nào nguồn thiếu thì
máy đọc bù.</p>
<ul>""",
    1,
)


if __name__ == "__main__":
    if len(sys.argv) not in (4, 5):
        raise SystemExit("Cách dùng: sentences.py <content> <site> <cache> [audio-cmn]")
    paths = [Path(arg) for arg in sys.argv[1:5]]
    done = build(paths[0], paths[1], paths[2], source=paths[3] if len(paths) == 4 else None)
    print(
        f"Xong: {done['clips']} tiếng (gồm {done['syllables']} âm tiết, "
        f"{done['human']} bản người thật), Kokoro tạo mới {done['made']} file."
    )
