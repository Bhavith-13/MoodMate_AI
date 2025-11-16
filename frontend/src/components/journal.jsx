import { useEffect, useState } from "react";
import api from "../api"; // updated

export default function Journal({ onEntryAdded }) {
  const [text, setText] = useState("");
  const [entries, setEntries] = useState([]);

  // Fetch saved entries
  const fetchEntries = async () => {
    try {
      const res = await api.get("/journal");
      setEntries(res.data);
    } catch (err) {
      console.error("Failed to load journal entries:", err);
    }
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  const handleSave = async () => {
    if (!text.trim()) return;

    try {
      // Detect emotion
      const emoRes = await api.post("/emotion", { text });
      const emotion = emoRes.data.emotion;
      const score = emoRes.data.score;

      // Save entry
      const res = await api.post("/journal", {
        text,
        mood: emotion,
        score,
      });

      setText("");
      fetchEntries();

      if (onEntryAdded) onEntryAdded(res.data);
    } catch (err) {
      console.error("Failed to save entry:", err);
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-3xl">
      <h3 className="text-2xl font-semibold text-indigo-600 mb-4">Add Journal Entry</h3>
      <textarea
        className="w-full border border-gray-300 rounded-lg p-3 mb-3"
        placeholder="Write about your day..."
        rows="4"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        onClick={handleSave}
        className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
      >
        Save Entry
      </button>

      <div className="mt-6">
        <h4 className="text-xl font-semibold mb-2 text-indigo-700">Recent Entries</h4>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {entries.length === 0 ? (
            <p className="text-gray-500">No journal entries yet.</p>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="border rounded-lg p-3 bg-gray-50 shadow-sm"
              >
                <p className="text-gray-700">{entry.text}</p>
                <p className="text-sm text-indigo-500 mt-1">
                  Mood: {entry.mood} | Score: {entry.score.toFixed(2)}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(entry.created_at).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
