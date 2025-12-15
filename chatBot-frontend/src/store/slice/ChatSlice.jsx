import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { conversations, conversationsMessages, deleteConversations } from "../../services/Users";
import { generateConversationPDF } from "../../utils/pdfGenerator";


//conversations title list functions i sidebar
export const fetchConversations = createAsyncThunk(
    "chat/fetchConversations",
    
    async (_, { rejectWithValue }) => {
        try {
            const res = await conversations(); //api call
            const conversationsData = res.conversations || res.data?.conversations || res; //different response structure
            //sort by date
            const sortedConversations = Array.isArray(conversationsData)
                ? [...conversationsData].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                : [];
            return sortedConversations; //return sorted data
        } catch (err) {
            return rejectWithValue(err?.response?.data?.message || "Failed to fetch conversations");
        }
    }
);

//whole conersation fetch as per conversation's id
export const fetchMessages = createAsyncThunk(
    "chat/fetchMessages",
    //fetch messages by conversation id
    async (conversationId, { rejectWithValue }) => {
        try {
            const res = await conversationsMessages(conversationId);//api call

            const parsedMessages = (res.messages   || []).map((msg) => {
                let aiResp = msg.ai_response;

                  if (typeof aiResp === "string") {
                    let cleanString = aiResp;

                    cleanString = cleanString
                        .replace(/\s*<\/div>\s*$/, "")
                        .replace(/^```json\s*/, "")
                        .replace(/^```\s*/, "")
                        .replace(/```$/, "")
                        .trim();

                    let parsedData = cleanString;
                    for (let i = 0; i < 2; i++) {
                        if (typeof parsedData === "string") {
                            try {
                                parsedData = JSON.parse(parsedData);
                            } catch (e) {
                                break;
                            }
                        }
                    }

                    aiResp = parsedData;
                }

                let text = "";
                let summary = null;
                let actionSteps = [];
                let type = null;
                let disclaimer = "";

                //extract value in string or object
                if (typeof aiResp === "object" && aiResp !== null) {
                    text = aiResp.answer || "";
                    summary = aiResp.summary || null;
                    actionSteps = aiResp.action_steps || [];
                    type = aiResp.type || null;
                    disclaimer = aiResp.disclaimer || "";
                } else if (typeof aiResp === "string") {
                    text = aiResp;
                }
                  
                // this is help to make text in normal form
                const normalizeAndFormat = (content) => {
                    if (typeof content !== "string" || content.length === 0) return content;

                    let formatted = content;
                    formatted = formatted.replace(/\u00A0/g, " ");
                    formatted = formatted.replace(/\\n/g, "\n");
                    formatted = formatted.replace(/:\s*(\*|\-)/g, ':\n$1');
                    formatted = formatted.replace(/\n{1,2}/g, "\n\n");
                    formatted = formatted.replace(/\n\n\n+/g, "\n\n");


                    formatted = formatted
                        .replace(/\u2013/g, "-")
                        .replace(/\u2014/g, "-")
                        .replace(/\u2018|\u2019/g, "'")
                        .replace(/\u201c|\u201d/g, '"')
                        .replace(/(\*|\-)(\s+)/g, '$1 ')
                        .replace(/\s*\n(\*|\-)\s*/g, '\n$1 ');

                    return formatted.trim();
                };

                text = normalizeAndFormat(text);
                if (summary) summary = normalizeAndFormat(summary);
                actionSteps = actionSteps.map(normalizeAndFormat);

                return {
                    id: msg.id,
                    role: "user",
                    text: msg.user_message,
                    summary,
                    actionSteps,
                    type,
                    disclaimer,
                    created_at: msg.created_at,
                    aiResponse: text,
                };
            });

            return { conversationId, messages: parsedMessages };
        } catch (err) {
            return rejectWithValue(err?.response?.data?.message || "Failed to fetch messages");
        }
    }
);


//delete the conersation on the side bar
export const deleteMessages = createAsyncThunk(
    "chat/deleteConversations",
    async ({ conversationId, conversationIds }, { rejectWithValue }) => {
        try {
            let deletedIds = [];
            let message = "";

            if (conversationId) {
                const res = await deleteConversations(conversationId); //single delete
                deletedIds = [conversationId];
                message = res.message || "Conversation deleted successfully";
            }

            if (conversationIds && conversationIds.length > 0) {
                const res = await deleteConversations(conversationIds); //multiple delete at a time
                deletedIds = conversationIds;
                message = res.message || "Conversations deleted successfully";
            }

            if (deletedIds.length === 0) {
                return rejectWithValue("No conversationId or conversationIds provided");
            }

            return { deletedIds, message };
        } catch (err) {
            return rejectWithValue(
                err?.response?.data?.error || "Failed to delete conversation(s)"
            );
        }
    }
);



//download the pdf function
export const downloadConversationPDF = createAsyncThunk(
    "chat/downloadConversations",
    async (conversationId, { rejectWithValue, getState }) => {
        try {
            // Get messages and conversations from state
            const state = getState();
            const messages = state.chat.messages;
            const conversations = state.chat.conversations;

            if (!messages || messages.length === 0) {
                return rejectWithValue("No messages found for this conversation");
            }

            // Find the conversation title
            const conversation = conversations.find(conv => conv.conversationid.toString() === conversationId.toString());
            const title = conversation?.title || "Chat Conversation";

            // Process messages similar to ChatContent.jsx
            const processedMessages = messages.flatMap((msg) => {
                let aiResp = msg.ai_response ?? msg.aiResponse ?? null;
                if (typeof aiResp === "string") {
                    try { aiResp = JSON.parse(aiResp); }
                    catch (e) { aiResp = { answer: aiResp }; }
                }

                const userMessage = {
                    id: `${msg.id}-user`,
                    role: "user",
                    text: msg.user_message ?? msg.text ?? "",
                    created_at: msg.created_at ?? msg.createdAt
                };

                const aiMessage = aiResp
                    ? {
                        id: `${msg.id}-ai`,
                        role: "assistant",
                        text: aiResp?.answer ?? aiResp?.text ?? "",
                        summary: aiResp?.summary ?? msg.summary,
                        actionSteps: aiResp?.action_steps ?? aiResp?.actionSteps ?? msg.actionSteps,
                        type: aiResp?.type ?? msg.type,
                        disclaimer: aiResp?.disclaimer ?? msg.disclaimer,
                        created_at: msg.created_at ?? msg.createdAt
                    }
                    : null;

                return aiMessage ? [userMessage, aiMessage] : [userMessage];
            });

            // Generate PDF using pdfMake with title
            const pdfDoc = generateConversationPDF(processedMessages, title);

            // Download the PDF
            pdfDoc.download(`${title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`);

            return conversationId;
        } catch (err) {
            return rejectWithValue(err?.message || "Failed to download conversation");
        }
    }
);


const initialState = {
    conversations: [],
    messages: [],
    currentConversationId: null,
    conversationsLoading: false,
    messagesLoading: false,
    downloading: false,
    error: null,
};

const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        setCurrentConversation(state, action) {
            state.currentConversationId = action.payload;
            state.messages = [];
            if (action.payload) localStorage.setItem("lastConversationId", action.payload);
            else localStorage.removeItem("lastConversationId");
        },
        clearMessages(state) {
            state.messages = [];
            state.error = null;
        },

        addMessageToConversation(state, action) {
            const { conversationId, role, text } = action.payload;
            if (state.currentConversationId === conversationId || conversationId === "temp") {
                const newMsg = {
                    id: `local-${Date.now()}`,
                    role,
                    text,
                    created_at: new Date().toISOString(),
                    ai_response: null, 
                };
                state.messages.push(newMsg);
            }
        },
        selectConversation: (state, action) => {
            state.currentConversationId = action.payload;
            state.messages = [];
            state.page = 1;
            state.hasMore = true;
            state.loading = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch conversations
            .addCase(fetchConversations.pending, (state) => {
                state.conversationsLoading = true;
                state.error = null;
            })
            .addCase(fetchConversations.fulfilled, (state, action) => {
                state.conversationsLoading = false;
                state.conversations = action.payload;
            })
            .addCase(fetchConversations.rejected, (state, action) => {
                state.conversationsLoading = false;
                state.error = action.payload;
            })

            // Fetch messages
            .addCase(fetchMessages.pending, (state) => {
                state.messagesLoading = true;
                state.error = null;
            })
            .addCase(fetchMessages.fulfilled, (state, action) => {
                state.messagesLoading = false;
                state.messages = action.payload.messages;
            })
            .addCase(fetchMessages.rejected, (state, action) => {
                state.messagesLoading = false;
                state.error = action.payload;
            })
            .addCase(deleteMessages.fulfilled, (state, action) => {
                const deletedIds = action.payload.deletedIds.map(id => String(id));

                // Instantly remove from sidebar
                state.conversations = state.conversations.filter(
                    (conv) => !deletedIds.includes(String(conv.conversationid))
                );

                // If the current conversation was deleted → reset
                if (
                    state.currentConversationId &&
                    deletedIds.includes(String(state.currentConversationId))
                ) {
                    state.currentConversationId = null;
                    state.messages = [];
                    localStorage.removeItem("lastConversationId");
                }
            })
            .addCase(deleteMessages.rejected, (state, action) => {
                state.error = action.payload;
            })


            //download state
            .addCase(downloadConversationPDF.pending, (state) => {
                state.downloading = true;
                state.error = null;
            })
            .addCase(downloadConversationPDF.fulfilled, (state) => {
                state.downloading = false;
            })
            .addCase(downloadConversationPDF.rejected, (state, action) => {
                state.downloading = false;
                state.error = action.payload;
            });
    }

});

export const { setCurrentConversation, clearMessages, addMessageToConversation, selectConversation } = chatSlice.actions;
export default chatSlice.reducer;

