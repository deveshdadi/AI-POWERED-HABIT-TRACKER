import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Send,
    Sparkles,
    Bot,
    User,
    Trash2,
    AlertCircle,
    MessageCircle
} from "lucide-react";
import { sendHabitChatMessage } from "../services/aiService";
import "./AIChat.css";

const STARTER_PROMPTS = [
    "Why am I struggling to maintain consistency?",
    "Which habit should I prioritise?",
    "What improvements can I make?",
    "How can I build a better morning routine?",
    "Analyse my recent progress."
];

const INITIAL_MESSAGE = {
    id: "welcome",
    role: "assistant",
    content:
        "Hi! I'm your DEV-HABITS AI Coach. I can see your active habits, streaks, and recent check-ins. Ask me anything about your consistency, routine, or what to focus on next!"
};

function renderInlineBold(text) {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
            return <strong key={idx}>{part.slice(2, -2)}</strong>;
        }
        return part;
    });
}

function ChatMessageContent({ content }) {
    const lines = content.split(/\r?\n/);
    return (
        <div className="chat-formatted-text">
            {lines.map((line, index) => {
                const trimmed = line.trim();
                if (!trimmed) return <div className="chat-line-gap" key={index} />;
                return <p key={index}>{renderInlineBold(trimmed)}</p>;
            })}
        </div>
    );
}

export default function AIChat() {
    const [messages, setMessages] = useState([INITIAL_MESSAGE]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const messagesEndRef = useRef(null);
    const nextIdRef = useRef(1);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    const submitMessage = async (textToSend) => {
        const trimmed = textToSend.trim();
        if (!trimmed || loading) return;

        const userId = nextIdRef.current++;
        const userMsg = {
            id: `user-${userId}`,
            role: "user",
            content: trimmed
        };

        const historyForApi = messages
            .filter((msg) => msg.id !== "welcome")
            .map((msg) => ({
                role: msg.role,
                content: msg.content
            }));

        setMessages((prev) => [...prev, userMsg]);
        setInput("");
        setError("");
        setLoading(true);

        try {
            const data = await sendHabitChatMessage(trimmed, historyForApi);
            const aiId = nextIdRef.current++;
            const aiMsg = {
                id: `ai-${aiId}`,
                role: "assistant",
                content: data.reply
            };
            setMessages((prev) => [...prev, aiMsg]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not reach AI Habit Coach. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        submitMessage(input);
    };

    const handleClearChat = () => {
        if (loading) return;
        setMessages([INITIAL_MESSAGE]);
        setError("");
    };

    return (
        <div className="chat-page">
            <header className="chat-header">
                <div>
                    <Link to="/dashboard" className="chat-back-link">
                        <ArrowLeft size={15} />
                        Back to Dashboard
                    </Link>
                    <div className="chat-eyebrow">
                        <MessageCircle size={14} />
                        AI HABIT ANALYSIS CHAT
                    </div>
                    <h1>Personal Habit Coach</h1>
                </div>

                <div className="chat-header-actions">
                    <span className="chat-context-pill">
                        <Sparkles size={13} />
                        Live Habit Context Active
                    </span>
                    <button
                        type="button"
                        className="chat-clear-btn"
                        onClick={handleClearChat}
                        disabled={loading || messages.length <= 1}
                    >
                        <Trash2 size={14} />
                        Clear Chat
                    </button>
                </div>
            </header>

            <section className="chat-container">
                <div className="chat-prompts-bar">
                    {STARTER_PROMPTS.map((prompt) => (
                        <button
                            key={prompt}
                            type="button"
                            className="chat-prompt-chip"
                            onClick={() => submitMessage(prompt)}
                            disabled={loading}
                        >
                            {prompt}
                        </button>
                    ))}
                </div>

                <div className="chat-messages">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`chat-row ${msg.role === "user" ? "user" : "assistant"}`}
                        >
                            <div className="chat-avatar">
                                {msg.role === "user" ? <User size={16} /> : <Bot size={16} />}
                            </div>

                            <div className="chat-bubble">
                                <span className="chat-sender">
                                    {msg.role === "user" ? "You" : "DEV-HABITS Coach"}
                                </span>
                                <ChatMessageContent content={msg.content} />
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="chat-row assistant">
                            <div className="chat-avatar">
                                <Bot size={16} />
                            </div>
                            <div className="chat-bubble typing">
                                <span className="chat-sender">DEV-HABITS Coach</span>
                                <div className="chat-typing-dots">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {error && (
                    <div className="chat-error" role="alert">
                        <AlertCircle size={17} />
                        <span>{error}</span>
                    </div>
                )}

                <form className="chat-input-bar" onSubmit={handleFormSubmit}>
                    <input
                        type="text"
                        placeholder="Ask about your streaks, consistency, or daily routine..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        maxLength={1000}
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        disabled={loading || !input.trim()}
                        aria-label="Send message"
                    >
                        <Send size={16} />
                        Send
                    </button>
                </form>
            </section>
        </div>
    );
}
