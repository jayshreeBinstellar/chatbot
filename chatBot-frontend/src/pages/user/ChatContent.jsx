import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef } from "react";
import { setInput, sendMessageToAI } from "../../store/slice/AiChatSlice";
import { fetchMessages, setCurrentConversation, addMessageToConversation } from "../../store/slice/ChatSlice";
import ChatMessage from "./ChatMessages";
import ChatInput from "../../components/ChatInput";
import { Loader2 } from "lucide-react";

const ChatContent = () => {
  const dispatch = useDispatch();
  const messagesEndRef = useRef(null);

  const { input, loading: aiLoading, error: aiError } = useSelector((state) => state.aiChat);
  const { currentConversationId, messages: conversationMessages, messagesLoading, conversations = [] } = useSelector((state) => state.chat);

  const convMsgs = Array.isArray(conversationMessages)
    ? conversationMessages
    : Array.isArray(conversationMessages?.messages)
      ? conversationMessages.messages
      : [];

  const processedConvMsgs = convMsgs.flatMap((msg) => {
    let aiResp = msg.ai_response ?? msg.aiResponse ?? null;
    if (typeof aiResp === "string") {
      try { aiResp = JSON.parse(aiResp); }
      catch (e) { aiResp = { answer: aiResp }; }
    }
    // helper to find image/url in message object
    const findImageUrl = (m) => {
      if (!m) return null;
      if (typeof m === 'string') {
        // quick URL regex
        const urlMatch = m.match(/(https?:\/\/[^\s)\]]+\.(?:png|jpg|jpeg|gif|webp))/i);
        return urlMatch ? urlMatch[0] : null;
      }
      if (m.image_url) return m.image_url;
      if (m.media_url) return m.media_url;
      if (m.image) return (typeof m.image === 'string') ? m.image : (m.image.url || null);
      if (m.media && Array.isArray(m.media) && m.media[0]) return m.media[0].url || null;
      if (m.attachments && Array.isArray(m.attachments) && m.attachments[0]) return m.attachments[0].url || null;
      if (m.user_image?.url) return m.user_image.url;
      return null;
    };

    const userMessage = {
      id: `${msg.id}-user`,
      role: "user",
      text: msg.user_message ?? msg.text ?? "",
      image: findImageUrl(msg) || findImageUrl(msg.user_image) || null,
      created_at: msg.created_at ?? msg.createdAt
    };

    // Helper to extract string from nested ai response objects
    const extractText = (val) => {
      if (val == null) return "";
      if (typeof val === "string") return val;
      if (typeof val === "object") {
        if (val.answer !== undefined) return extractText(val.answer);
        if (val.text !== undefined) return extractText(val.text);
        if (val.reply !== undefined) return extractText(val.reply);
        if (val.summary !== undefined) return extractText(val.summary);
        for (const k of Object.keys(val)) {
          const t = extractText(val[k]);
          if (typeof t === "string" && t.length > 0) return t;
        }
        try { return JSON.stringify(val); } catch (e) { return String(val); }
      }
      return String(val);
    };

    const aiText = aiResp ? extractText(aiResp) : "";

    const aiMessage = aiResp
      ? {
        id: `${msg.id}-ai`,
        role: "assistant",
        text: aiText,
        image: findImageUrl(aiResp) || (aiResp?.type === "meal_plan" ? findImageUrl(msg) : null),
        summary: extractText(aiResp?.summary) || aiResp?.summary || msg.summary,
        actionSteps: aiResp?.action_steps ?? aiResp?.actionSteps ?? msg.actionSteps,
        type: aiResp?.type ?? msg.type,
        disclaimer: extractText(aiResp?.disclaimer) || aiResp?.disclaimer || msg.disclaimer,
        created_at: msg.created_at ?? msg.createdAt
      }
      : null;

    return aiMessage ? [userMessage, aiMessage] : [userMessage];
  });

  useEffect(() => {
    if (conversations.length === 0) return;
    const lastId = localStorage.getItem("lastConversationId");
    if (lastId) {
      const conv = conversations.find(c => c.conversationid.toString() === lastId.toString());
      if (conv) {
        dispatch(setCurrentConversation(conv.conversationid));
        dispatch(fetchMessages(conv.conversationid));
      }
    }
  }, [conversations, dispatch]);

  const allMessages = processedConvMsgs;

  const prevMessageCount = useRef(allMessages.length);

  useEffect(() => {
    if (allMessages.length > prevMessageCount.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
    prevMessageCount.current = allMessages.length;
  }, [allMessages]);

  const sendMessage = async (text, file) => {
    const hasText = (text || input || '').trim().length > 0;
    const hasFile = !!file;
    if (!hasText && !hasFile) return;
    if (aiLoading) return;

    const userText = (text !== undefined && text !== null) ? text : input;
    dispatch(setInput(""));

    // Create image URL if file is provided
    const imageUrl = file ? URL.createObjectURL(file) : null;

    // ALWAYS show user message immediately (text or image placeholder)
    dispatch(
      addMessageToConversation({
        conversationId: currentConversationId || "temp",
        role: "user",
        text: userText?.trim() ? userText : '',
        image: imageUrl,
        temp: true,
      })
    );

    // send payload (text and optional file)
    await dispatch(sendMessageToAI({ text: userText, file }));
  };


  return (
    <div className="flex flex-col h-screen bg-white dark:bg-gray-900">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto flex flex-col h-[50px]">
          {allMessages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-2">
                <h2 className="text-xl font-semibold text-gray-500 dark:text-gray-400">Start a conversation</h2>
                <p className="text-sm text-gray-400 dark:text-gray-500">Ask me anything about your health and wellness</p>
              </div>
            </div>
          ) : (
            allMessages.map((msg, i) => (
              <ChatMessage
                key={msg.id || i}
                role={msg.role}
                text={msg.text}
                image={msg.image}
                conversationId={currentConversationId}
                summary={msg.summary}
                actionSteps={msg.actionSteps}
                type={msg.type}
                disclaimer={msg.disclaimer}
                created_at={msg.created_at}
              />
            ))
          )}

          {/* Show server error banner with Retry that reloads the page */}
          {aiError && (
            <div className="max-w-4xl mx-auto my-4 px-4">
              <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
                <div>
                  <strong>Server:</strong> {aiError}
                </div>
                <div className="flex-shrink-0">
                  <button
                    onClick={() => window.location.reload()}
                    className="rounded-md bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                  >
                    Retry
                  </button>
                </div>
              </div>
            </div>
          )}

          {(aiLoading || messagesLoading) && (
            <div className="flex gap-3 mb-4">
              <div className="flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-lg bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
              <div className="bg-gray-100 text-gray-900 rounded-2xl rounded-tl-sm px-4 py-2.5 dark:bg-gray-700 dark:text-gray-100">
                <p className="text-sm">Thinking...</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      <ChatInput
        input={input}
        setInput={(val) => dispatch(setInput(val))}
        handleSubmit={sendMessage}
        aiLoading={aiLoading}
      />
    </div>
  );
};

export default ChatContent;
