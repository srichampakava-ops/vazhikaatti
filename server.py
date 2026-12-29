"""Local server: serves the website and turns text into speech with edge-tts. Run: python server.py"""
import asyncio, hashlib, importlib.util, json, os, re, tempfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
FRONTEND = os.path.realpath(os.path.join(ROOT, 'frontend'))
ORIGINS = ('http://localhost:8000', 'http://127.0.0.1:8000')
MAX_BODY = 64 * 1024

# Not used for speech. Reserved for Parts 2 and 3. It never leaves this server.
def api_key():
    key = os.environ.get('GEMINI_API_KEY', '')
    path = os.path.join(ROOT, 'key.txt')
    if not key and os.path.exists(path):
        with open(path, encoding='utf-8-sig') as f:
            key = f.read()
    return key.strip()

STORE = os.path.join(ROOT, 'speech_cache')
VOICES = {
    'en': 'en-IN-NeerjaNeural',
    'ta': 'ta-IN-PallaviNeural',
    'hi': 'hi-IN-SwaraNeural',
    'te': 'te-IN-ShrutiNeural',
    'kn': 'kn-IN-SapnaNeural',
    'mr': 'mr-IN-AarohiNeural',
    'bn': 'bn-IN-TanishaaNeural',
}

CTRL_RE = re.compile(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]')
ICON_RE = re.compile(r'[\U0001F000-\U0001FAFF\u2600-\u27BF]+')
SPACE_RE = re.compile(r'\s+')

def clean_text(raw):
    t = CTRL_RE.sub(' ', str(raw or ''))
    t = ICON_RE.sub(' ', t)
    return SPACE_RE.sub(' ', t).strip()[:1500]

async def synthesize(text, voice):
    import edge_tts
    sound = bytearray()
    async for chunk in edge_tts.Communicate(text, voice).stream():
        if chunk['type'] == 'audio':
            sound.extend(chunk['data'])
    return bytes(sound)

def speak(text, lang):
    text = clean_text(text)
    if not text:
        raise ValueError('Nothing readable to speak.')
    voice = VOICES.get(lang, VOICES['en'])
    path = os.path.join(STORE, hashlib.sha256(f'{voice}|{text}'.encode('utf-8')).hexdigest() + '.mp3')
    if os.path.exists(path) and os.path.getsize(path) > 0:
        with open(path, 'rb') as f:
            return f.read()
    try:
        # Each request runs in its own thread, so it can have its own event loop.
        sound = asyncio.run(asyncio.wait_for(synthesize(text, voice), 30))
    except (ImportError, ModuleNotFoundError):
        raise RuntimeError('edge-tts is not installed. Run: py -m pip install -U "edge-tts>=7.4.3"')
    except asyncio.TimeoutError:
        raise RuntimeError('Online voice timed out. Check your internet and try again.')
    except Exception as e:
        print('edge-tts error:', repr(e))
        detail = str(e)
        name = type(e).__name__
        if '403' in detail:
            raise RuntimeError('Online voice rejected (HTTP 403). Update edge-tts and check your Windows clock.')
        if 'NoAudioReceived' in name:
            raise RuntimeError('No audio received for this text. Try again.')
        raise RuntimeError(f'Online voice failed ({name}). Check your internet and server window.')
    if not sound:
        raise RuntimeError('No audio received. Try again.')
    os.makedirs(STORE, exist_ok=True)
    handle, temp = tempfile.mkstemp(dir=STORE)
    try:
        with os.fdopen(handle, 'wb') as f:
            f.write(sound)
        os.replace(temp, path)
    except Exception:
        if os.path.exists(temp):
            os.remove(temp)
        raise
    return sound

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        # Only the website folder is public, so key.txt and server.py can never be downloaded.
        req_path = self.path.split('?', 1)[0]
        if req_path == '/':
            self.send_response(302)
            self.send_header('Location', '/frontend/')
            self.end_headers()
            return None
        if not (os.path.realpath(self.translate_path(req_path)) + os.sep).startswith(FRONTEND + os.sep):
            self.send_error(404)
            return None
        return super().send_head()

    def reply(self, code, data):
        body = json.dumps(data).encode('utf-8')
        try:
            self.send_response(code)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_POST(self):
        origin = self.headers.get('Origin', '')
        host = self.headers.get('Host', '')
        ctype = (self.headers.get('Content-Type') or '').split(';', 1)[0].strip().lower()
        # Other websites must not be able to call this local endpoint.
        allowed = host in ('localhost:8000', '127.0.0.1:8000') and (
            not origin or origin in ORIGINS or origin.startswith('chrome-extension://'))
        if self.path.split('?', 1)[0] != '/speak' or not allowed or ctype != 'application/json':
            return self.reply(403, {'error': 'Not allowed'})
        try:
            length = int(self.headers.get('Content-Length') or 0)
            if length <= 0 or length > MAX_BODY:
                return self.reply(400, {'error': 'Invalid request size.'})
            data = json.loads(self.rfile.read(length).decode('utf-8'))
            if not isinstance(data, dict):
                return self.reply(400, {'error': 'Invalid JSON payload.'})
            sound = speak(data.get('text', ''), re.sub('[^a-z]', '', str(data.get('lang', '')).lower()))
            try:
                self.send_response(200)
                self.send_header('Content-Type', 'audio/mpeg')
                self.send_header('Content-Length', str(len(sound)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                self.wfile.write(sound)
            except (BrokenPipeError, ConnectionResetError):
                pass
        except ValueError as e:
            self.reply(400, {'error': str(e)})
        except Exception as e:
            print('Error:', e)
            self.reply(502, {'error': str(e)})

if __name__ == '__main__':
    print('Vazhikaatti server: http://localhost:8000  (Ctrl+C to stop)')
    if importlib.util.find_spec('edge_tts') is None:
        print('WARNING: edge-tts is not installed. Run: py -m pip install -U "edge-tts>=7.4.3"')
    else:
        print('Speech: edge-tts ready (no API key needed; requires internet)')
    ThreadingHTTPServer(('127.0.0.1', 8000), Handler).serve_forever()
