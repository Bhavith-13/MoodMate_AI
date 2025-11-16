from flask import Flask, request, jsonify
from flask_cors import CORS
from transformers import pipeline
import google.generativeai as genai
import sqlite3
from datetime import datetime
import os
from dotenv import load_dotenv
from flask import send_from_directory



load_dotenv()

app = Flask(__name__)
CORS(app)

# ------------------ SETUP ------------------ #
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
emotion_model = pipeline("text-classification", model="j-hartmann/emotion-english-distilroberta-base")

# ------------------ DATABASE ------------------ #
def init_db():
    conn = sqlite3.connect("mood_journal.db")
    cur = conn.cursor()

    # Chat table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS chat (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id INTEGER,
        sender TEXT,
        text TEXT,
        created_at TEXT
    )
    """)

    # Journal table
    cur.execute("""
    CREATE TABLE IF NOT EXISTS journal (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        text TEXT,
        mood TEXT,
        score REAL,
        created_at TEXT
    )
    """)

    conn.commit()
    conn.close()

init_db()

# ------------------ GLOBAL SESSION ------------------ #
current_session_id = None

# ------------------ ROUTES ------------------ #
@app.route("/")
def home():
    return jsonify({"message": "Backend running"})

# ------------------ EMOTION DETECTION ------------------ #
@app.route("/emotion", methods=["POST"])
def detect_emotion():
    data = request.get_json()
    text = data.get("text", "")
    if not text.strip():
        return jsonify({"emotion": "neutral", "score": 0.0})
    result = emotion_model(text)[0]
    return jsonify({"emotion": result["label"], "score": float(result["score"])})

# ------------------ CHAT ------------------ #
@app.route("/chat/new", methods=["POST"])
def new_chat():
    global current_session_id
    conn = sqlite3.connect("mood_journal.db")
    cur = conn.cursor()
    cur.execute("SELECT MAX(session_id) FROM chat")
    last_session = cur.fetchone()[0]
    current_session_id = (last_session + 1) if last_session else 1
    conn.close()
    return jsonify({"message": "New chat session started", "session_id": current_session_id})

@app.route("/chat", methods=["POST"])
def chat():
    global current_session_id
    data = request.get_json()
    text = data.get("text", "")
    emotion = data.get("emotion", "neutral")
    session_id = data.get("session_id")  
    if session_id:
        current_session_id = session_id
    elif current_session_id is None:
        conn = sqlite3.connect("mood_journal.db")
        cur = conn.cursor()
        cur.execute("SELECT MAX(session_id) FROM chat")
        last_session = cur.fetchone()[0]
        current_session_id = (last_session + 1) if last_session else 1
        conn.close()

    data = request.get_json()
    text = data.get("text", "")
    emotion = data.get("emotion", "neutral")

    prompt = f"""
    You are a kind and empathetic mental health companion.
    User feels {emotion}. Reply in a warm, short, and supportive tone.
    Offer one coping activity at the end.
    User message: "{text}"
    """
    model = genai.GenerativeModel("gemini-2.5-pro")
    response = model.generate_content(prompt)
    bot_text = response.text

    conn = sqlite3.connect("mood_journal.db")
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO chat (session_id, sender, text, created_at) VALUES (?, ?, ?, ?)",
        (current_session_id, "user", text, datetime.now().isoformat())
    )
    cur.execute(
        "INSERT INTO chat (session_id, sender, text, created_at) VALUES (?, ?, ?, ?)",
        (current_session_id, "bot", bot_text, datetime.now().isoformat())
    )
    conn.commit()
    conn.close()

    return jsonify({"reply": bot_text, "session_id": current_session_id})

# ------------------ CHAT SESSIONS ------------------ #
@app.route("/chat/sessions", methods=["GET"])
def get_sessions():
    conn = sqlite3.connect("mood_journal.db")
    cur = conn.cursor()
    cur.execute("SELECT DISTINCT session_id FROM chat ORDER BY session_id DESC")
    session_ids = [r[0] for r in cur.fetchall()]
    all_sessions = []

    for s_id in session_ids:
        cur.execute("SELECT sender, text FROM chat WHERE session_id=? ORDER BY created_at", (s_id,))
        rows = cur.fetchall()
        messages = [{"sender": r[0], "text": r[1]} for r in rows]

        title = "New Chat"
        for msg in messages:
            if msg["sender"] == "user" and msg["text"].strip():
                title = msg["text"][:30] + ("..." if len(msg["text"]) > 30 else "")
                break

        all_sessions.append({"session_id": s_id, "title": title, "messages": messages})

    conn.close()
    return jsonify(all_sessions)

@app.route("/chat/sessions/<int:session_id>", methods=["DELETE"])
def delete_session(session_id):
    conn = sqlite3.connect("mood_journal.db")
    cur = conn.cursor()
    cur.execute("DELETE FROM chat WHERE session_id=?", (session_id,))
    conn.commit()
    conn.close()
    return jsonify({"message": f"Session {session_id} deleted successfully"})

# ------------------ JOURNAL ------------------ #
@app.route("/journal", methods=["POST"])
def add_journal_entry():
    data = request.get_json()
    text = data.get("text", "").strip()
    mood = data.get("mood", "neutral")
    score = float(data.get("score", 0.0))

    if not text:
        return jsonify({"error": "Text cannot be empty"}), 400

    conn = sqlite3.connect("mood_journal.db")
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO journal (text, mood, score, created_at) VALUES (?, ?, ?, ?)",
        (text, mood, score, datetime.now().isoformat())
    )
    conn.commit()
    entry_id = cur.lastrowid
    conn.close()

    return jsonify({
        "id": entry_id,
        "text": text,
        "mood": mood,
        "score": score,
        "created_at": datetime.now().isoformat()
    })

@app.route("/journal", methods=["GET"])
def get_journal_entries():
    conn = sqlite3.connect("mood_journal.db")
    cur = conn.cursor()
    cur.execute("SELECT id, text, mood, score, created_at FROM journal ORDER BY created_at DESC")
    rows = cur.fetchall()
    conn.close()

    entries = [
        {"id": r[0], "text": r[1], "mood": r[2], "score": r[3], "created_at": r[4]}
        for r in rows
    ]
    return jsonify(entries)

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_react(path):
    if path != "" and os.path.exists("build/" + path):
        return send_from_directory("build", path)
    else:
        return send_from_directory("build", "index.html")

# ------------------ RUN ------------------ #
if __name__ == "__main__":
    app.run(debug=True)
