#!/usr/bin/env python3
"""
TCX AI Local PC Bridge v50
=========================
Zero-dependency local bridge for TCX AI Developer Mode & NVIDIA NIM API.

Features:
  1. Zero-CORS Streaming Proxy (/proxy) -> Fixes NVIDIA NIM (integrate.api.nvidia.com)
     and any other CORS-blocked API directly from your browser with full SSE streaming.
  2. Local PC Workspace Access (/fs/*) -> Browse, create, edit, and save real files on PC.
  3. Universal Code & Terminal Runner (/exec) -> Run Python, Node.js, C++, Java, PowerShell,
     Bash, pip, npm, git, or local HTTP dev servers right from TCX AI Console & Workbench.

Usage:
  python tcx_bridge.py
  python tcx_bridge.py --port 7337 --dir ./my-project
"""

import argparse
import http.client
import json
import mimetypes
import os
import platform
import shutil
import ssl
import subprocess
import sys
import socket
import tempfile
import threading
import time
import webbrowser
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

VERSION = "50.0.0"
SCRIPT_DIR = Path(__file__).resolve().parent
WORKSPACE_DIR = Path.cwd().resolve()


def safe_resolve(rel_path: str) -> Path:
    """Resolve a path inside the active workspace directory."""
    rel = (rel_path or "").strip().lstrip("/\\")
    target = (WORKSPACE_DIR / rel).resolve()
    try:
        target.relative_to(WORKSPACE_DIR)
    except ValueError:
        raise PermissionError("Path escapes the active PC workspace directory.")
    return target


BINARY_EXTENSIONS = {
    ".pak", ".pb", ".dll", ".exe", ".so", ".dylib", ".bin", ".dat", ".db", ".sqlite", ".sqlite3",
    ".asar", ".node", ".msi", ".cab", ".sys", ".dmp", ".lnk", ".pdb", ".obj", ".o", ".a", ".lib",
    ".class", ".jar", ".pyc", ".pyo", ".wasm", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico",
    ".avif", ".bmp", ".mp4", ".mov", ".webm", ".mkv", ".mp3", ".wav", ".ogg", ".zip", ".7z",
    ".rar", ".tar", ".gz", ".pdf", ".woff", ".woff2", ".ttf", ".otf", ".eot", ".icns", ".cur"
}

IGNORED_DIRS = {
    ".git", "node_modules", "__pycache__", ".venv", "venv", ".next", "dist", "build",
    "locales", "extensions", "cache", "code cache", "gpucache", "dawncache", "shadercache",
    "crashpad", "iwakeydistribution", "service worker", "indexeddb", "session storage",
    "local storage", "blob_storage", "webrtc_event_logs", "safebrowsing", "grshadercache",
    "graphite_dawn_cache", "widevinecdm", "component_crx_cache", "$recycle.bin", "system volume information"
}


def is_unsafe_system_workspace(base: Path) -> bool:
    """Detect if user accidentally launched tcx_bridge.py inside Chrome/Edge/Windows/AppData."""
    p = str(base).replace("\\", "/").lower()
    bad_markers = (
        "/windows/system32", "/windows/syswow64", "/program files/google/chrome",
        "/program files (x86)/google/chrome", "/program files/microsoft/edge",
        "/program files (x86)/microsoft/edge", "/program files/bravesoftware",
        "/appdata/local/google/chrome", "/appdata/local/microsoft/edge",
        "/appdata/local/bravesoftware", "/user data/default", "/application/"
    )
    if any(m in p for m in bad_markers):
        return True
    try:
        names = {e.name.lower() for e in base.iterdir()}
        if "locales" in names and ("extensions" in names or "iwakeydistribution" in names or "chrome.exe" in names):
            return True
    except OSError:
        pass
    return False


def is_binary_bytes(raw: bytes) -> bool:
    return b"\x00" in raw[:4096]


def list_tree(base: Path, max_depth: int = 5):
    if is_unsafe_system_workspace(base):
        return []
    items = []

    def walk(current: Path, depth: int):
        if depth > max_depth or len(items) >= 400:
            return
        try:
            entries = sorted(current.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower()))
        except OSError:
            return
        for entry in entries:
            if len(items) >= 400:
                return
            lname = entry.name.lower()
            if lname in IGNORED_DIRS or entry.name.startswith("."):
                continue
            rel = entry.relative_to(base).as_posix()
            if entry.is_dir():
                items.append({"path": rel, "type": "dir", "name": entry.name})
                walk(entry, depth + 1)
            else:
                if entry.suffix.lower() in BINARY_EXTENSIONS:
                    continue
                try:
                    size = entry.stat().st_size
                except OSError:
                    size = 0
                items.append({"path": rel, "type": "file", "name": entry.name, "size": size})

    walk(base, 0)
    return items


class TCXBridgeHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    _proxy_headers_flushed = False

    def log_message(self, fmt, *args):
        sys.stdout.write(f"[TCX Bridge] {self.command} {self.path} - {fmt % args}\n")
        sys.stdout.flush()

    def send_cors_headers(self):
        origin = self.headers.get("Origin")
        if not origin or origin == "null":
            self.send_header("Access-Control-Allow-Origin", "*")
        else:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Credentials", "true")
        self.send_header("Vary", "Origin, Access-Control-Request-Headers, Access-Control-Request-Private-Network")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
        req_hdrs = self.headers.get("Access-Control-Request-Headers")
        allow_hdrs = req_hdrs if req_hdrs else "Content-Type, Authorization, X-Target-URL, X-Extra-Headers, X-TCX-Token, Accept"
        self.send_header("Access-Control-Allow-Headers", allow_hdrs)
        self.send_header("Access-Control-Expose-Headers", "X-TCX-Relay, X-TCX-Upstream-Status, Retry-After")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Max-Age", "86400")

    def send_json(self, code: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def read_body(self) -> bytes:
        length = int(self.headers.get("Content-Length") or 0)
        if length <= 0:
            return b""
        return self.rfile.read(length)

    def read_json(self) -> dict:
        raw = self.read_body()
        if not raw:
            return {}
        return json.loads(raw.decode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        # Serve local TCX AI web files over HTTP (100% eliminates HTTPS->HTTP mixed-content browser blocks!)
        if path in ("/", "/index.html", "/styles.css", "/app.js", "/tcx_bridge.py"):
            rel_name = "index.html" if path == "/" else path.lstrip("/")
            local_asset = (SCRIPT_DIR / rel_name).resolve()
            if local_asset.is_file():
                raw = local_asset.read_bytes()
                ctype = mimetypes.guess_type(str(local_asset))[0] or "application/octet-stream"
                self.send_response(200)
                self.send_cors_headers()
                self.send_header("Content-Type", ctype)
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
                return

        if path == "/favicon.ico":
            self.send_response(204)
            self.send_cors_headers()
            self.send_header("Content-Length", "0")
            self.end_headers()
            return

        if path == "/health":
            self.send_json(200, {
                "ok": True,
                "version": VERSION,
                "os": platform.system(),
                "python": platform.python_version(),
                "node": shutil.which("node") is not None,
                "gcc": shutil.which("g++") is not None or shutil.which("gcc") is not None,
                "workspace": str(WORKSPACE_DIR),
                "unsafeWorkspace": is_unsafe_system_workspace(WORKSPACE_DIR)
            })
            return

        if path == "/proxy":
            target = (qs.get("url", [""])[0] or self.headers.get("X-Target-URL") or "").strip()
            self.handle_proxy("GET", target, b"")
            return

        if path == "/fs/list":
            unsafe = is_unsafe_system_workspace(WORKSPACE_DIR)
            self.send_json(200, {
                "ok": True,
                "workspace": str(WORKSPACE_DIR),
                "unsafeWorkspace": unsafe,
                "warning": "Bridge was launched inside a browser/system folder. Restart with --dir <your-project-folder>." if unsafe else "",
                "files": [] if unsafe else list_tree(WORKSPACE_DIR)
            })
            return

        if path == "/fs/read":
            rel = qs.get("path", [""])[0]
            try:
                fp = safe_resolve(rel)
                if not fp.is_file():
                    self.send_json(404, {"error": f"File not found: {rel}"})
                    return
                if fp.suffix.lower() in BINARY_EXTENSIONS:
                    self.send_json(415, {"error": f"Skipped binary file: {rel}"})
                    return
                if fp.stat().st_size > 4 * 1024 * 1024:
                    self.send_json(413, {"error": "File larger than 4MB"})
                    return
                raw = fp.read_bytes()
                if is_binary_bytes(raw):
                    self.send_json(415, {"error": f"Skipped binary file: {rel}"})
                    return
                content = raw.decode("utf-8", errors="replace")
                self.send_json(200, {"ok": True, "path": rel, "content": content})
            except Exception as e:
                self.send_json(400, {"error": str(e)})
            return

        if path.startswith("/serve/"):
            rel = urllib.parse.unquote(path[len("/serve/"):]) or "index.html"
            try:
                fp = safe_resolve(rel)
                if fp.is_dir():
                    fp = fp / "index.html"
                if not fp.is_file():
                    self.send_json(404, {"error": f"Not found: {rel}"})
                    return
                raw = fp.read_bytes()
                ctype = mimetypes.guess_type(str(fp))[0] or "application/octet-stream"
                self.send_response(200)
                self.send_cors_headers()
                self.send_header("Content-Type", ctype)
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(raw)))
                self.end_headers()
                self.wfile.write(raw)
            except Exception as e:
                self.send_json(400, {"error": str(e)})
            return

        self.send_json(404, {"error": "Unknown endpoint"})

    def do_POST(self):
        global WORKSPACE_DIR
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/proxy":
            target = (qs.get("url", [""])[0] or self.headers.get("X-Target-URL") or "").strip()
            body = self.read_body()
            self.handle_proxy("POST", target, body)
            return

        try:
            data = self.read_json()
        except Exception as e:
            self.send_json(400, {"error": f"Invalid JSON body: {e}"})
            return

        if path == "/workspace":
            new_dir = (data.get("path") or "").strip()
            if not new_dir:
                self.send_json(400, {"error": "Workspace path is required."})
                return
            p = Path(new_dir).expanduser().resolve()
            if not p.exists():
                try:
                    p.mkdir(parents=True, exist_ok=True)
                except Exception as e:
                    self.send_json(400, {"error": f"Could not create folder: {e}"})
                    return
            if not p.is_dir():
                self.send_json(400, {"error": "Path is not a directory."})
                return
            if is_unsafe_system_workspace(p):
                self.send_json(400, {"error": "Refusing to switch workspace into a browser/system folder. Choose a project folder instead."})
                return
            WORKSPACE_DIR = p
            self.send_json(200, {"ok": True, "workspace": str(WORKSPACE_DIR), "files": list_tree(WORKSPACE_DIR)})
            return

        if path == "/fs/write":
            if is_unsafe_system_workspace(WORKSPACE_DIR):
                self.send_json(403, {"error": "Bridge workspace is a browser/system folder. Restart with --dir <your-project-folder> before writing files."})
                return
            rel = data.get("path", "")
            content = data.get("content", "")
            try:
                fp = safe_resolve(rel)
                fp.parent.mkdir(parents=True, exist_ok=True)
                fp.write_text(content, encoding="utf-8")
                self.send_json(200, {"ok": True, "path": rel, "bytes": len(content.encode("utf-8"))})
            except Exception as e:
                self.send_json(400, {"error": str(e)})
            return

        if path == "/fs/mkdir":
            if is_unsafe_system_workspace(WORKSPACE_DIR):
                self.send_json(403, {"error": "Bridge workspace is a browser/system folder. Restart with --dir <your-project-folder> before creating folders."})
                return
            rel = data.get("path", "")
            try:
                dp = safe_resolve(rel)
                dp.mkdir(parents=True, exist_ok=True)
                self.send_json(200, {"ok": True, "path": rel})
            except Exception as e:
                self.send_json(400, {"error": str(e)})
            return

        if path == "/fs/delete":
            if is_unsafe_system_workspace(WORKSPACE_DIR):
                self.send_json(403, {"error": "Bridge workspace is a browser/system folder. Restart with --dir <your-project-folder> before deleting files."})
                return
            rel = data.get("path", "")
            try:
                target = safe_resolve(rel)
                if target == WORKSPACE_DIR:
                    self.send_json(400, {"error": "Cannot delete workspace root."})
                    return
                if target.is_dir():
                    shutil.rmtree(target)
                elif target.exists():
                    target.unlink()
                self.send_json(200, {"ok": True, "path": rel})
            except Exception as e:
                self.send_json(400, {"error": str(e)})
            return

        if path == "/exec":
            self.handle_exec(data)
            return

        self.send_json(404, {"error": "Unknown endpoint"})

    def handle_exec(self, data: dict):
        lang = (data.get("lang") or "shell").lower().strip()
        code = data.get("code") or ""
        cmd_str = (data.get("command") or "").strip()
        filename = (data.get("filename") or "").strip()
        timeout = min(max(int(data.get("timeout") or 30), 2), 120)

        t0 = time.time()
        temp_files = []
        try:
            if cmd_str:
                proc = subprocess.run(
                    cmd_str,
                    shell=True,
                    cwd=str(WORKSPACE_DIR),
                    capture_output=True,
                    text=True,
                    timeout=timeout,
                    env={**os.environ, "PYTHONIOENCODING": "utf-8"}
                )
            else:
                if lang in ("python", "py"):
                    if filename and (WORKSPACE_DIR / filename).exists():
                        target = str((WORKSPACE_DIR / filename).resolve())
                    else:
                        tf = tempfile.NamedTemporaryFile("w", suffix=".py", delete=False, encoding="utf-8", dir=str(WORKSPACE_DIR))
                        tf.write(code)
                        tf.close()
                        target = tf.name
                        temp_files.append(target)

                    # Detect desktop GUI / 2D-3D game engines so windows stay open instead of getting killed at timeout
                    is_gui_app = any(
                        tok in code
                        for tok in (
                            "import pygame", "from pygame",
                            "import tkinter", "from tkinter", "import customtkinter", "from customtkinter",
                            "import ursina", "from ursina",
                            "from direct.showbase", "import panda3d",
                            "import pyglet", "from pyglet",
                            "import arcade", "from arcade",
                            "import PyQt", "from PyQt", "import PySide", "from PySide",
                            "import kivy", "from kivy", "cv2.imshow"
                        )
                    )
                    if is_gui_app:
                        # Keep temp file alive if launched detached so Python can read it
                        if target in temp_files:
                            temp_files.remove(target)
                        child = subprocess.Popen(
                            [sys.executable, target],
                            cwd=str(WORKSPACE_DIR),
                            env={**os.environ, "PYTHONIOENCODING": "utf-8"}
                        )
                        time.sleep(0.6)
                        rc = child.poll()
                        if rc is not None and rc != 0:
                            # Fast crash (e.g. missing module or syntax error) -> re-run with capture to show traceback
                            proc = subprocess.run(
                                [sys.executable, target],
                                cwd=str(WORKSPACE_DIR),
                                capture_output=True,
                                text=True,
                                timeout=15,
                                env={**os.environ, "PYTHONIOENCODING": "utf-8"}
                            )
                        else:
                            self.send_json(200, {
                                "ok": True,
                                "exitCode": 0,
                                "stdout": f"Launched desktop Python window ({os.path.basename(target)}, PID {child.pid}). Check your PC taskbar!",
                                "stderr": "",
                                "durationMs": int((time.time() - t0) * 1000)
                            })
                            return
                    else:
                        proc = subprocess.run(
                            [sys.executable, target],
                            cwd=str(WORKSPACE_DIR),
                            capture_output=True,
                            text=True,
                            timeout=timeout,
                            env={**os.environ, "PYTHONIOENCODING": "utf-8"}
                        )
                elif lang in ("javascript", "js", "node"):
                    node_bin = shutil.which("node")
                    if not node_bin:
                        self.send_json(400, {"error": "Node.js is not installed on this PC."})
                        return
                    tf = tempfile.NamedTemporaryFile("w", suffix=".mjs" if "import " in code else ".js", delete=False, encoding="utf-8", dir=str(WORKSPACE_DIR))
                    tf.write(code)
                    tf.close()
                    temp_files.append(tf.name)
                    proc = subprocess.run([node_bin, tf.name], cwd=str(WORKSPACE_DIR), capture_output=True, text=True, timeout=timeout)
                elif lang in ("cpp", "c++", "c"):
                    compiler = shutil.which("g++") if lang != "c" else shutil.which("gcc")
                    if not compiler:
                        self.send_json(400, {"error": "g++/gcc compiler not found in PATH on this PC."})
                        return
                    ext = ".c" if lang == "c" else ".cpp"
                    src = tempfile.NamedTemporaryFile("w", suffix=ext, delete=False, encoding="utf-8", dir=str(WORKSPACE_DIR))
                    src.write(code)
                    src.close()
                    out_bin = src.name + (".exe" if os.name == "nt" else ".out")
                    temp_files.extend([src.name, out_bin])
                    comp = subprocess.run([compiler, src.name, "-o", out_bin], cwd=str(WORKSPACE_DIR), capture_output=True, text=True, timeout=timeout)
                    if comp.returncode != 0:
                        self.send_json(200, {
                            "ok": False,
                            "exitCode": comp.returncode,
                            "stdout": comp.stdout,
                            "stderr": comp.stderr or "Compilation failed.",
                            "durationMs": int((time.time() - t0) * 1000)
                        })
                        return
                    proc = subprocess.run([out_bin], cwd=str(WORKSPACE_DIR), capture_output=True, text=True, timeout=timeout)
                elif lang == "lua":
                    lua_bin = shutil.which("lua") or shutil.which("luajit")
                    if not lua_bin:
                        self.send_json(400, {"error": "Lua is not installed on PC (TCX already runs Lua + LÖVE2D natively in browser!)."})
                        return
                    tf = tempfile.NamedTemporaryFile("w", suffix=".lua", delete=False, encoding="utf-8", dir=str(WORKSPACE_DIR))
                    tf.write(code); tf.close(); temp_files.append(tf.name)
                    proc = subprocess.run([lua_bin, tf.name], cwd=str(WORKSPACE_DIR), capture_output=True, text=True, timeout=timeout)
                elif lang in ("bash", "sh", "shell", "powershell", "cmd"):
                    proc = subprocess.run(code, shell=True, cwd=str(WORKSPACE_DIR), capture_output=True, text=True, timeout=timeout)
                else:
                    self.send_json(400, {"error": f"Unsupported direct runner language: {lang}. Use terminal command instead."})
                    return

            stderr_out = proc.stderr or ""
            if proc.returncode != 0 and "ModuleNotFoundError: No module named" in stderr_out:
                import re as _re
                m_mod = _re.search(r"No module named ['\"]([^'\"]+)['\"]", stderr_out)
                if m_mod:
                    stderr_out += f"\n[TCX Tip] Install on PC with: pip install {m_mod.group(1)}  (or disconnect PC Bridge to run pygame/ursina/tkinter directly in TCX Browser Preview!)"
            self.send_json(200, {
                "ok": proc.returncode == 0,
                "exitCode": proc.returncode,
                "stdout": proc.stdout,
                "stderr": stderr_out,
                "durationMs": int((time.time() - t0) * 1000)
            })
        except subprocess.TimeoutExpired as te:
            self.send_json(200, {
                "ok": False,
                "exitCode": -1,
                "stdout": (te.stdout or "") if isinstance(te.stdout, str) else "",
                "stderr": f"Execution timed out after {timeout}s.",
                "durationMs": int((time.time() - t0) * 1000)
            })
        except Exception as e:
            self.send_json(500, {"error": str(e)})
        finally:
            for tfp in temp_files:
                try:
                    if os.path.exists(tfp):
                        os.unlink(tfp)
                except OSError:
                    pass

    def handle_proxy(self, method: str, target_url: str, body: bytes):
        """Zero-CORS streaming HTTP proxy for NVIDIA NIM, DeepSeek, Baseten, OpenAI, etc."""
        self._proxy_headers_flushed = False
        if not target_url or not target_url.startswith(("http://", "https://")):
            self.send_json(400, {"error": "Missing or invalid target URL (pass ?url=https://... or X-Target-URL header)."})
            return

        parsed = urllib.parse.urlparse(target_url)
        host = parsed.hostname
        port = parsed.port or (443 if parsed.scheme == "https" else 80)
        req_path = parsed.path or "/"
        if parsed.query:
            req_path += "?" + parsed.query

        fwd_headers = {
            "User-Agent": f"TCX-AI-Bridge/{VERSION}",
            "Accept": self.headers.get("Accept") or "*/*",
            "Accept-Encoding": "identity"
        }
        if self.headers.get("Content-Type"):
            fwd_headers["Content-Type"] = self.headers.get("Content-Type")
        if self.headers.get("Authorization"):
            fwd_headers["Authorization"] = self.headers.get("Authorization")

        extra_raw = self.headers.get("X-Extra-Headers")
        if extra_raw:
            try:
                extra_dict = json.loads(extra_raw)
                if isinstance(extra_dict, dict):
                    for k, v in extra_dict.items():
                        fwd_headers[str(k)] = str(v)
            except Exception:
                pass

        if body:
            fwd_headers["Content-Length"] = str(len(body))

        conn = None
        try:
            if parsed.scheme == "https":
                ctx = ssl.create_default_context()
                conn = http.client.HTTPSConnection(host, port, timeout=180, context=ctx)
            else:
                conn = http.client.HTTPConnection(host, port, timeout=180)

            conn.request(method, req_path, body=body if method != "GET" else None, headers=fwd_headers)
            resp = conn.getresponse()

            content_type = resp.getheader("Content-Type") or "application/octet-stream"
            is_sse = "text/event-stream" in content_type.lower()

            if is_sse:
                # Stream SSE chunks immediately for real-time token rendering (NVIDIA NIM / OpenAI / Gemini)
                self.send_response(resp.status)
                self.send_cors_headers()
                self.send_header("Content-Type", content_type)
                self.send_header("Cache-Control", "no-cache")
                self.send_header("X-TCX-Relay", f"pc-bridge-v{VERSION}")
                self.send_header("Transfer-Encoding", "chunked")
                self.end_headers()
                self._proxy_headers_flushed = True
                # Enforce a real 90s socket idle timeout on SSE so hung streams actually unblock
                try:
                    if conn and conn.sock:
                        conn.sock.settimeout(90)
                except Exception:
                    pass
                sse_deadline = time.time() + 180
                while True:
                    if time.time() > sse_deadline:
                        raise TimeoutError("SSE stream stayed idle for 180s")
                    chunk = resp.readline()
                    if not chunk:
                        break
                    if chunk.strip():
                        sse_deadline = time.time() + 180
                    self.wfile.write(f"{len(chunk):X}\r\n".encode("ascii") + chunk + b"\r\n")
                    self.wfile.flush()
                self.wfile.write(b"0\r\n\r\n")
                self.wfile.flush()
            else:
                resp_body = resp.read()
                self.send_response(resp.status)
                self.send_cors_headers()
                self.send_header("Content-Type", content_type)
                self.send_header("X-TCX-Relay", f"pc-bridge-v{VERSION}")
                self.send_header("Content-Length", str(len(resp_body)))
                self.end_headers()
                self.wfile.write(resp_body)
        except Exception as e:
            if self._proxy_headers_flushed:
                # Headers/body already streamed: close socket WITHOUT emitting 0\r\n\r\n clean EOF
                # so the browser's fetch reader genuinely detects the drop & triggers Auto-Continue!
                self.close_connection = True
            else:
                self.send_json(502, {"error": f"Bridge proxy error reaching {host}: {e}"})
        finally:
            if conn:
                try:
                    conn.close()
                except Exception:
                    pass


class ThreadingHTTPServerV6(ThreadingHTTPServer):
    address_family = socket.AF_INET6


def main():
    global WORKSPACE_DIR
    parser = argparse.ArgumentParser(description="TCX AI Local PC Bridge v50 (Dual-Stack IPv4/IPv6 + Local UI + Zero-CORS Proxy)")
    parser.add_argument("--host", default="127.0.0.1", help="Bind host (default: 127.0.0.1; also binds ::1 for localhost; use 0.0.0.0 for LAN/Android)")
    parser.add_argument("--port", type=int, default=7337, help="Port (default: 7337)")
    parser.add_argument("--dir", default=".", help="Workspace folder path on PC (default: current directory)")
    parser.add_argument("--open", action="store_true", help="Open local TCX AI UI in your browser (zero HTTPS mixed-content blocks)")
    args = parser.parse_args()

    WORKSPACE_DIR = Path(args.dir).expanduser().resolve()
    WORKSPACE_DIR.mkdir(parents=True, exist_ok=True)

    server = ThreadingHTTPServer((args.host, args.port), TCXBridgeHandler)

    # Also bind IPv6 ::1 on Windows/macOS/Linux so http://localhost:7337 responds instantly!
    v6_server = None
    if args.host in ("127.0.0.1", "localhost"):
        try:
            v6_server = ThreadingHTTPServerV6(("::1", args.port), TCXBridgeHandler)
            t_v6 = threading.Thread(target=v6_server.serve_forever, daemon=True)
            t_v6.start()
        except Exception:
            v6_server = None

    lan_ip = ""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        lan_ip = s.getsockname()[0]
        s.close()
    except Exception:
        pass

    has_local_ui = (SCRIPT_DIR / "index.html").is_file()
    print("=" * 68)
    print(f"  TCX AI Local PC Bridge v{VERSION} running!")
    print(f"  PC Bridge  : http://127.0.0.1:{args.port}  (IPv4 + {'IPv6 ::1' if v6_server else 'IPv4 only'})")
    print(f"  Localhost  : http://localhost:{args.port}")
    if lan_ip and args.host == "0.0.0.0":
        print(f"  Android LAN: http://{lan_ip}:{args.port}")
    if has_local_ui:
        print(f"  Local App  : http://127.0.0.1:{args.port}/  (Open this if HTTPS site blocks localhost!)")
    print(f"  Workspace  : {WORKSPACE_DIR}")
    print("  Press Ctrl+C to stop.")
    print("=" * 68)

    if args.open and has_local_ui:
        webbrowser.open(f"http://127.0.0.1:{args.port}/")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping TCX AI Bridge...")
        server.server_close()
        if v6_server:
            v6_server.server_close()


if __name__ == "__main__":
    main()
