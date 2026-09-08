from __future__ import annotations

import random
import tempfile
import unittest
from pathlib import Path
from urllib.parse import unquote, urlparse

from PIL import Image, ImageDraw

from texting_app.mms_media import prepare_mms_media


class MmsMediaTests(unittest.TestCase):
    base_url = "https://switchboard.example/uploads"
    media_budget = 550_000

    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)
        self.upload_dir = Path(self.temp_dir.name)

    def url(self, filename: str) -> str:
        return f"{self.base_url}/{filename}"

    def local_path(self, url: str) -> Path:
        return self.upload_dir / unquote(Path(urlparse(url).path).name)

    def prepare(self, urls: list[str]) -> list[str]:
        return prepare_mms_media(urls, upload_dir=self.upload_dir, base_url=self.base_url)

    def noisy_jpeg(
        self,
        filename: str,
        *,
        size: tuple[int, int] = (1600, 1200),
        quality: int = 96,
        orientation: int | None = None,
    ) -> Path:
        pixels = random.Random(17).randbytes(size[0] * size[1] * 3)
        image = Image.frombytes("RGB", size, pixels)
        exif = Image.Exif()
        if orientation is not None:
            exif[274] = orientation
            exif[270] = "Original camera metadata"
            ImageDraw.Draw(image).rectangle((0, 0, 300, 300), fill=(250, 0, 0))
        path = self.upload_dir / filename
        image.save(path, format="JPEG", quality=quality, exif=exif)
        return path

    def test_large_photo_fits_mms_budget_and_keeps_exif_orientation_and_original(self) -> None:
        original = self.noisy_jpeg("camera.jpg", orientation=6)
        original_bytes = original.read_bytes()
        self.assertGreater(len(original_bytes), self.media_budget)
        original_url = self.url(original.name) + "?download=1#preview"

        result = self.prepare([original_url])

        self.assertEqual(len(result), 1)
        self.assertNotEqual(result[0], original_url)
        self.assertEqual(original.read_bytes(), original_bytes)
        prepared = self.local_path(result[0])
        self.assertLessEqual(prepared.stat().st_size, self.media_budget)
        parsed = urlparse(result[0])
        self.assertEqual((parsed.scheme, parsed.netloc), ("https", "switchboard.example"))
        self.assertEqual(str(Path(parsed.path).parent), "/uploads")
        self.assertEqual((parsed.query, parsed.fragment), ("download=1", "preview"))
        with Image.open(prepared) as image:
            image.load()
            self.assertEqual(image.format, "JPEG")
            self.assertGreater(image.height, image.width)
            self.assertAlmostEqual(image.height / image.width, 4 / 3, delta=0.02)
            self.assertIn(image.getexif().get(274), (None, 1))
            # EXIF orientation 6 rotates the original red top-left corner clockwise.
            red, green, blue = image.convert("RGB").getpixel(
                (int(image.width * 0.9), int(image.height * 0.1))
            )
            self.assertGreater(red, 180)
            self.assertLess(green, 60)
            self.assertLess(blue, 60)
        with Image.open(original) as image:
            self.assertEqual(image.getexif().get(274), 6)
            self.assertEqual(image.getexif().get(270), "Original camera metadata")

    def test_multiple_attachments_share_one_total_budget_and_keep_small_photo(self) -> None:
        originals = [
            self.noisy_jpeg("small.jpg", size=(640, 400), quality=75),
            self.noisy_jpeg("large-first.jpg", size=(1100, 900)),
            self.noisy_jpeg("large-second.jpg", size=(1200, 900)),
        ]
        original_bytes = {path: path.read_bytes() for path in originals}
        original_urls = [self.url(path.name) for path in originals]
        self.assertLess(originals[0].stat().st_size, self.media_budget / 3)
        self.assertGreater(sum(len(data) for data in original_bytes.values()), self.media_budget)

        result = self.prepare(original_urls)

        self.assertEqual(len(result), 3)
        self.assertEqual(result[0], original_urls[0])
        self.assertNotEqual(result[1], original_urls[1])
        self.assertNotEqual(result[2], original_urls[2])
        self.assertLessEqual(sum(self.local_path(url).stat().st_size for url in result), self.media_budget)
        for path, data in original_bytes.items():
            self.assertEqual(path.read_bytes(), data)
        for url in result:
            with Image.open(self.local_path(url)) as image:
                image.load()

    def test_small_supported_images_pass_through_without_new_files(self) -> None:
        urls = []
        originals = {}
        for filename, image_format in (("small.jpg", "JPEG"), ("small.png", "PNG"), ("small.gif", "GIF")):
            path = self.upload_dir / filename
            Image.new("RGB", (40, 30), (50, 100, 150)).save(path, format=image_format)
            urls.append(self.url(filename))
            originals[path] = path.read_bytes()

        self.assertEqual(self.prepare(urls), urls)

        self.assertEqual(set(self.upload_dir.iterdir()), set(originals))
        for path, data in originals.items():
            self.assertEqual(path.read_bytes(), data)

    def test_small_document_consumes_the_shared_budget_before_photo_compression(self) -> None:
        document = self.upload_dir / "document.pdf"
        document.write_bytes(b"%PDF-1.4\n" + b"0" * 200_000)
        photo = self.noisy_jpeg("photo.jpg")
        urls = [self.url(document.name), self.url(photo.name)]

        result = self.prepare(urls)

        self.assertEqual(result[0], urls[0])
        self.assertNotEqual(result[1], urls[1])
        self.assertLessEqual(sum(self.local_path(url).stat().st_size for url in result), self.media_budget)

    def test_oversized_animated_gif_is_rejected_without_discarding_frames(self) -> None:
        frames = []
        for seed in (1, 2):
            image = Image.frombytes("P", (700, 700), random.Random(seed).randbytes(700 * 700))
            image.putpalette([channel for shade in range(256) for channel in (shade, shade, shade)])
            frames.append(image)
        original = self.upload_dir / "animation.gif"
        frames[0].save(original, save_all=True, append_images=frames[1:], duration=100, loop=0, optimize=False)
        original_bytes = original.read_bytes()
        self.assertGreater(len(original_bytes), self.media_budget)
        with Image.open(original) as image:
            self.assertTrue(image.is_animated)

        with self.assertRaisesRegex(ValueError, "(?i)(animat|frames)"):
            self.prepare([self.url(original.name)])

        self.assertEqual(original.read_bytes(), original_bytes)

    def test_oversized_document_is_rejected_with_a_clear_size_error(self) -> None:
        original = self.upload_dir / "large-document.pdf"
        original.write_bytes(b"%PDF-1.4\n" + b"0" * self.media_budget)
        original_bytes = original.read_bytes()

        with self.assertRaisesRegex(ValueError, "(?i)(large|size|smaller|MMS)"):
            self.prepare([self.url(original.name)])

        self.assertEqual(original.read_bytes(), original_bytes)

    def test_invalid_image_is_rejected_with_a_clear_image_error(self) -> None:
        original = self.upload_dir / "broken.jpg"
        original.write_bytes(b"not a JPEG" * self.media_budget)

        with self.assertRaisesRegex(ValueError, "(?i)(image|decode|read|invalid)"):
            self.prepare([self.url(original.name)])

    def test_remote_urls_with_a_matching_local_basename_are_untouched(self) -> None:
        original = self.noisy_jpeg("photo.jpg")
        urls = [
            "https://unrelated.example/uploads/photo.jpg",
            "http://switchboard.example/uploads/photo.jpg",
            "https://switchboard.example/other/photo.jpg",
            "https://switchboard.example/uploads-other/photo.jpg",
            "https://switchboard.example/uploads/nested/photo.jpg",
        ]

        self.assertEqual(self.prepare(urls), urls)
        self.assertEqual(list(self.upload_dir.iterdir()), [original])

    def test_excess_attachment_count_has_a_clear_error(self) -> None:
        urls = [f"https://unrelated.example/{index}.jpg" for index in range(11)]

        with self.assertRaisesRegex(ValueError, "10"):
            self.prepare(urls)


if __name__ == "__main__":
    unittest.main()
