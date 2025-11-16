import { useState, useEffect } from "react";
import api from "../api";


export default function Sidebar({ onSelectSession, refreshFlag }) {
  const [sessions, setSessions] = useState([]);

  const fetchSessions = async () => {
    try {
      const res = await api.get("/chat/sessions");
      setSessions(res.data);
    } catch (err) {
      console.error("Error fetching sessions:", err);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [refreshFlag]);

  const startNewChat = async () => {
    try {
      const res = await api.post("/chat/new");
      onSelectSession([], res.data.session_id);
      fetchSessions();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSession = async (sessionId) => {
    try {
      await api.delete(`/chat/sessions/${sessionId}`);
      fetchSessions();
      onSelectSession([], null);
    } catch (err) {
      console.error(err);
    }
  };

  const loadSession = (session) => {
    const firstMsg = session.messages.find(m => m.sender === "user");
    const chatName = firstMsg
      ? firstMsg.text.split(" ").slice(0, 3).join(" ") + "..."
      : "New Chat";
    onSelectSession(session.messages, session.session_id, chatName);
  };

  return (
    <div className="h-full flex flex-col bg-white p-4 shadow-lg w-64">
      <h2 className="text-xl font-bold text-indigo-600 mb-4">Chats</h2>

      <button
        className="w-full mb-4 bg-indigo-600 text-white font-semibold py-2 rounded-lg hover:bg-indigo-700 transition"
        onClick={startNewChat}
      >
        + New Chat
      </button>

      <div className="flex-1 overflow-y-auto space-y-2">
        {sessions.length === 0 ? (
          <p className="text-gray-400 text-sm">No chats yet</p>
        ) : (
          sessions.map((session) => {
            const firstMsg = session.messages.find(m => m.sender === "user");
            const chatName = firstMsg
              ? firstMsg.text.split(" ").slice(0, 3).join(" ") + "..."
              : "New Chat";

            return (
              <div
                key={session.session_id}
                className="flex justify-between items-center bg-indigo-50 hover:bg-indigo-100 transition rounded-lg p-2 cursor-pointer"
              >
                <button
                  className="text-left flex-1 truncate font-medium"
                  onClick={() => loadSession(session)}
                >
                  {chatName}
                </button>
                <button
                  className="text-red-500 hover:text-red-700 ml-2"
                  onClick={() => deleteSession(session.session_id)}
                >
                  🗑
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

