import { useState } from "react";
import axios from "axios";

const API = "http://127.0.0.1:8000";

export default function Chat({ competitorName, setActivePage }) {
  const [messages, setMessages] = useState([
    { role: "assistant", text: `Hello Jishan! Ask me anything about the strategic history or feature updates tracked for ${competitorName}.` }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      // Calls your exact backend POST /chat endpoint
      const res = await axios.post(`${API}/chat`, {
        question: userMsg,
        competitor_name: competitorName
      });
      
      setMessages((prev) => [...prev, { role: "assistant", text: res.data.response }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "assistant", text: "⚠️ Failed to get insights from agent. Check your backend terminal logs." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-4">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Intel Chat Layer</h1>
          <p className="text-gray-400 text-sm">Querying historical memories for <span className="text-purple-400 font-semibold">{competitorName}</span></p>
        </div>
        <button 
          onClick={() => setActivePage("dashboard")}
          className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-4 py-2 rounded-lg transition cursor-pointer"
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl flex flex-col h-[480px] overflow-hidden shadow-2xl">
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] rounded-xl px-4 py-2.5 text-sm ${
                msg.role === "user" ? "bg-purple-600 text-white rounded-br-none" : "bg-gray-800 text-gray-200 border border-gray-700 rounded-bl-none"
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-gray-500 animate-pulse p-3 bg-gray-950 rounded-lg border border-gray-800 w-48">
              Agent reading ChromaDB logs...
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 bg-gray-950 border-t border-gray-800 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Ask about ${competitorName}'s changes...`}
            className="flex-1 bg-gray-900 border border-gray-800 text-white text-sm rounded-lg px-4 focus:outline-none focus:border-purple-500"
          />
          <button 
            type="submit" 
            className="bg-purple-700 hover:bg-purple-600 text-white px-5 py-2 rounded-lg text-sm font-medium transition cursor-pointer"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}