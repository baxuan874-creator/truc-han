"""Kiểm thử script tạo tiếng: python -m unittest scripts/audio/test_sentences.py (không cần Kokoro)."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import sentences as s  # noqa: E402

CONTENT = Path(__file__).resolve().parents[2] / "content"


class VoiceTest(unittest.TestCase):
    def test_toan_bo_giong_nu(self):
        self.assertEqual(s.voice_for("你好"), s.FEMALE_VOICE)
        self.assertEqual(s.voice_for("你好", "Thầy giáo"), s.FEMALE_VOICE)
        self.assertEqual(s.voice_for("谢谢！"), s.voice_for("谢谢"))
        texts = s.read_texts(CONTENT)
        jobs = s.make_jobs(texts, s.read_syllables(CONTENT))
        self.assertEqual({job["voice"] for job in jobs.values()}, {s.FEMALE_VOICE})

    def test_doi_giong_thi_doi_ten_file(self):
        self.assertNotEqual(s.file_name("zm_010", "你"), s.file_name("zf_001", "你"))
        self.assertNotEqual(s.file_name("zf_001", "你"), s.file_name("zf_001", "你好"))


class SyllableTest(unittest.TestCase):
    CASES = {
        "a1": ("", "a", "1"), "ma1": ("m", "a", "1"), "hao3": ("h", "ao", "3"),
        "lv4": ("l", "v", "4"), "lve4": ("l", "ve", "4"), "ju4": ("j", "v", "4"),
        "xue2": ("x", "ve", "2"), "qun2": ("q", "vn", "2"), "juan1": ("j", "van", "1"),
        "zhi1": ("zh", "iii", "1"), "ri4": ("r", "iii", "4"), "si4": ("s", "ii", "4"),
        "zi3": ("z", "ii", "3"), "liu2": ("l", "iou", "2"), "gui4": ("g", "uei", "4"),
        "dun1": ("d", "uen", "1"), "yi1": ("", "i", "1"), "ya1": ("", "ia", "1"),
        "you3": ("", "iou", "3"), "yue4": ("", "ve", "4"), "yuan2": ("", "van", "2"),
        "yun2": ("", "vn", "2"), "yong3": ("", "iong", "3"), "ying1": ("", "ing", "1"),
        "wu3": ("", "u", "3"), "wo3": ("", "uo", "3"), "wei4": ("", "uei", "4"),
        "wen2": ("", "uen", "2"), "weng1": ("", "ueng", "1"), "er2": ("", "er", "2"),
        "chong2": ("ch", "ong", "2"), "bo1": ("b", "o", "1"), "bie2": ("b", "ie", "2"),
        "jiong3": ("j", "iong", "3"), "shuang1": ("sh", "uang", "1"),
    }

    def test_tach_dung(self):
        for key, expected in self.CASES.items():
            self.assertEqual(s.split_syllable(key), expected, key)

    def test_moi_am_tiet_trong_bang_co_am_vi(self):
        keys = s.read_syllables(CONTENT)
        self.assertEqual(len(keys), len(set(keys)))
        self.assertGreaterEqual(len(keys), 1600)
        for key in keys:
            self.assertTrue(s.syllable_phonemes(key), key)

    def test_am_vi(self):
        self.assertEqual(s.syllable_phonemes("hao3"), "ㄏㄠ3")
        self.assertEqual(s.syllable_phonemes("a1"), "ㄚ1")

    def test_khoa_giong_app(self):
        self.assertEqual(s.audio_key("lüe", 4), "lve4")
        self.assertEqual(s.audio_key("ju", 4), "ju4")

    def test_tu_choi_khoa_sai(self):
        with self.assertRaises(ValueError):
            s.split_syllable("好")


def fake_source(root: Path, names: list[str]) -> Path:
    folder = root / "64k" / "syllabs"
    folder.mkdir(parents=True)
    for name in names:
        (folder / name).write_bytes(b"human")
    return root


class HumanTest(unittest.TestCase):
    def test_doc_nguon_audio_cmn(self):
        with tempfile.TemporaryDirectory() as tmp:
            source = fake_source(
                Path(tmp), ["cmn-hao3.mp3", "cmn-lv4.mp3", "cmn-jv4.mp3", "cmn-_a1.mp3", "x.mp3"]
            )
            found = s.human_syllables(source)
        self.assertEqual(sorted(found), ["hao3", "ju4", "lv4"])  # jv4 của nguồn là ju4 của app
        self.assertEqual(s.human_syllables(None), {})

    def test_am_tiet_co_nguoi_that_thi_kokoro_bo_qua(self):
        texts = s.read_texts(CONTENT)
        jobs = s.make_jobs(texts, s.read_syllables(CONTENT), {"ma1": Path("x")})
        keys = [job["key"] for job in jobs.values()]
        self.assertNotIn("ma1", keys)
        self.assertIn("ma2", keys)


class BuildTest(unittest.TestCase):
    def test_doc_noi_dung_that(self):
        texts = s.read_texts(CONTENT)
        self.assertIn("你好", texts)
        self.assertIn("老师", texts)  # từ và chữ trong câu
        self.assertEqual(texts["你好"]["speaker"] in (None, "Cô giáo", "Học sinh"), True)

    def test_build_ghi_index_loai_2(self):
        texts = s.read_texts(CONTENT)
        jobs = s.make_jobs(texts, s.read_syllables(CONTENT))
        paths = list(jobs)
        self.assertEqual(len(paths), len(set(paths)))
        self.assertTrue(all(p.startswith(("clips/", "syllables/")) for p in paths))

        class Samples(list):
            def tobytes(self):
                return b"\0" * 10

        def synth(voice, text, phonemes):
            return Samples([0] * s.RATE)

        with tempfile.TemporaryDirectory() as tmp:
            site, cache = Path(tmp, "site"), Path(tmp, "cache")
            original = s.encode_mp3
            s.encode_mp3 = lambda samples, target: (
                target.parent.mkdir(parents=True, exist_ok=True),
                target.write_bytes(b"mp3"),
            )
            source = fake_source(Path(tmp, "cmn"), ["cmn-ma1.mp3"])
            try:
                done = s.build(CONTENT, site, cache, load_synth=lambda: synth, source=source)
                again = s.build(CONTENT, site, cache, load_synth=lambda: synth, source=source)
            finally:
                s.encode_mp3 = original
            index = json.loads(Path(site, "index.json").read_text("utf-8"))
            self.assertEqual(index["version"], 2)
            self.assertEqual(len(index["clips"]), done["clips"])
            self.assertEqual(index["clips"]["ma1"], "syllables/ma1.mp3")  # người thật
            self.assertEqual(Path(site, "syllables", "ma1.mp3").read_bytes(), b"human")
            self.assertRegex(index["clips"]["ma2"], r"^syllables/[0-9a-f]{16}\.mp3$")  # Kokoro bù
            self.assertEqual(done["human"], 1)
            self.assertIn("你好", index["clips"])
            self.assertEqual(again["made"], 0)  # lần sau dùng lại bộ nhớ đệm
            for path in index["clips"].values():
                self.assertTrue(Path(site, path).exists(), path)
            self.assertTrue(Path(site, "nghe-thu.html").exists())
            self.assertTrue(Path(site, "nghe-thu-am-tiet.html").exists())


if __name__ == "__main__":
    unittest.main()
