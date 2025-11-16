import { useState, useEffect, useRef } from "react";
import api from "../api";


export default function ChatBox({ initialMessages = [], sessionId, onSessionUpdate }) {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const chatEndRef = useRef(null);

  // Update messages when switching session
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { sender: "user", text: input };
    setMessages(prev => [...prev, userMsg]);

    try {
      // Detect emotion
      const emoRes = await api.post("/emotion", { text: input });
      const emotion = emoRes.data.emotion || "neutral";

      // Send chat to backend
      const chatRes = await api.post("/chat", {
        text: input,
        emotion,
        session_id: sessionId,
      });

      const botMsg = { sender: "bot", text: chatRes.data.reply };
      setMessages(prev => [...prev, botMsg]);
      setInput("");

      // Notify Home for sidebar update
      if (onSessionUpdate) onSessionUpdate(chatRes.data.session_id);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-full w-full rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="bg-indigo-600 text-white p-4 text-xl font-semibold shadow-md rounded-t-3xl">
        MoodMate Chat
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-3 bg-indigo-50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`max-w-[70%] p-3 rounded-xl break-words ${
              msg.sender === "user"
                ? "bg-indigo-200 self-end text-gray-800"
                : "bg-white self-start text-gray-900 shadow"
            }`}
          >
            {msg.text}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input area */}
      <div className="flex border-t p-2 bg-white rounded-b-3xl">
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 p-3 border rounded-l-3xl focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          onClick={sendMessage}
          className="bg-indigo-600 text-white px-6 rounded-r-3xl hover:bg-indigo-700 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}
