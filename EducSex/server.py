"""Servidor estático local para EducSex. El chatbot no usa Gemini ni API externa."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent

class EducSexHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        super().end_headers()

if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "5000"))
    print(f"EducSex disponible en http://{host}:{port}")
    print("El chatbot local no requiere clave de Gemini ni servidor de IA.")
    ThreadingHTTPServer((host, port), EducSexHandler).serve_forever()
