import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import ChatBox from "../components/ChatBox";
import api from "../api";


export default function Home() {
  const [currentMessages, setCurrentMessages] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [refreshSidebar, setRefreshSidebar] = useState(false);

  // Create a new chat automatically on mount
  useEffect(() => {
    const createDefaultChat = async () => {
      try {
        const res = await api.post("/chat/new");
        setCurrentSessionId(res.data.session_id);
        setCurrentMessages([]);
        setRefreshSidebar(prev => !prev);
      } catch (err) {
        console.error("Failed to create default chat:", err);
      }
    };
    createDefaultChat();
  }, []);

  const handleSelectSession = (messages, sessionId) => {
    setCurrentMessages(messages);
    setCurrentSessionId(sessionId);
  };

  const handleSessionUpdate = (newSessionId) => {
    if (newSessionId) setCurrentSessionId(newSessionId);
    setRefreshSidebar(prev => !prev);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 shadow-lg bg-white rounded-r-3xl overflow-hidden">
        <Sidebar onSelectSession={handleSelectSession} refreshFlag={refreshSidebar} />
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col justify-start items-center p-6 relative">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-indigo-700 mb-2">Welcome to MoodMate AI</h1>
          <p className="text-indigo-600 font-medium text-lg">
            Track your mood, chat, and reflect daily
          </p>
        </div>

        {/* Chat box */}
        {currentSessionId ? (
          <div className="w-full max-w-4xl h-[75vh] bg-white rounded-3xl shadow-xl p-4 flex flex-col overflow-hidden">
            <ChatBox
              key={currentSessionId}
              initialMessages={currentMessages}
              sessionId={currentSessionId}
              onSessionUpdate={handleSessionUpdate}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center text-gray-400 text-lg h-[75vh]">
            <p className="mb-3">Loading chat...</p>
          </div>
        )}

        {/* Footer */}
        <div className="w-full text-center py-3 mt-4 text-sm text-indigo-500 border-t border-indigo-100">
          Powered by MindMate AI 💜
        </div>
      </div>
    </div>
  );
}
