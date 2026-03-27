"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  Send,
  ArrowLeft,
  MoreVertical,
  Search,
  Lock,
  MessageSquare,
} from "lucide-react";
import api from "@/services/api-service";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslation } from "@/context/LanguageContext";

export default function ConversationsPage() {
  const { t, locale } = useTranslation();
  const [threads, setThreads] = useState<any[]>([]);
  const [activeThread, setActiveThread] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchThreads = async () => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (!token || !userStr) {
      router.push("/login");
      return;
    }

    const currentUser = JSON.parse(userStr);

    try {
      console.log("PAGE: fetchThreads starting...");
      const response = await api.getConversations(token);
      console.log("PAGE: fetchThreads response:", response);
      if (response.conversations) {
        const formattedThreads = response.conversations.map((conv: any) => ({
          _id: conv._id,
          user: conv.participants.find(
            (p: any) => p._id !== currentUser._id,
          ) || { username: "Deleted User" },
          messages: conv.messages,
          lastMessage: conv.messages[conv.messages.length - 1],
        }));
        setThreads(formattedThreads);
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [router]);

  useEffect(() => {
    const search = async () => {
      if (searchQuery.length < 2) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const token = localStorage.getItem("token");
        const response = await api.searchUsers(searchQuery, token || "");
        setSearchResults(response.users || []);
      } catch (err) {
        console.error("Search failed:", err);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(search, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const selectThread = (thread: any) => {
    setActiveThread(thread);
    setMessages(
      thread.messages.sort(
        (a: any, b: any) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      ),
    );
    setShowChat(true);
    setSearchQuery("");
    setSearchResults([]);
  };

  const startNewChat = async (targetUser: any) => {
    const token = localStorage.getItem("token");
    try {
      const response = await api.startConversation(targetUser._id, token || "");
      if (response.conversation) {
        // Re-fetch everything to ensure consistent state
        await fetchThreads();

        // We need to find the thread in the updated state.
        // Since setState is async, we'll use a trick or just let the user click it for now,
        // but let's try to find it in the response participants to create a virtual thread if needed,
        // or just select it after the next render.
        // BETTER: manually format the thread from the response
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const currentUser = JSON.parse(userStr);
          const newThread = {
            _id: response.conversation._id,
            user:
              response.conversation.participants.find(
                (p: any) => p._id !== currentUser._id,
              ) || targetUser,
            messages: response.conversation.messages || [],
            lastMessage:
              response.conversation.messages?.[
                response.conversation.messages.length - 1
              ],
          };
          selectThread(newThread);
        }
      }
    } catch (err) {
      console.error("Failed to start conversation:", err);
    } finally {
      setSearchQuery("");
      setSearchResults([]);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeThread) return;

    const token = localStorage.getItem("token");
    try {
      const response = await api.post(
        "/messages",
        {
          body: newMessage,
          receiverID: activeThread.user._id,
          conversationID: activeThread._id,
        },
        token || "",
      );

      if (response.message) {
        const updatedMsg = response.message;
        setMessages([...messages, updatedMsg]);

        // Update the thread in the sidebar
        setThreads((prev) =>
          prev
            .map((t) =>
              t._id === activeThread._id
                ? {
                    ...t,
                    lastMessage: updatedMsg,
                    messages: [...t.messages, updatedMsg],
                  }
                : t,
            )
            .sort(
              (a, b) =>
                new Date(b.lastMessage.createdAt).getTime() -
                new Date(a.lastMessage.createdAt).getTime(),
            ),
        );

        setNewMessage("");
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--aura-bg)" }}>
      <Sidebar />
      <MobileNav />

      <main className="flex-1 md:ms-[240px] flex h-[calc(100vh-64px)] md:h-screen overflow-hidden">
        {/* Thread List */}
        <div
          className={`
          w-full lg:w-[350px] shrink-0 flex flex-col transition-all duration-300
          ${showChat ? "hidden lg:flex" : "flex"}
        `}
          style={{
            background: "var(--aura-surface)",
            borderInlineEnd: "1px solid var(--aura-border)",
          }}
        >
          <div className="p-6">
            <h1
              className="text-xl font-bold mb-4"
              style={{ color: "var(--aura-text)" }}
            >
              {t("threads.title")}
            </h1>
            <div className="relative mb-4">
              <Search
                className="absolute inset-s-3 top-1/2 -translate-y-1/2"
                size={16}
                style={{ color: "var(--aura-text-tertiary)" }}
              />
              <input
                type="text"
                placeholder={t("threads.search_users")}
                className="input-field ps-10 h-10 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              {/* Search Results Dropdown */}
              <AnimatePresence>
                {searchQuery.length >= 2 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-12 left-0 w-full z-50 rounded-2xl p-2 shadow-2xl border border-(--aura-border) backdrop-blur-xl"
                    style={{ background: "var(--aura-surface-raised)" }}
                  >
                    {isSearching ? (
                      <div className="p-4 text-center">
                        <div className="w-5 h-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto" />
                      </div>
                    ) : searchResults.length > 0 ? (
                      <div className="max-h-60 overflow-y-auto space-y-1">
                        {searchResults.map((user) => (
                          <button
                            key={user._id}
                            onClick={() => startNewChat(user)}
                            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-primary/10 transition-colors text-start"
                          >
                            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold overflow-hidden">
                              {user.profileImage ? (
                                <img
                                  src={user.profileImage}
                                  alt={user.username || "User"}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                user.username[0].toUpperCase()
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p
                                className="text-xs font-bold truncate"
                                style={{ color: "var(--aura-text)" }}
                              >
                                {user.firstName} {user.lastName}
                              </p>
                              <p
                                className="text-[10px] truncate"
                                style={{ color: "var(--aura-text-tertiary)" }}
                              >
                                @{user.username}
                              </p>
                            </div>
                            <div className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[8px] font-bold">
                              {t("threads.start_chat")}
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center text-xs text-(--aura-text-tertiary)">
                        {t("threads.no_results")}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* View Tabs */}
            <div
              className="flex p-1 rounded-xl mb-2"
              style={{ background: "var(--aura-surface-raised)" }}
            >
              <button
                onClick={() => router.push("/messages")}
                className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all text-(--aura-text-tertiary)"
              >
                {t("threads.tab_feedback")}
              </button>
              <button
                className="flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all shadow-sm"
                style={{
                  background: "var(--aura-surface)",
                  color: "var(--aura-text)",
                }}
              >
                {t("threads.tab_threads")}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-20">
            {threads.length === 0 && !loading ? (
              <div className="text-center py-10 px-4">
                <div
                  className="w-12 h-12 rounded-xl bg-(--aura-surface-raised) flex items-center justify-center mx-auto mb-4"
                  style={{ color: "var(--aura-text-tertiary)" }}
                >
                  <MessageSquare size={20} />
                </div>
                <p
                  className="text-sm font-semibold mb-1"
                  style={{ color: "var(--aura-text)" }}
                >
                  {t("threads.no_threads_title")}
                </p>
                <p
                  className="text-xs"
                  style={{ color: "var(--aura-text-tertiary)" }}
                >
                  {t("threads.no_threads_desc")}
                </p>
              </div>
            ) : (
              threads.map((thread) => (
                <button
                  key={thread._id}
                  onClick={() => selectThread(thread)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl mb-1 transition-all
                    ${activeThread?._id === thread._id ? "bg-(--aura-primary-soft) shadow-inner" : "hover:bg-(--aura-surface-raised)"}
                  `}
                >
                  <div className="w-11 h-11 rounded-xl bg-(--aura-primary-soft) flex items-center justify-center text-primary font-bold text-lg shrink-0">
                    <Lock size={20} />
                  </div>
                  <div className="flex-1 min-w-0 text-start">
                    <div className="flex items-center justify-between mb-0.5">
                      <p
                        className="font-semibold text-sm truncate"
                        style={{ color: "var(--aura-text)" }}
                      >
                        {t("threads.anonymous_user")}
                      </p>
                      <span
                        className="text-[10px]"
                        style={{ color: "var(--aura-text-tertiary)" }}
                      >
                        {thread.lastMessage
                          ? new Date(
                              thread.lastMessage.createdAt,
                            ).toLocaleDateString()
                          : ""}
                      </span>
                    </div>
                    <p
                      className="text-xs truncate"
                      style={{ color: "var(--aura-text-secondary)" }}
                    >
                      {thread.lastMessage?.body || t("threads.last_msg_none")}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div
          className={`
          flex-1 flex flex-col transition-all duration-300
          ${showChat ? "flex" : "hidden lg:flex"}
        `}
          style={{ background: "var(--aura-bg)" }}
        >
          {activeThread ? (
            <>
              {/* Chat Header */}
              <div
                className="h-16 flex items-center justify-between px-6 bg-(--aura-surface) border-b"
                style={{ borderColor: "var(--aura-border)" }}
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowChat(false)}
                    className="lg:hidden p-2 -ml-2 rounded-full hover:bg-(--aura-surface-raised) transition-all"
                  >
                    <ArrowLeft
                      size={20}
                      className={locale === "ar" ? "rotate-180" : ""}
                    />
                  </button>
                  <div className="w-9 h-9 rounded-lg bg-(--aura-primary-soft) flex items-center justify-center text-primary font-bold">
                    <Lock size={16} />
                  </div>
                  <div>
                    <h2
                      className="text-sm font-bold"
                      style={{ color: "var(--aura-text)" }}
                    >
                      {t("threads.anonymous_user")}
                    </h2>
                    <p
                      className="text-[10px] flex items-center gap-1"
                      style={{ color: "var(--aura-text-secondary)" }}
                    >
                      <Lock size={10} className="text-emerald-500" />{" "}
                      {t("threads.encrypted")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="px-2 py-1 rounded-md text-[10px] font-bold tracking-tight bg-emerald-50 text-emerald-600 border border-emerald-100 uppercase">
                    {t("threads.secure")}
                  </div>
                  <button
                    className="p-2 rounded-full hover:bg-(--aura-surface-raised) transition-all"
                    style={{ color: "var(--aura-text-tertiary)" }}
                  >
                    <MoreVertical size={18} />
                  </button>
                </div>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((msg, idx) => {
                  const isMe = msg.senderID?._id !== activeThread.user._id;
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      key={msg._id}
                      className={`flex ${isMe ? "justify-start" : "justify-end"}`}
                    >
                      <div
                        className={`
                        max-w-[70%] p-3 px-4 rounded-2xl text-sm shadow-sm
                        ${
                          isMe
                            ? "bg-primary text-white"
                            : "bg-(--aura-surface) border border-(--aura-border)"
                        }
                      `}
                        style={{
                          color: isMe ? "white" : "var(--aura-text)",
                          borderRadius: isMe
                            ? locale === "ar"
                              ? "20px 20px 4px 20px"
                              : "20px 20px 20px 4px"
                            : locale === "ar"
                              ? "20px 20px 20px 4px"
                              : "20px 20px 4px 20px",
                        }}
                      >
                        <p>{msg.body}</p>
                        <p
                          className={`text-[9px] mt-1 ${isMe ? "text-white/60" : "text-gray-400"}`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div
                className="p-4 bg-[var(--aura-surface)] border-t"
                style={{ borderColor: "var(--aura-border)" }}
              >
                <form
                  onSubmit={handleSendMessage}
                  className="flex gap-2 max-w-4xl mx-auto"
                >
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={t("threads.type_placeholder")}
                      className="input-field h-11 pe-12 text-sm"
                    />
                    <div className="absolute inset-inline-end-3 top-1/2 -translate-y-1/2 text-[10px] font-bold opacity-30 select-none">
                      AES-256
                    </div>
                  </div>
                  <button
                    disabled={!newMessage.trim()}
                    className="btn-primary w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-50"
                  >
                    <Send
                      size={18}
                      className={locale === "ar" ? "rotate-180" : ""}
                    />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-(--aura-bg)">
              <div
                className="w-16 h-16 rounded-2xl bg-(--aura-surface-raised) flex items-center justify-center mb-6"
                style={{ color: "var(--aura-text-tertiary)" }}
              >
                <Shield size={28} />
              </div>
              <h3
                className="text-lg font-bold mb-2"
                style={{ color: "var(--aura-text)" }}
              >
                {t("threads.select_thread_title")}
              </h3>
              <p
                className="text-sm max-w-xs mx-auto"
                style={{ color: "var(--aura-text-secondary)" }}
              >
                {t("threads.select_thread_desc")}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
