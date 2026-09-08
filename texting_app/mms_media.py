from __future__ import annotations

import io
import mimetypes
import re
import secrets
import tempfile
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit, urlunsplit


# Leave room below a 600 kB carrier limit for text and MMS packaging.
MMS_MEDIA_MAX_BYTES = 550_000
MMS_MEDIA_MAX_FILES = 10
_COMPATIBLE_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif"}


def _local_upload(url: str, upload_dir: Path, base_url: str) -> Path | None:
    parsed = urlsplit(url)
    filename = unquote(parsed.path.rsplit("/", 1)[-1])
    if not filename or filename in {".", ".."} or "/" in filename or "\\" in filename:
        return None
    parent = parsed.path.rsplit("/", 1)[0]
    if base_url:
        base = urlsplit(base_url.rstrip("/"))
        if (parsed.scheme, parsed.netloc, parent) != (base.scheme, base.netloc, base.path):
            return None
    else:
        # Without an explicit public base, uploads use the request's origin.
        # Only recognize our exact upload path and generated filename format.
        if parent != "/uploads" or not re.fullmatch(r"[A-Za-z0-9_-]{22}\.[A-Za-z0-9]{1,12}", filename):
            return None
    path = upload_dir / filename
    if path.is_symlink() or not path.is_file():
        return None
    return path


def _jpeg_bytes(path: Path, max_bytes: int) -> bytes:
    try:
        from PIL import Image, ImageOps
    except ImportError as exc:
        raise ValueError("Image resizing requires Pillow. Install the application's requirements before sending this image.") from exc

    try:
        with Image.open(path) as original:
            if getattr(original, "n_frames", 1) > 1:
                raise ValueError(f"Animated image {path.name} needs resizing for MMS. Send a smaller animation or a still image.")
            image = ImageOps.exif_transpose(original)
            if image.mode in {"RGBA", "LA"} or "transparency" in image.info:
                rgba = image.convert("RGBA")
                image = Image.new("RGB", rgba.size, "white")
                image.paste(rgba, mask=rgba.getchannel("A"))
            else:
                image = image.convert("RGB")
            image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
            while True:
                for quality in (88, 78, 68, 58, 48, 38):
                    encoded = io.BytesIO()
                    image.save(encoded, format="JPEG", quality=quality, optimize=True)
                    data = encoded.getvalue()
                    if len(data) <= max_bytes:
                        return data
                if image.size == (1, 1):
                    break
                image = image.resize(
                    (max(1, int(image.width * 0.75)), max(1, int(image.height * 0.75))),
                    Image.Resampling.LANCZOS,
                )
    except (OSError, Image.DecompressionBombError) as exc:
        raise ValueError(f"Cannot read image {path.name} for MMS. Try a valid JPEG or PNG image.") from exc
    raise ValueError(f"Image {path.name} cannot fit within the MMS size limit. Send fewer or smaller attachments.")


def prepare_mms_media(media_urls: list[str], *, upload_dir: Path, base_url: str = "") -> list[str]:
    """Fit known local uploads into an MMS budget without changing originals.

    Remote media is preserved and never fetched; its size cannot be included in
    the local byte budget. Generated JPEGs remain available for provider fetches
    and retries alongside the original uploads.
    """
    if len(media_urls) > MMS_MEDIA_MAX_FILES:
        raise ValueError(f"MMS supports at most {MMS_MEDIA_MAX_FILES} attachments. Send fewer attachments.")
    result = list(media_urls)
    local_images: dict[int, tuple[Path, int]] = {}
    fixed_size = 0
    for index, url in enumerate(media_urls):
        path = _local_upload(url, Path(upload_dir), base_url)
        if path is None:
            continue
        size = path.stat().st_size
        content_type = mimetypes.guess_type(path.name)[0] or ""
        if content_type.startswith("image/"):
            local_images[index] = (path, size)
        else:
            fixed_size += size
    if fixed_size > MMS_MEDIA_MAX_BYTES:
        raise ValueError("Non-image attachments exceed the MMS size limit. Send smaller files or share a link.")

    available = MMS_MEDIA_MAX_BYTES - fixed_size
    pending = dict(local_images)
    # Keep small compatible images unchanged and divide their unused allowance
    # among the images that still need processing.
    while pending:
        allowance = available // len(pending)
        unchanged = [
            index for index, (path, size) in pending.items()
            if size <= allowance and path.suffix.lower() in _COMPATIBLE_IMAGE_EXTENSIONS
        ]
        if not unchanged:
            break
        for index in unchanged:
            _, size = pending.pop(index)
            available -= size

    prepared: dict[int, bytes] = {}
    for index, (path, _) in pending.items():
        allowance = available // (len(pending) - len(prepared))
        if allowance <= 0:
            raise ValueError("Attachments exceed the MMS size limit. Send fewer or smaller files.")
        prepared[index] = _jpeg_bytes(path, allowance)
        available -= len(prepared[index])

    for index, data in prepared.items():
        filename = f"{secrets.token_urlsafe(16)}.jpg"
        temporary_path: Path | None = None
        try:
            with tempfile.NamedTemporaryFile(dir=upload_dir, prefix=".mms-", suffix=".tmp", delete=False) as temporary:
                temporary_path = Path(temporary.name)
                temporary.write(data)
            temporary_path.chmod(0o644)
            temporary_path.replace(Path(upload_dir) / filename)
        except OSError as exc:
            raise ValueError("Could not save the resized MMS image. Check the upload directory and try again.") from exc
        finally:
            if temporary_path is not None:
                temporary_path.unlink(missing_ok=True)
        parsed = urlsplit(media_urls[index])
        new_path = parsed.path.rsplit("/", 1)[0] + "/" + quote(filename)
        result[index] = urlunsplit(parsed._replace(path=new_path))
    return result
