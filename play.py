"""Convenience launcher for Glacier Bellows (Phase 1)."""
import functools
import http.server
import socketserver
import threading
import webbrowser
from pathlib import Path


def main() -> None:
    root = Path(__file__).resolve().parent
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(root))
    with socketserver.TCPServer(("127.0.0.1", 0), handler) as httpd:
        port = httpd.server_address[1]
        url = f"http://127.0.0.1:{port}/index.html"
        print(f"Glacier Bellows running at {url}")
        print("Press Ctrl+C to stop the server.")
        threading.Timer(0.4, lambda: webbrowser.open(url)).start()
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServer stopped.")


if __name__ == "__main__":
    main()
