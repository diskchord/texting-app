from __future__ import annotations

import json
import random
import shutil
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "static" / "message-diff.js"
NODE = shutil.which("node")
NODE_SCRIPT = r"""
const fs = require("node:fs");
const source = fs.readFileSync(process.argv[1], "utf8");
const cases = JSON.parse(fs.readFileSync(0, "utf8"));
import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`)
  .then(({ messageTextDiff }) => {
    process.stdout.write(JSON.stringify(cases.map(([before, after]) => messageTextDiff(before, after))));
  })
  .catch(error => { console.error(error); process.exitCode = 1; });
"""


@unittest.skipUnless(NODE, "Node.js is required for message difference tests")
class MessageDiffTests(unittest.TestCase):
    def diff_cases(self, cases: list[tuple[str, str]]) -> list[list[dict[str, str]]]:
        result = subprocess.run(
            [NODE, "-e", NODE_SCRIPT, str(MODULE)],
            input=json.dumps(cases), text=True, capture_output=True, timeout=15, cwd=ROOT,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        return json.loads(result.stdout)

    def assert_reconstructs(self, before: str, after: str, segments: list[dict[str, str]]) -> None:
        self.assertEqual("".join(segment["text"] for segment in segments if segment["type"] != "insert"), before)
        self.assertEqual("".join(segment["text"] for segment in segments if segment["type"] != "delete"), after)
        for index, segment in enumerate(segments):
            self.assertIn(segment["type"], ("equal", "insert", "delete"))
            self.assertTrue(segment["text"])
            if index:
                self.assertNotEqual(segment["type"], segments[index - 1]["type"])

    def test_invoice_correction_highlights_only_the_replaced_word(self) -> None:
        prefix = "We have received the invoice "
        suffix = " the email and are printing it now and we will send payment.  Thank you very much, Alex!"
        self.assertEqual(self.diff_cases([(prefix + "on" + suffix, prefix + "in" + suffix)])[0], [
            {"type": "equal", "text": prefix},
            {"type": "delete", "text": "on"},
            {"type": "insert", "text": "in"},
            {"type": "equal", "text": suffix},
        ])

    def test_separate_word_and_punctuation_changes_keep_intervening_text(self) -> None:
        self.assertEqual(self.diff_cases([("Hello, Alex. Pay today!", "Hello, Rachel. Pay tomorrow?")])[0], [
            {"type": "equal", "text": "Hello, "},
            {"type": "delete", "text": "Alex"},
            {"type": "insert", "text": "Rachel"},
            {"type": "equal", "text": ". Pay "},
            {"type": "delete", "text": "today!"},
            {"type": "insert", "text": "tomorrow?"},
        ])

    def test_insertions_deletions_unchanged_and_empty_versions(self) -> None:
        cases = [("", ""), ("same", "same"), ("", "added\n"), ("removed\n", ""),
                 ("Hello Alex", "Hello dear Alex"), ("Hello dear Alex", "Hello Alex")]
        results = self.diff_cases(cases)
        self.assertEqual(results[:4], [[], [{"type": "equal", "text": "same"}],
                                     [{"type": "insert", "text": "added\n"}],
                                     [{"type": "delete", "text": "removed\n"}]])
        self.assertIn({"type": "insert", "text": "dear "}, results[4])
        self.assertIn({"type": "delete", "text": "dear "}, results[5])
        for (before, after), segments in zip(cases, results):
            self.assert_reconstructs(before, after, segments)

    def test_reverting_a_revision_compares_against_the_immediately_previous_version(self) -> None:
        first = "Pay on Monday."
        second = "Pay on Tuesday."
        forward, reverted = self.diff_cases([(first, second), (second, first)])
        self.assertIn({"type": "delete", "text": "Monday"}, forward)
        self.assertIn({"type": "insert", "text": "Tuesday"}, forward)
        self.assertIn({"type": "delete", "text": "Tuesday"}, reverted)
        self.assertIn({"type": "insert", "text": "Monday"}, reverted)

    def test_unicode_whitespace_and_html_are_preserved_without_normalizing_or_rendering(self) -> None:
        cases = [
            ("Cafe\u0301 👩🏽‍💻\r\nשלום\t世界\u00a0", "Café 👩🏽‍🔬\nשלום\t世界\u00a0"),
            ("<img src=x onerror=alert(1)> & old", "<script>alert('x')</script> & new"),
            ("Line one\nLine two", "Line one\n\nLine two!"),
            ("yes\u2028now", "yes\u2029now"),
        ]
        for (before, after), segments in zip(cases, self.diff_cases(cases)):
            self.assert_reconstructs(before, after, segments)
        self.assertEqual(self.diff_cases([("Cafe\u0301!", "Café!")])[0], [
            {"type": "delete", "text": "Cafe\u0301"},
            {"type": "insert", "text": "Café"},
            {"type": "equal", "text": "!"},
        ])

    def test_small_edits_in_long_messages_still_highlight_the_exact_word(self) -> None:
        prefix = "unchanged prefix " * 10_000
        suffix = " unchanged suffix" * 10_000
        before, after = prefix + "on" + suffix, prefix + "in" + suffix
        segments = self.diff_cases([(before, after)])[0]
        self.assert_reconstructs(before, after, segments)
        self.assertEqual([segment for segment in segments if segment["type"] != "equal"], [
            {"type": "delete", "text": "on"}, {"type": "insert", "text": "in"},
        ])

    def test_large_rewrites_use_a_coarse_diff_with_common_ends_preserved(self) -> None:
        before = "Start " + " ".join(f"old{index}" for index in range(10_000)) + " finish"
        after = "Start " + " ".join(f"new{index}" for index in range(10_000)) + " finish"
        segments = self.diff_cases([(before, after)])[0]
        self.assert_reconstructs(before, after, segments)
        self.assertEqual([segment["type"] for segment in segments], ["equal", "delete", "insert", "equal"])
        self.assertEqual(segments[0]["text"], "Start ")
        self.assertEqual(segments[-1]["text"], " finish")

    def test_varied_edits_always_reconstruct_both_versions(self) -> None:
        randomizer = random.Random(29)
        tokens = ["invoice", "in", "on", " ", "  ", "\n", "\t", "!", ".", "é", "e\u0301", "世界", "👩🏽‍💻", "<b>"]
        cases = []
        for _ in range(150):
            original = [randomizer.choice(tokens) for _ in range(randomizer.randrange(35))]
            edited = original.copy()
            for _ in range(randomizer.randrange(1, 8)):
                position = randomizer.randrange(len(edited) + 1)
                edited[position:position + randomizer.randrange(3)] = [randomizer.choice(tokens)]
            cases.append(("".join(original), "".join(edited)))
        for (before, after), segments in zip(cases, self.diff_cases(cases)):
            self.assert_reconstructs(before, after, segments)


if __name__ == "__main__":
    unittest.main()
