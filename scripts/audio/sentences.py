"""Tạo âm thanh câu bằng Kokoro, chạy trong Actions của kho truc-han-audio (sau buildStore.ts):

    python app/scripts/audio/sentences.py app/content site kokoro-cache

Thêm vào site/ thư mục sentences/, mục "sentences" trong index.json và trang nghe-thu.html.
File đã tạo nằm trong kokoro-cache/ nên lần sau chỉ tạo câu mới hoặc câu đã đổi.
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
VOICE = "zf_001"  # giọng dùng trong app (nữ)
OTHER_VOICE = "zm_010"  # giọng nam, chỉ để so sánh ở trang nghe thử
SPEED = 0.9  # chậm hơn bình thường một chút cho người học
RECIPE = "1"  # tăng khi đổi cách tạo tiếng, để mọi file được tạo lại với tên mới
RATE = 24000
SAMPLES = 20

# Giống hệt clipKey trong src/core/audio/clips.ts.
LEADING = re.compile(r"^[\s“”\"'‘’（(《]+")
TRAILING = re.compile(r"[\s。！？，、；：.!?,;:“”\"'‘’）)》…]+$")


def clip_key(text: str) -> str:
    return TRAILING.sub("", LEADING.sub("", unicodedata.normalize("NFC", text)))


def read_sentences(content: Path) -> list[dict]:
    """Mọi câu trong content/units và content/stories, bỏ câu trùng chữ."""
    found: dict[str, dict] = {}
    for path in sorted((content / "units").glob("*.json")):
        for sentence in json.loads(path.read_text("utf-8"))["sentences"]:
            found.setdefault(sentence["zh"], sentence)
    for path in sorted((content / "stories").glob("*.json")):
        for sentence in json.loads(path.read_text("utf-8"))["lines"]:
            found.setdefault(sentence["zh"], sentence)
    return list(found.values())


def file_name(voice: str, text: str) -> str:
    """Tên đổi khi đổi chữ, giọng hay cách tạo, nên máy người học không phát nhầm file cũ."""
    recipe = "|".join([RECIPE, REVISION, voice, str(SPEED), text])
    return hashlib.sha256(recipe.encode("utf-8")).hexdigest()[:16] + ".mp3"


def app_clips(sentences: list[dict], recorded: set[str]) -> dict[str, str]:
    """Khóa tra cứu -> câu cần tạo. Chữ đã có bản ghi người thật thì không tạo."""
    plan: dict[str, str] = {}
    for sentence in sentences:
        key = clip_key(sentence["zh"])
        if not key or key in recorded:
            continue
        if key in plan:
            print(f"Chú ý: '{sentence['zh']}' dùng chung tiếng với '{plan[key]}'.")
            continue
        plan[key] = sentence["zh"]
    return plan


def test_set(sentences: list[dict]) -> list[dict]:
    """20 câu để nghe thử: ưu tiên câu dài, giữ thứ tự trong bài."""
    longest = sorted(sentences, key=lambda s: -len(clip_key(s["zh"])))[:SAMPLES]
    chosen = {s["zh"] for s in longest}
    return [s for s in sentences if s["zh"] in chosen]


def kokoro_synth():
    """Nạp model một lần; trả về hàm (giọng, câu) -> các mẫu âm thanh float32."""
    import numpy
    from huggingface_hub import hf_hub_download
    from kokoro import KModel, KPipeline

    def fetch(name: str) -> str:
        return hf_hub_download(repo_id=REPO_ID, filename=name, revision=REVISION)

    model = KModel(repo_id=REPO_ID, config=fetch("config.json"), model=fetch(WEIGHTS)).eval()
    pipeline = KPipeline(lang_code="z", repo_id=REPO_ID, model=model)

    def speed(length: int) -> float:
        # Câu dài model hay đọc gấp nên giảm dần (theo mẫu samples/make_zh.py của model).
        return SPEED * max(0.8, min(1.0, 1 - (length - 83) / 500))

    def synth(voice: str, text: str):
        results = pipeline(text, voice=fetch(f"voices/{voice}.pt"), speed=speed)
        parts = [r.audio.numpy() for r in results if r.audio is not None]
        if not parts:
            raise RuntimeError(f"Không tạo được tiếng cho câu: {text}")
        return numpy.concatenate(parts).astype(numpy.float32)

    return synth


def encode_mp3(samples, target: Path) -> None:
    """Ghi MP3 một kênh 64 kbps; chỉ đặt tên thật khi ffmpeg xong hẳn."""
    partial = target.with_suffix(".part")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
         "-i", "pipe:0", "-b:a", "64k", "-f", "mp3", str(partial)],
        input=samples.tobytes(),
        check=True,
    )
    partial.replace(target)


PAGE = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nghe thử giọng câu</title>
<style>
body {{ font-family: system-ui, sans-serif; margin: 0 auto; max-width: 40rem; padding: 1rem; }}
li {{ margin-bottom: 1.5rem; }}
.zh {{ font-size: 1.5rem; }}
audio {{ display: block; width: 100%; }}
</style>
</head>
<body>
<h1>Nghe thử {count} câu</h1>
<p>Giọng A ({voice}) đang dùng trong app. Giọng B ({other}) chỉ để so sánh.
Ghi lại số câu đọc sai chữ, sai thanh, bị cụt hoặc có tiếng lạ.</p>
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
<div class="zh" lang="zh-CN">{zh}</div>
<div>{pinyin}</div>
<div>{vi}</div>
<p>A<audio controls preload="none" src="sentences/{a}"></audio></p>
<p>B<audio controls preload="none" src="sentences/{b}"></audio></p>
</li>"""


def listening_page(samples: list[dict]) -> str:
    items = "\n".join(
        ITEM.format(
            zh=html.escape(s["zh"]),
            pinyin=html.escape(s["pinyin"]),
            vi=html.escape(s["vi"]),
            a=file_name(VOICE, s["zh"]),
            b=file_name(OTHER_VOICE, s["zh"]),
        )
        for s in samples
    )
    return PAGE.format(count=len(samples), voice=VOICE, other=OTHER_VOICE, items=items)


def build(content: Path, site: Path, cache: Path, load_synth=kokoro_synth) -> dict:
    sentences = read_sentences(content)
    if not sentences:
        raise RuntimeError("Không tìm thấy câu nào trong content/units.")
    index_path = site / "index.json"
    index = json.loads(index_path.read_text("utf-8"))
    plan = app_clips(sentences, set(index["words"]))
    samples = test_set(sentences)

    jobs = {file_name(VOICE, text): (VOICE, text) for text in plan.values()}
    for sentence in samples:
        for voice in (VOICE, OTHER_VOICE):
            jobs[file_name(voice, sentence["zh"])] = (voice, sentence["zh"])

    cache.mkdir(parents=True, exist_ok=True)
    out = site / "sentences"
    out.mkdir(parents=True, exist_ok=True)
    synth = None
    made = 0
    for name, (voice, text) in jobs.items():
        saved = cache / name
        if not saved.exists():
            synth = synth or load_synth()
            audio = synth(voice, text)
            if len(audio) < RATE // 5:  # ngắn hơn 0,2 giây là hỏng
                raise RuntimeError(f"Tiếng quá ngắn ({voice}): {text}")
            encode_mp3(audio, saved)
            made += 1
            print(f"[{made}] {voice} {text}", flush=True)
        shutil.copyfile(saved, out / name)

    # Bỏ file không còn dùng để bộ nhớ đệm không phình mãi.
    for old in cache.iterdir():
        if old.name not in jobs:
            old.unlink()

    index["sentences"] = {
        key: f"sentences/{file_name(VOICE, text)}" for key, text in plan.items()
    }
    index_path.write_text(json.dumps(index, ensure_ascii=False), "utf-8")
    (site / "nghe-thu.html").write_text(listening_page(samples), "utf-8")
    return {"sentences": len(plan), "samples": len(samples), "made": made}


if __name__ == "__main__":
    if len(sys.argv) != 4:
        raise SystemExit("Cách dùng: sentences.py <content> <site> <cache>")
    done = build(*(Path(arg) for arg in sys.argv[1:4]))
    print(
        f"Xong: {done['sentences']} câu cho app, {done['samples']} câu nghe thử, "
        f"tạo mới {done['made']} file."
    )
