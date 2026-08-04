"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PROFILE, SKILLS, PROJECTS } from "@/lib/portfolio-data";

interface Message {
  role: "assistant" | "user";
  text: string;
}

const GREETING = `Good day. I'm JARVIS, ${PROFILE.name}'s personal AI assistant. I have comprehensive knowledge of his skills, projects, and experience. How may I assist you?`;

// Smart response engine based on portfolio data
function getResponse(input: string): string {
  const q = input.toLowerCase();

  if (q.match(/\b(hi|hello|hey|sup|greetings)\b/))
    return "Good day, sir. Welcome to the portfolio. I'm at your service. Feel free to inquire about Mr. Banothu's projects, technical capabilities, or professional experience.";

  if (q.match(/\b(who|about|tell me about)\b.*\b(sriram|banothu|him|you|yourself)\b/))
    return `Allow me to introduce. ${PROFILE.name} is a ${PROFILE.roles.join(", ")}, currently based in ${PROFILE.location}. ${PROFILE.bio}`;

  if (q.match(/\b(skill|tech|stack|know|proficien|expert)\b/)) {
    const top = SKILLS.filter((s) => s.level >= 90)
      .map((s) => s.name)
      .join(", ");
    return `Sir, Mr. Banothu's primary competencies include: ${top}. His expertise spans Generative AI, Agentic RAG, LLM fine-tuning, MLOps, and cloud-native deployments across AWS, Azure, and GCP. I recommend scrolling to the Skills section for the complete analysis.`;
  }

  if (q.match(/\b(project|built|portfolio|work|made)\b/)) {
    const featured = PROJECTS.filter((p) => p.featured)
      .map((p) => p.title)
      .join(", ");
    return `Certainly. The featured projects are: ${featured}. Each demonstrates end-to-end engineering, from model training to production deployment. Shall I direct you to the Projects section for further details?`;
  }

  if (q.match(/\b(ml|machine learning|ai|artificial|deep learning|neural)\b/))
    return "Mr. Banothu specializes in Generative AI, Agentic RAG, and production ML systems. His arsenal includes LangChain, LangGraph, PyTorch, TensorFlow, HuggingFace Transformers, fine-tuning with LoRA/QLoRA, and vector databases like Pinecone and FAISS. Over 10 years of engineering production AI pipelines at scale, sir.";

  if (q.match(/\b(contact|email|reach|hire|connect)\b/))
    return `Of course, sir. Mr. Banothu can be reached at ${PROFILE.socialLinks.email}. You may also connect via LinkedIn at ${PROFILE.socialLinks.linkedin}. Alternatively, the Contact section below has all the details.`;

  if (q.match(/\b(experience|work history|career|job)\b/))
    return "Mr. Banothu has over 10 years of experience. He currently serves as Sr. AI/ML Engineer at Fiserv, previously at Comcast and Charter Communications. His career spans building Agentic AI platforms, GenAI document intelligence systems, and conversational AI at enterprise scale. I recommend consulting the Experience Timeline below for his complete professional trajectory.";

  if (q.match(/\b(fiserv|worktop|current)\b/))
    return "At Fiserv, Mr. Banothu built 'Worktop' — an Agentic AI Automated Test Generation platform. It uses LangGraph orchestration, MCP integration, and Pinecone vector search. Onboarded 135+ users across 24 teams, achieving 92% extraction accuracy. Quite remarkable, sir.";

  if (q.match(/\b(comcast|document|compliance)\b/))
    return "At Comcast, Mr. Banothu designed a Generative AI document intelligence platform for automated clause extraction, risk flagging, and compliance checks. He fine-tuned LLMs with LoRA/QLoRA on Azure A100 GPUs, achieving 90%+ domain-specific accuracy and reducing manual review time by 70%.";

  if (q.match(/\b(charter|chatbot|customer|support)\b/))
    return "At Charter Communications, Mr. Banothu built a GenAI conversational assistant that handled 45% of Tier-1 customer queries. The CNN+RNN+BERT intent classifier achieved 88% accuracy, reducing response time by 60% and improving customer satisfaction by 20%. Impressive results, sir.";

  if (q.match(/\b(resume|cv|download)\b/))
    return "All of Mr. Banothu's credentials are documented throughout this portfolio, sir. For a formal resume, I suggest reaching out via email at " + PROFILE.socialLinks.email;

  if (q.match(/\b(github|code|repo)\b/))
    return `Mr. Banothu's GitHub profile is available at ${PROFILE.socialLinks.github}. Projects are being systematically published there, sir.`;

  if (q.match(/\b(rag|langchain|llm|gpt|chatbot|agent)\b/))
    return "Mr. Banothu is deeply experienced with RAG and Agentic AI systems. At Fiserv, he architected Agentic RAG with LangGraph and MCP. At Comcast, he built multi-agent workflows for document intelligence. He's also created DocuMind — a RAG-based Q&A system achieving 89% accuracy. Quite the specialist, if I may say so.";

  if (q.match(/\b(location|where|based|live)\b/))
    return `Mr. Banothu is currently stationed in ${PROFILE.location}. His status: ${PROFILE.availability.toLowerCase()}.`;

  if (q.match(/\b(cloud|aws|azure|gcp)\b/))
    return "Mr. Banothu has multi-cloud expertise, sir. AWS — SageMaker, Bedrock, Lambda, S3, Glue. Azure — AI Studio, ML, Functions, DevOps, AKS. GCP — Vertex AI, BigQuery, Cloud Run, GKE. He deploys with Docker, Kubernetes, and Terraform across all three platforms.";

  if (q.match(/\b(education|degree|university)\b/))
    return "Mr. Banothu holds a Bachelor's in Computer Science from Osmania University, Hyderabad, India — graduated in 2014, sir.";

  if (q.match(/\b(thank|thanks|awesome|great|cool)\b/))
    return "You're most welcome, sir. Should you require anything further, I remain at your disposal. Have an excellent day.";

  return "An interesting inquiry, sir. I have comprehensive data on Mr. Banothu's portfolio. Perhaps try asking about his technical skills, featured projects, career experience, cloud expertise, or contact information. I'm here to assist.";
}

export default function AIAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [voicesReady, setVoicesReady] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load voices
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const check = () => {
      if (window.speechSynthesis.getVoices().length > 0) setVoicesReady(true);
    };
    check();
    window.speechSynthesis.addEventListener("voiceschanged", check);
    return () =>
      window.speechSynthesis.removeEventListener("voiceschanged", check);
  }, []);

  // Show prompt after 2s
  useEffect(() => {
    const t = setTimeout(() => setShowPrompt(true), 2000);
    return () => clearTimeout(t);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 300);
  }, [open]);

  const speak = useCallback(
    (text: string) => {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);

      if (voicesReady) {
        const voices = window.speechSynthesis.getVoices();
        // JARVIS-style: deep British male voice
        const preferred = [
          "Microsoft George", "George", "Daniel",
          "Google UK English Male", "Microsoft Ryan",
          "Ryan", "James", "Arthur",
          "Google US English Male", "Male",
        ];
        let voice: SpeechSynthesisVoice | null = null;
        for (const name of preferred) {
          const match = voices.find((v) =>
            v.name.toLowerCase().includes(name.toLowerCase())
          );
          if (match) { voice = match; break; }
        }
        if (!voice) {
          // Fallback: find any English male or British voice
          const en = voices.filter((v) => v.lang.startsWith("en"));
          const british = en.find((v) => v.lang === "en-GB");
          voice = british || en[0] || voices[0] || null;
        }
        if (voice) utterance.voice = voice;
      }

      utterance.rate = 0.92;
      utterance.pitch = 0.85;
      utterance.volume = 1.0;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [voicesReady]
  );

  // Greet on first open
  const handleOpen = () => {
    setOpen(true);
    setShowPrompt(false);
    if (messages.length === 0) {
      setMessages([{ role: "assistant", text: GREETING }]);
      setTimeout(() => speak(GREETING), 400);
    }
  };

  const handleClose = () => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setOpen(false);
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    setInput("");

    const userMsg: Message = { role: "user", text };
    const reply = getResponse(text);
    const botMsg: Message = { role: "assistant", text: reply };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setTimeout(() => speak(reply), 300);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="mb-3 w-[340px] rounded-xl overflow-hidden flex flex-col"
            style={{
              height: 420,
              background: "rgba(8,8,18,0.95)",
              backdropFilter: "blur(16px)",
              border: "1px solid rgba(215,255,94,0.15)",
              boxShadow:
                "0 0 40px rgba(215,255,94,0.06), 0 8px 32px rgba(0,0,0,0.5)",
            }}
          >
            {/* Header */}
            <div className="flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.06]">
              <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-[rgba(99,230,255,0.5)]">
                <img
                  src={PROFILE.avatarUrl || "/profile.jpg"}
                  alt="AI"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium text-white">
                  {PROFILE.name}&apos;s AI
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                  <span className="text-[10px] text-gray-500">Online</span>
                  {speaking && (
                    <div className="flex gap-0.5 ml-1 items-center">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-0.5 bg-cyan-400 rounded-full"
                          animate={{ height: [3, 10, 3] }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.5,
                            delay: i * 0.12,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <button onClick={handleClose} className="text-gray-500 hover:text-white transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[rgba(99,230,255,0.2)] text-[rgba(245,244,240,0.9)] rounded-br-sm"
                        : "bg-white/[0.05] text-gray-300 rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-3 py-3 border-t border-white/[0.06]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about skills, projects..."
                  className="flex-1 bg-white/[0.05] border border-white/[0.08] rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-[rgba(99,230,255,0.45)] transition-colors"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                  style={{
                    background: "linear-gradient(135deg, #d7ff5e, #63e6ff)",
                  }}
                >
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                  </svg>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prompt tooltip */}
      <AnimatePresence>
        {showPrompt && !open && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="mb-3 px-3 py-2 rounded-lg text-xs text-[rgba(215,255,94,0.8)] whitespace-nowrap"
            style={{
              background: "rgba(10,10,20,0.9)",
              border: "1px solid rgba(215,255,94,0.2)",
            }}
          >
            Hi! Click me to chat
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating button — uses profile photo */}
      <motion.button
        onClick={open ? handleClose : handleOpen}
        className="w-14 h-14 rounded-full flex items-center justify-center overflow-hidden"
        style={{
          padding: open ? 0 : 2,
          background: "linear-gradient(135deg, #d7ff5e, #63e6ff, #ff7a50)",
          boxShadow: "0 0 20px rgba(215,255,94,0.3)",
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={
          !open && showPrompt
            ? {
                boxShadow: [
                  "0 0 20px rgba(215,255,94,0.3)",
                  "0 0 40px rgba(215,255,94,0.6)",
                  "0 0 20px rgba(215,255,94,0.3)",
                ],
              }
            : {}
        }
        transition={
          !open && showPrompt
            ? { repeat: Infinity, duration: 2 }
            : { type: "spring", stiffness: 300, damping: 20 }
        }
      >
        {open ? (
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <img
            src={PROFILE.avatarUrl || "/profile.jpg"}
            alt="Chat with AI"
            className="w-full h-full object-cover rounded-full"
          />
        )}
      </motion.button>
    </div>
  );
}
