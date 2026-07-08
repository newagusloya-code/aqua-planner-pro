from __future__ import annotations

import mimetypes
import os
from pathlib import Path
from urllib.parse import unquote


PROJECT_ROOT = Path(__file__).resolve().parent
STATIC_ROOT = Path(os.environ.get("AQUA_PLANNER_STATIC_ROOT", PROJECT_ROOT / ".output" / "public")).resolve()
FALLBACK_LOGO_PATH = "/__l5e/assets-v1/"


def _response(start_response, status: str, body: bytes, headers: list[tuple[str, str]]):
    start_response(status, [("Content-Length", str(len(body))), *headers])
    return [body]


def _content_type(path: Path) -> str:
    return mimetypes.guess_type(path.name)[0] or "application/octet-stream"


def _static_file_for(path_info: str) -> Path | None:
    path = unquote(path_info.split("?", 1)[0])
    path = "/" + path.lstrip("/")

    if path.startswith(FALLBACK_LOGO_PATH):
        fallback = STATIC_ROOT / "cmbi-logo.jpg"
        return fallback if fallback.is_file() else None

    relative = Path(path.lstrip("/"))
    candidate = (STATIC_ROOT / relative).resolve()

    try:
        candidate.relative_to(STATIC_ROOT)
    except ValueError:
        return None

    if candidate.is_file():
        return candidate

    if candidate.is_dir() and (candidate / "index.html").is_file():
        return candidate / "index.html"

    route_index = candidate / "index.html"
    if route_index.is_file():
        return route_index

    if path.startswith("/assets/") or "." in Path(path).name:
        return None

    fallback = STATIC_ROOT / "index.html"
    return fallback if fallback.is_file() else None


def application(environ, start_response):
    method = environ.get("REQUEST_METHOD", "GET")
    if method not in {"GET", "HEAD"}:
        return _response(
            start_response,
            "405 Method Not Allowed",
            b"Method Not Allowed",
            [("Content-Type", "text/plain; charset=utf-8"), ("Allow", "GET, HEAD")],
        )

    path_info = environ.get("PATH_INFO", "/")
    file_path = _static_file_for(path_info)
    if file_path is None:
        return _response(
            start_response,
            "404 Not Found",
            b"Not Found",
            [("Content-Type", "text/plain; charset=utf-8")],
        )

    body = b"" if method == "HEAD" else file_path.read_bytes()
    headers = [("Content-Type", _content_type(file_path))]
    if "/assets/" in file_path.as_posix():
        headers.append(("Cache-Control", "public, max-age=31536000, immutable"))
    else:
        headers.append(("Cache-Control", "no-cache"))

    return _response(start_response, "200 OK", body, headers)
