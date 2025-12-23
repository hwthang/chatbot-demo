import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const API_URL = "http://localhost:3000/api/chatbot";
const USERS = ["user1", "user2", "user3"];

const App = () => {
  const [userId, setUserId] = useState("user1");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch(`${API_URL}/${userId}`);
      const data = await res.json();
      const formatted = (data.data || []).map((m) => ({
        role: m.isBot ? "bot" : "user",
        content: m.content,
      }));
      setMessages(formatted);
    } catch (error) {
      console.error("Fetch messages error:", error);
      setMessages([]);
    }
  };

  const sendContentToAI = async (content) => {
    const res = await fetch(`${API_URL}/${userId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });
    const data = await res.json();
    return data.answer;
  };

  const getAIResponses = async () => {
    if (!input.trim() || loading) return;
    const userContent = input;
    setMessages((prev) => [...prev, { role: "user", content: userContent }]);
    setInput("");
    setLoading(true);
    try {
      const aiReply = await sendContentToAI(userContent);
      setMessages((prev) => [...prev, { role: "bot", content: aiReply }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "bot", content: "⚠️ Có lỗi xảy ra." }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, [userId]);
  useEffect(() => { scrollToBottom(); }, [messages, loading]);

  return (
    <div className="h-screen flex flex-col bg-[#f0f2f5] font-sans antialiased text-slate-900">
      {/* Header */}
      <div className="p-4 bg-white border-b flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">🤖</div>
          <span className="font-bold text-lg tracking-tight">Chatbot Đoàn TNCS</span>
        </div>

        <select
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="text-sm border-slate-200 rounded-full px-4 py-1.5 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer outline-none font-medium"
        >
          {USERS.map((u) => (
            <option key={u} value={u}>{u}</option>
          ))}
        </select>
      </div>

      {/* Chat content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] md:max-w-[70%] px-4 py-3 shadow-sm ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-2xl rounded-tr-none"
                  : "bg-white border border-slate-200 text-slate-800 rounded-2xl rounded-tl-none"
              }`}
            >
              {msg.role === "bot" ? (
                <div className="prose prose-sm max-w-none break-words">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-sm italic text-slate-500 text-sm flex items-center gap-2">
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              </span>
              Đang trả lời...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div className="p-4 bg-white border-t border-slate-200 shadow-[0_-2px_10px_rgba(0,0,0,0.02)]">
        <div className="max-w-4xl mx-auto flex items-center gap-3 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 focus-within:border-blue-400 transition-all">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && getAIResponses()}
            placeholder={`Hỏi với tư cách ${userId}...`}
            className="flex-1 bg-transparent px-3 py-2 outline-none text-slate-700 placeholder:text-slate-400"
          />
          <button
            onClick={getAIResponses}
            disabled={loading || !input.trim()}
            className="bg-blue-600 text-white px-5 py-2 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-40 disabled:grayscale transition-all shadow-sm active:scale-95"
          >
            Gửi
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;