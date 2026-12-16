import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

try:
    from app.storage import JsonCarecardStore
except ModuleNotFoundError:
    from storage import JsonCarecardStore

BASE_DIR = Path(__file__).resolve().parent.parent
WEB_DIR = BASE_DIR / "web"
store = JsonCarecardStore()


class CarecardHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def _send_json(self, data: object, status: int = 200) -> None:
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", 0))
        if length == 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/cards":
            self._send_json(store.get_all_cards())
            return
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.split("/") if p]

        if parsed.path == "/api/cards":
            payload = self._read_json()
            try:
                created = store.create_card(payload)
            except ValueError as exc:
                self._send_json({"error": str(exc)}, status=400)
                return
            self._send_json(created, status=201)
            return

        if len(parts) == 4 and parts[0] == "api" and parts[1] == "cards" and parts[3] == "toggle-status":
            updated = store.toggle_status(int(parts[2]))
            if updated is None:
                self._send_json({"error": "Card not found"}, status=404)
                return
            self._send_json(updated)
            return

        if len(parts) == 4 and parts[0] == "api" and parts[1] == "cards" and parts[3] == "visits":
            payload = self._read_json()
            updated = store.add_visit(int(parts[2]), payload)
            if updated is None:
                self._send_json({"error": "Card not found"}, status=404)
                return
            self._send_json(updated, status=201)
            return

        self._send_json({"error": "Not found"}, status=404)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        parts = [p for p in parsed.path.split("/") if p]

        if len(parts) == 5 and parts[0] == "api" and parts[1] == "cards" and parts[3] == "visits":
            try:
                card_id = int(parts[2])
                visit_id = int(parts[4])
            except ValueError:
                self._send_json({"error": "Invalid ID"}, status=400)
                return

            try:
                updated = store.delete_visit(card_id, visit_id)
            except ValueError as exc:
                self._send_json({"error": str(exc)}, status=404)
                return

            if updated is None:
                self._send_json({"error": "Card not found"}, status=404)
                return

            self._send_json(updated)
            return

        self._send_json({"error": "Not found"}, status=404)


def run() -> None:
    host = "0.0.0.0"
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer((host, port), CarecardHandler)
    print(f"Starting Carecard SL on {host}:{port}...", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    run()
