import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Send } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { sendMessageToBackend } from "../services/api";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  source?: string;
}

const buildSuggestedQuestions = (theme: string, emotion: string, language: "en" | "ta") => {
  const common =
    language === "ta"
      ? [
          "இந்த இணையதளம் என்ன செய்யும்?",
          "ஸ்கேன் எப்படி தொடங்குவது?",
          "வினாடி வினா எப்படி வேலை செய்கிறது?",
          "ஸ்கேன் முடிந்த பிறகு என்ன நடக்கும்?",
        ]
      : [
          "What can this website do?",
          "How do I start the scan?",
          "How does the quiz work?",
          "What happens after scan?",
        ];

  const themeSpecific: Record<string, { en: string[]; ta: string[] }> = {
    Autism: {
      en: ["What is Autism mode?", "How does Autism mode help me?"],
      ta: ["ஆட்டிசம் முறை என்ன?", "ஆட்டிசம் முறை எனக்கு எப்படி உதவுகிறது?"],
    },
    ADHD: {
      en: ["What is ADHD mode?", "How does ADHD mode help me focus?"],
      ta: ["ADHD முறை என்ன?", "ADHD முறை கவனத்திற்கு எப்படி உதவுகிறது?"],
    },
    Visual: {
      en: ["What is Visual mode?", "How does Visual mode help with audio?"],
      ta: ["காட்சி முறை என்ன?", "காட்சி முறை ஒலியுடன் எப்படி உதவுகிறது?"],
    },
    Hearing: {
      en: ["What is Hearing mode?", "How do captions help in Hearing mode?"],
      ta: ["கேள்வி முறை என்ன?", "கேள்வி முறையில் வசன வரிகள் எப்படி உதவுகின்றன?"],
    },
  };

  const emotionSpecific =
    emotion === "sad"
      ? language === "ta"
        ? ["நான் சோகமாக இருந்தால் எந்த கதை வரும்?", "நீங்கள் என்னை ஆறுதல் கூறுவீர்களா?"]
        : ["What story will play when I feel sad?", "Can you comfort me?"]
      : language === "ta"
      ? ["நான் மகிழ்ச்சியாக இருந்தால் எந்த கதை வரும்?", "நீங்கள் என்னை ஊக்குவிப்பீர்களா?"]
      : ["What story will play when I feel joy?", "Can you encourage me?"];

  return [...common, ...((themeSpecific[theme]?.[language] || []) as string[]), ...emotionSpecific].slice(0, 6);
};

const ChatbotPage = () => {
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const theme = searchParams.get("theme") || "Autism";
  const emotion = (searchParams.get("emotion") || "joy").toLowerCase();
  const activeLanguage = (language || "en") as "en" | "ta";
  const copy =
    activeLanguage === "ta"
      ? {
          title: "AI உரையாடல் நண்பர்",
          subtitle: "உணர்வுகளை புரிந்துகொள்ளும் உங்கள் நட்பு உதவியாளர்",
          greeting: `வணக்கம் நண்பா. நான் உங்கள் BrightBridge உதவியாளர். ${theme} முறையில் உங்களுடன் பேச முடியும். இன்று நீங்கள் எப்படி உணர்கிறீர்கள்?`,
          placeholder: "உங்கள் செய்தியை இங்கே எழுதுங்கள்...",
          suggested: "பரிந்துரைக்கப்பட்ட கேள்விகள்",
          fallback: "இப்போது பதிலளிக்க சிரமமாக உள்ளது. இன்னொரு முறை முயற்சிக்கவும்.",
          replyFallback: "நான் உங்களுடன் இருக்கிறேன்.",
        }
      : {
          title: "AI Chatbot",
          subtitle: "Your friendly emotion-aware companion",
          greeting: `Hello, friend. I am your BrightBridge helper. I can chat with you in ${theme} mode. How are you feeling today?`,
          placeholder: "Type your message...",
          suggested: "Suggested Questions",
          fallback: "I had trouble replying just now. Please try one more time.",
          replyFallback: "I am here with you.",
        };

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: copy.greeting,
      sender: "bot",
    },
  ]);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const suggestedQuestions = buildSuggestedQuestions(theme, emotion, activeLanguage);

  useEffect(() => {
    setMessages([
      {
        id: 1,
        text: copy.greeting,
        sender: "bot",
      },
    ]);
  }, [copy.greeting]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: Date.now(),
      text: trimmed,
      sender: "user",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const finalPrompt =
        activeLanguage === "ta"
          ? `Reply fully in Tamil. User message: ${trimmed}`
          : trimmed;
      const data = await sendMessageToBackend(finalPrompt, emotion, theme);
      const botMsg: Message = {
        id: Date.now() + 1,
        text: data.reply || copy.replyFallback,
        sender: "bot",
        source: data.source || "unknown",
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const fallbackMsg: Message = {
        id: Date.now() + 2,
        text: copy.fallback,
        sender: "bot",
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    }
  };

  const useSuggestedQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="min-h-screen flex flex-col py-6 px-4">
      <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl font-bold text-foreground mb-2"
        >
          {copy.title}
        </motion.h1>
        <p className="text-muted-foreground mb-6">{copy.subtitle}</p>

        <div className="flex-1 glass-card p-4 mb-4 overflow-y-auto max-h-[60vh] space-y-3">
          {messages.map((msg) => (
            <div key={msg.id}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-body ${
                    msg.sender === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-muted text-foreground rounded-bl-md"
                  }`}
                >
                  {msg.text}
                  {msg.sender === "bot" && msg.source && (
                    <div className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                      {msg.source}
                    </div>
                  )}
                </div>
              </motion.div>

              {msg.id === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 ml-2"
                >
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {copy.suggested}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedQuestions.map((question) => (
                      <button
                        key={question}
                        onClick={() => useSuggestedQuestion(question)}
                        className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:border-primary hover:bg-primary/5"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          ))}
          <div ref={endRef} />
        </div>

        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={copy.placeholder}
            className="flex-1 rounded-2xl border border-border bg-card px-5 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={sendMessage}
            className="px-5 py-3 rounded-2xl bg-primary text-primary-foreground"
          >
            <Send size={18} />
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;
