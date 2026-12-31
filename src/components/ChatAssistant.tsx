import React, { useState, useEffect, useRef } from "react";
import { X, Send, Shield, Sparkles, Minus, CheckCheck, Phone } from "lucide-react";
import { useCMS } from "./CMSContext";
import { detectVisitorGeo, VisitorGeo } from "../lib/geo";
import { submitLead } from "../lib/leads";

interface ChatMessage {
  id: string;
  sessionId?: string;
  from: "agent" | "user";
  text: string;
  timestamp: string;
}

const DEFAULT_CHIPS = [
  "I have a manuscript ready",
  "Request a custom project quote",
  "I need an expert ghostwriter",
  "Self-publish on Amazon & Barnes & Noble",
];

export const ChatAssistant: React.FC = () => {
  const { data: cms } = useCMS();
  const agentProfile = cms.agent_profile || {
    name: "Sarah Jenkins",
    role: "Senior Publishing Consultant",
    department: "Author Advisory Guild",
    avatar: "/author-2.webp",
    welcomeMessage:
      "Hello! Welcome to Beyond Book Publishing. I'm Sarah, your senior publishing consultant. Tell me about your book idea or manuscript!",
    statusText: "Online & replying instantly",
  };

  const [isOpen, setIsOpen] = useState(false);
  const [bubblePromptVisible, setBubblePromptVisible] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Author details
  const [visitorName, setVisitorName] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("bbp_visitor_name") || "";
    return "";
  });
  const [visitorEmail, setVisitorEmail] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("bbp_visitor_email") || "";
    return "";
  });
  const [visitorPhone, setVisitorPhone] = useState(() => {
    if (typeof window !== "undefined") return localStorage.getItem("bbp_visitor_phone") || "";
    return "";
  });
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactSavedNotice, setContactSavedNotice] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  // Silent background geolocation metadata for Admin CRM only (never displayed to visitor)
  const [geo, setGeo] = useState<VisitorGeo>({
    ip: "",
    country: "Global",
    countryCode: "",
    flag: "🌐",
    city: "",
    region: "",
  });

  const messagesBoxRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);
  const lastSeenAgentCountRef = useRef(0);
  const hasSeededWelcomeRef = useRef(false);
  const agentConnectedRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
    if (isOpen) {
      setUnreadCount(0);
      lastSeenAgentCountRef.current = messages.filter((m) => m.from === "agent").length;
    }
  }, [isOpen, messages]);

  const getSessionId = () => {
    if (typeof window === "undefined") return "server_session";
    let sId = sessionStorage.getItem("bbp_chat_session_id");
    if (!sId) {
      sId = `author_${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem("bbp_chat_session_id", sId);
    }
    return sId;
  };

  // 1. Silently detect visitor geo for admin console telemetry only
  useEffect(() => {
    let mounted = true;
    detectVisitorGeo().then((detected) => {
      if (mounted && detected) {
        setGeo(detected);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // 2. Delayed Initial Welcome Bubble
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem("bbp_chat_dismissed")) return;

    const timer = setTimeout(() => {
      setBubblePromptVisible(true);
    }, 12000);

    return () => clearTimeout(timer);
  }, []);

  // 3. Heartbeat: Sync active presence with Firestore & server
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sessionId = getSessionId();
    const pagePath = window.location.pathname || "/";

    const sendHeartbeat = async () => {
      const displayName = visitorName.trim() || `Author Visitor #${sessionId.slice(-4)}`;
      try {
        const { db } = await import("../lib/firebase");
        const { doc, setDoc } = await import("firebase/firestore");
        await setDoc(
          doc(db, "visitor_sessions", sessionId),
          {
            sessionId,
            visitorName: displayName,
            email: visitorEmail || "",
            currentPage: pagePath,
            country: geo.country || "Global",
            countryCode: geo.countryCode || "",
            flag: geo.flag || "🌐",
            city: geo.city || "",
            region: geo.region || "",
            ip: geo.ip || "",
            lastSeen: new Date().toISOString(),
            isOnline: true,
          },
          { merge: true }
        );
      } catch (e) {}

      try {
        await fetch("/api/chat/heartbeat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId,
            visitorName: displayName,
            email: visitorEmail,
            currentPage: pagePath,
            country: geo.country,
            countryCode: geo.countryCode,
            flag: geo.flag,
            city: geo.city,
            ip: geo.ip,
          }),
        });
      } catch (e) {}
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 25000);
    return () => clearInterval(interval);
  }, [visitorName, visitorEmail, geo]);

  // 4. Single persistent real-time Firestore subscription for this session (never re-subscribes on open/close)
  useEffect(() => {
    const sessionId = getSessionId();
    let unsub: (() => void) | undefined;
    let cancelled = false;

    const buildWelcomeMessage = (): ChatMessage => ({
      id: `welcome_${sessionId}`,
      sessionId,
      from: "agent",
      text:
        agentProfile.welcomeMessage ||
        "Hello! Welcome to Beyond Book Publishing. Tell me about your book idea or manuscript!",
      timestamp: new Date(0).toISOString(),
    });

    const mergeIncomingMessages = (incoming: ChatMessage[]) => {
      if (cancelled || incoming.length === 0) return;
      const byId = new Map<string, ChatMessage>();

      // Preserve welcome greeting so first-message snapshot never wipes it out
      const hasAnyGreeting = incoming.some((m) => m.id?.startsWith("welcome_"));
      if (!hasAnyGreeting) {
        const w = buildWelcomeMessage();
        byId.set(w.id, w);
      }

      for (const m of incoming) {
        const key = m.id || `${m.from}_${m.timestamp}_${m.text}`;
        byId.set(key, {
          id: key,
          sessionId: m.sessionId || sessionId,
          from: m.from === "user" ? "user" : "agent",
          text: m.text || "",
          timestamp: m.timestamp || new Date().toISOString(),
        });
      }
      const sorted = Array.from(byId.values()).sort(
        (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      setMessages(sorted);
      hasSeededWelcomeRef.current = true;

      // If a real human admin (non-auto, non-welcome) replied, stop auto-replies permanently
      const hasHumanReply = sorted.some(
        (m) => m.from === "agent" && !m.id.startsWith("welcome_") && !m.id.startsWith("auto_")
      );
      if (hasHumanReply) {
        agentConnectedRef.current = true;
      }

      const agentCount = sorted.filter((m) => m.from === "agent" && !m.id.startsWith("welcome_")).length;
      if (!isOpenRef.current) {
        const diff = Math.max(0, agentCount - lastSeenAgentCountRef.current);
        if (diff > 0) setUnreadCount(diff);
      } else {
        lastSeenAgentCountRef.current = agentCount;
      }
    };

    let unsubSession: (() => void) | undefined;

    (async () => {
      try {
        const { db } = await import("../lib/firebase");
        const { collection, doc, onSnapshot, query, where } = await import("firebase/firestore");
        if (cancelled) return;

        const q = query(collection(db, "chat_messages"), where("sessionId", "==", sessionId));
        unsub = onSnapshot(
          q,
          (snapshot) => {
            if (cancelled) return;
            const sessionDocs = snapshot.docs.map((d) => ({
              id: d.id,
              ...(d.data() as any),
            })) as ChatMessage[];
            if (sessionDocs.length > 0) {
              mergeIncomingMessages(sessionDocs);
            }
          },
          () => {
            // Fallback handled by initial API fetch
          }
        );

        unsubSession = onSnapshot(
          doc(db, "visitor_sessions", sessionId),
          (snap) => {
            if (cancelled || !snap.exists()) return;
            if (snap.data()?.agentConnected) {
              agentConnectedRef.current = true;
            }
          },
          () => {}
        );
      } catch (e) {}
    })();

    // Initial API fallback load
    fetch(`/api/chat-messages?sessionId=${encodeURIComponent(sessionId)}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          mergeIncomingMessages(list);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (unsub) unsub();
      if (unsubSession) unsubSession();
    };
  }, []);

  // Scroll ONLY inside the chat container (never scroll the main page viewport!)
  useEffect(() => {
    if (isOpen && messagesBoxRef.current) {
      messagesBoxRef.current.scrollTop = messagesBoxRef.current.scrollHeight;
    }
  }, [messages, isOpen, isTyping]);

  // Open Chat Window
  const handleOpenChat = () => {
    setIsOpen(true);
    setBubblePromptVisible(false);
    setUnreadCount(0);
    sessionStorage.setItem("bbp_chat_dismissed", "1");

    // Display local welcome greeting without creating phantom duplicate server writes
    if (messages.length === 0 && !hasSeededWelcomeRef.current) {
      hasSeededWelcomeRef.current = true;
      const welcome: ChatMessage = {
        id: `welcome_${getSessionId()}`,
        sessionId: getSessionId(),
        from: "agent",
        text:
          agentProfile.welcomeMessage ||
          "Hello! Welcome to Beyond Book Publishing. How can I assist with your book project today?",
        timestamp: new Date().toISOString(),
      };
      setMessages([welcome]);
      lastSeenAgentCountRef.current = 1;
    }
  };

  const handleCloseChat = () => {
    setIsOpen(false);
  };

  // Post message to Firestore & backend server
  const postMessageToServer = async (msg: ChatMessage) => {
    const sessionId = getSessionId();
    const displayName = visitorName.trim() || `Author Visitor #${sessionId.slice(-4)}`;

    const payload = {
      id: msg.id,
      sessionId,
      from: msg.from,
      text: msg.text,
      timestamp: msg.timestamp,
    };

    try {
      const { db } = await import("../lib/firebase");
      const { doc, setDoc } = await import("firebase/firestore");
      await setDoc(doc(db, "chat_messages", msg.id), payload);
      await setDoc(
        doc(db, "visitor_sessions", sessionId),
        {
          sessionId,
          lastSeen: msg.timestamp,
          lastMessage: msg.text,
          visitorName: displayName,
          email: visitorEmail || "",
          phone: visitorPhone || "",
          country: geo.country || "Global",
          countryCode: geo.countryCode || "",
          flag: geo.flag || "🌐",
          city: geo.city || "",
          region: geo.region || "",
          ip: geo.ip || "",
          lastMessageAt: msg.timestamp,
          isOnline: true,
        },
        { merge: true }
      );
    } catch (e) {}

    try {
      await fetch("/api/chat-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (e) {}
  };

  const buildConsultantReply = (userText: string): string => {
    const t = userText.toLowerCase();
    const contactPhone = cms.header_phone || cms.phone_number || "+1 (800) 555-0199";
    const contactEmail = cms.contact_email || "info@beyondbookpublishing.com";
    if (t.includes("ghostwrit") || t.includes("write") || t.includes("idea")) {
      return `We pair you directly with an experienced in-house ghostwriter in your genre—with full confidentiality (NDA) and 100% copyright & royalty ownership. What genre or approximate page/word count do you have in mind?`;
    }
    if (t.includes("manuscript") || t.includes("edit") || t.includes("proofread")) {
      return `Wonderful! Whether your manuscript needs developmental editing, proofreading, custom cover design, or full publishing on Amazon KDP & Barnes & Noble, you keep 100% of your royalties. About how many words is your manuscript?`;
    }
    if (t.includes("quote") || t.includes("price") || t.includes("cost") || t.includes("package")) {
      return `Our publishing and writing packages are transparent with zero hidden fees and 100% author royalties. Share your email or phone above and tell us which service you need (Writing, Editing, Publishing, or Marketing) so we can prepare a tailored breakdown right away.`;
    }
    if (t.includes("amazon") || t.includes("publish") || t.includes("self-publish") || t.includes("distribution")) {
      return `We handle end-to-end formatting, ISBN & copyright setup, custom cover design, and global distribution across Amazon KDP, IngramSpark, Barnes & Noble, and Apple Books—while you retain 100% of all royalties. Would you like a free publishing roadmap sent to your email?`;
    }
    return `Thank you for reaching out to Beyond Book Publishing! A senior publishing advisor has received your message. You can share your Name, Email & Phone above (or reach us anytime at ${contactEmail} / ${contactPhone}) and tell us a little about your book project.`;
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend !== undefined ? textToSend : inputValue).trim();
    if (!text || isSending) return;

    setIsSending(true);
    setInputValue("");

    const sessionId = getSessionId();
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const newMsg: ChatMessage = {
      id: msgId,
      sessionId,
      from: "user",
      text,
      timestamp: new Date().toISOString(),
    };

    const hadUserMessageBefore = messages.some((m) => m.from === "user");
    setMessages((prev) => [...prev, newMsg]);

    await postMessageToServer(newMsg);
    setIsSending(false);

    if (!visitorEmail && !hadUserMessageBefore) {
      setShowContactForm(true);
    }

    // Immediate helpful response only if a live human consultant hasn't joined yet
    if (!agentConnectedRef.current) {
      setIsTyping(true);
      setTimeout(async () => {
        setIsTyping(false);
        if (agentConnectedRef.current) return;
        const autoReply: ChatMessage = {
          id: `auto_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          sessionId,
          from: "agent",
          text: buildConsultantReply(text),
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) =>
          prev.some((m) => m.id === autoReply.id) ? prev : [...prev, autoReply]
        );
        await postMessageToServer(autoReply);
      }, 950);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() && !visitorEmail.trim() && !visitorPhone.trim()) return;

    if (typeof window !== "undefined") {
      localStorage.setItem("bbp_visitor_name", visitorName);
      localStorage.setItem("bbp_visitor_email", visitorEmail);
      localStorage.setItem("bbp_visitor_phone", visitorPhone);
    }

    const sessionId = getSessionId();
    const displayName = visitorName.trim() || `Author Visitor #${sessionId.slice(-4)}`;

    try {
      const { db } = await import("../lib/firebase");
      const { doc, setDoc } = await import("firebase/firestore");
      await setDoc(
        doc(db, "visitor_sessions", sessionId),
        {
          visitorName: displayName,
          email: visitorEmail.trim(),
          phone: visitorPhone.trim(),
          lastSeen: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (e) {}

    try {
      await fetch("/api/chat/visitor-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          visitorName: displayName,
          email: visitorEmail.trim(),
          phone: visitorPhone.trim(),
          country: geo.country,
          countryCode: geo.countryCode,
          flag: geo.flag,
          city: geo.city,
          ip: geo.ip,
        }),
      });
    } catch (e) {}

    try {
      const latestUserMessage = [...messages].reverse().find((m) => m.from === "user")?.text || "";
      await submitLead({
        name: displayName,
        email: visitorEmail.trim(),
        phone: visitorPhone.trim(),
        service: "Live Chat Signup",
        message: latestUserMessage || "Visitor submitted contact information inside Live Chat.",
        source: "live-chat-contact",
      });
    } catch (e) {}

    setContactSavedNotice(true);
    setTimeout(() => {
      setContactSavedNotice(false);
      setShowContactForm(false);
    }, 1500);
  };

  return (
    <>
      {/* ================= FLOATING LAUNCHER BUTTON & WELCOME BUBBLE ================= */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {bubblePromptVisible && !isOpen && (
          <div className="mb-3 max-w-xs sm:max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-200/80 p-4 animate-in fade-in slide-in-from-bottom-3 duration-300 relative">
            <button
              type="button"
              onClick={() => {
                setBubblePromptVisible(false);
                sessionStorage.setItem("bbp_chat_dismissed", "1");
              }}
              className="absolute top-2.5 right-2.5 text-gray-400 hover:text-gray-600 p-1 cursor-pointer"
              aria-label="Dismiss chat prompt"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-start gap-3 cursor-pointer" onClick={handleOpenChat}>
              <div className="relative flex-shrink-0">
                <img
                  src={agentProfile.avatar}
                  alt={agentProfile.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-gold shadow-xs"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-white animate-pulse" />
              </div>
              <div className="pr-4">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold text-navy">{agentProfile.name}</h4>
                  <span className="text-[10px] text-green-700 bg-green-50 px-1.5 py-0.2 rounded font-semibold">
                    Online
                  </span>
                </div>
                <p className="text-[11px] text-gray-600 mt-1 line-clamp-2 leading-relaxed">
                  {agentProfile.welcomeMessage ||
                    "Hello! Have a question about publishing or ghostwriting? Let's chat live."}
                </p>
                <span className="text-[11px] font-bold text-gold inline-flex items-center gap-1 mt-2 hover:underline">
                  Start Live Chat &rarr;
                </span>
              </div>
            </div>
          </div>
        )}

        {!isOpen && (
          <button
            type="button"
            onClick={handleOpenChat}
            className="group relative flex items-center gap-2.5 bg-navy hover:bg-[#1a2c42] text-white pl-4 pr-5 py-3.5 rounded-full shadow-2xl hover:shadow-gold/20 hover:scale-[1.02] transition-all duration-200 cursor-pointer border border-gold/40"
            aria-label="Open live chat"
          >
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>

            <div className="flex items-center gap-2">
              <img
                src={agentProfile.avatar}
                alt={agentProfile.name}
                className="w-7 h-7 rounded-full object-cover border border-gold/60"
              />
              <div className="text-left">
                <div className="text-xs font-bold tracking-wide flex items-center gap-1">
                  <span>Chat with {agentProfile.name?.split(" ")[0] || "Consultant"}</span>
                </div>
                <div className="text-[10px] text-emerald-400 font-medium -mt-0.5">
                  {agentProfile.statusText || "Live Support Online"}
                </div>
              </div>
            </div>

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-md animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>
        )}
      </div>

      {/* ================= LIVE CHAT MESSENGER WINDOW ================= */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[95vw] sm:w-[380px] md:w-[410px] h-[560px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-navy via-[#1a2e48] to-navy text-white p-4 border-b border-gold/30 flex items-center justify-between relative shadow-sm">
            <div className="flex items-center gap-3">
              <div className="relative flex-shrink-0">
                <img
                  src={agentProfile.avatar}
                  alt={agentProfile.name}
                  className="w-11 h-11 rounded-full object-cover border-2 border-gold shadow-md"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-navy animate-pulse" />
              </div>
              <div>
                <h3 className="font-bold text-sm tracking-wide flex items-center gap-1.5">
                  <span>{agentProfile.name}</span>
                  <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-400/30">
                    Live
                  </span>
                </h3>
                <p className="text-[11px] text-gold/90 font-medium">{agentProfile.role}</p>
                <div className="flex items-center gap-1 text-[10px] text-gray-300 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>{agentProfile.statusText || "Online & ready to assist"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowContactForm((v) => !v)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  showContactForm ? "bg-gold text-navy" : "text-gray-300 hover:text-white hover:bg-white/10"
                }`}
                title="Leave Name, Email & Phone"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCloseChat}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Minimize chat"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleCloseChat}
                className="p-1.5 text-gray-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                title="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Optional Inline Lead Info Box */}
          {showContactForm && (
            <div className="bg-amber-50/95 border-b border-amber-200 p-3 text-xs animate-in fade-in duration-200">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-navy flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-gold" />
                  <span>Where can we send your quote?</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowContactForm(false)}
                  className="text-gray-500 hover:text-gray-800 text-[10px] cursor-pointer"
                >
                  Hide
                </button>
              </div>
              <form onSubmit={handleSaveContact} className="space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="Your Name"
                    className="border border-gray-300 rounded-lg px-2 py-1 text-xs outline-none focus:border-navy bg-white text-gray-800"
                  />
                  <input
                    type="email"
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    placeholder="Your Email"
                    className="border border-gray-300 rounded-lg px-2 py-1 text-xs outline-none focus:border-navy bg-white text-gray-800"
                  />
                </div>
                <input
                  type="tel"
                  value={visitorPhone}
                  onChange={(e) => setVisitorPhone(e.target.value)}
                  placeholder="Phone Number (Optional)"
                  className="w-full border border-gray-300 rounded-lg px-2 py-1 text-xs outline-none focus:border-navy bg-white text-gray-800"
                />
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-[10px] text-gray-600">
                    {contactSavedNotice
                      ? "Saved! Consultant will follow up."
                      : "We respect 100% author confidentiality."}
                  </span>
                  <button
                    type="submit"
                    className="bg-navy hover:bg-gold hover:text-navy text-white text-[11px] font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Message Thread */}
          <div
            ref={messagesBoxRef}
            className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fcfcfd]"
          >
            <div className="text-center py-1">
              <span className="inline-flex items-center gap-1 text-[10px] text-gray-400 bg-white border border-gray-200/80 px-2.5 py-0.5 rounded-full shadow-2xs">
                <Shield className="w-2.5 h-2.5 text-gold" />
                <span>Private Author Advisory Channel</span>
              </span>
            </div>

            {messages.map((msg) => {
              const isAgent = msg.from === "agent";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 items-end ${isAgent ? "justify-start" : "justify-end"}`}
                >
                  {isAgent && (
                    <img
                      src={agentProfile.avatar}
                      alt={agentProfile.name}
                      className="w-7 h-7 rounded-full object-cover border border-gold flex-shrink-0 mb-1"
                    />
                  )}

                  <div
                    className={`max-w-[78%] flex flex-col ${isAgent ? "items-start" : "items-end"}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 px-1">
                      <span className="text-[10px] font-bold text-gray-500">
                        {isAgent ? agentProfile.name : visitorName || "You"}
                      </span>
                      <span className="text-[9px] text-gray-400">
                        {msg.timestamp
                          ? new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                    </div>

                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed shadow-xs whitespace-pre-wrap break-words ${
                        isAgent
                          ? "bg-white text-gray-800 border border-gray-200/90 rounded-bl-xs"
                          : "bg-navy text-white rounded-br-xs"
                      }`}
                    >
                      {msg.text}
                    </div>

                    {!isAgent && (
                      <span className="text-[9px] text-gray-400 mt-0.5 flex items-center gap-0.5">
                        <CheckCheck className="w-3 h-3 text-emerald-500" />
                        <span>Delivered</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-2 items-end justify-start">
                <img
                  src={agentProfile.avatar}
                  alt={agentProfile.name}
                  className="w-7 h-7 rounded-full object-cover border border-gold flex-shrink-0 mb-1"
                />
                <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-xs px-3.5 py-2.5 text-xs text-gray-500 italic shadow-xs">
                  {agentProfile.name?.split(" ")[0] || "Consultant"} is typing...
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggestion Chips */}
          <div className="px-3 py-1.5 bg-gray-50/80 border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {DEFAULT_CHIPS.map((chip, cIdx) => (
              <button
                key={cIdx}
                type="button"
                onClick={() => handleSendMessage(chip)}
                className="whitespace-nowrap text-[10px] font-medium bg-white hover:bg-gold/10 hover:border-gold/50 text-navy border border-gray-200 px-2.5 py-1 rounded-full transition-colors cursor-pointer flex-shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Reply Input Bar */}
          <div className="p-3 bg-white border-t border-gray-200">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Type your message to the consultant..."
                className="flex-1 bg-gray-50 border border-gray-200 focus:bg-white focus:border-navy rounded-xl px-3.5 py-2.5 text-xs text-gray-800 outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isSending}
                className="bg-navy hover:bg-gold hover:text-navy disabled:opacity-40 text-white p-2.5 rounded-xl transition-all cursor-pointer flex-shrink-0 shadow-xs"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <div className="flex items-center justify-between text-[10px] text-gray-400 mt-1 px-1">
              <span>Press Enter to send</span>
              <span>100% Author Royalties</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
