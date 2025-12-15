import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { healthGuide } from '../../services/Users';
import { setCurrentConversation, fetchMessages, fetchConversations } from './ChatSlice';


//thunk for sending message to AI
export const sendMessageToAI = createAsyncThunk(
  'aiChat/sendMessageToAI',
  //refactor to use  healthGuide API
  async (payload, { rejectWithValue, getState, dispatch }) => {
    let useModel = 'gemini'; // primary model
    let res;
    try {
      //state of slice for conversation id
      const state = getState();
      const conversationId = state.chat?.currentConversationId || null; // Get current conversation id from chat slice

      // If payload contains a file, send as FormData
      if (payload && payload.file) {
        const formData = new FormData();
        if (payload.text) formData.append('question', payload.text);
        formData.append('image', payload.file);
        formData.append('model', useModel);
        if (conversationId) formData.append('conversationId', conversationId);

        res = await healthGuide(formData);
      } else {
        const userMessage = typeof payload === 'string' ? payload : (payload?.text || '');
        const body = { question: userMessage, model: useModel };
        if (conversationId) body.conversationId = conversationId;
        res = await healthGuide(body);
      }

      const responseData =  res; // Handle different response structures

      //from response get conversation id
      const returnedConvId = responseData.conversationId;

      //id is exists than fetch messages and set current conversation
      if (returnedConvId) {
        dispatch(setCurrentConversation(returnedConvId));
        dispatch({ type: 'aiChat/clearMessages' });
        dispatch(fetchMessages(returnedConvId));
        dispatch(fetchConversations());
      }

      return responseData;
    } catch (err) {
      console.warn("Main model failed → trying fallback"); //log for debug that main model failed

      try {
        //try fallback model
        useModel = "fallback-model";

        if (payload && payload.file) {
          const formData = new FormData();
          if (payload.text) formData.append('question', payload.text);
          formData.append('image', payload.file);
          formData.append('model', useModel);

          const state = getState();

          const conversationId = state.chat?.currentConversationId || null;

          if (conversationId) formData.append('conversationId', conversationId);
          res = await healthGuide(formData);

        } else {
          const userMessage = typeof payload === 'string' ? payload : (payload?.text || '');
          res = await healthGuide({ question: userMessage, fallback: true, model: useModel });
        }

        const responseData = res;

        const returnedConvId = responseData.conversationId 

        if (returnedConvId) {
          dispatch(setCurrentConversation(returnedConvId));
          dispatch({ type: 'aiChat/clearMessages' });
          dispatch(fetchMessages(returnedConvId));
          dispatch(fetchConversations());
        }

        return responseData;
      }

      catch (fallbackErr) {
        return rejectWithValue(
          "All AI models are overloaded right now. Please try again."
        );
      }
    }
  }
);

//initial state for AiChatSlice
const initialState = {
  input: '',
  messages: [],
  loading: false,
  error: null,

  //for animations
  // fullText: '',
  // displayText: '',
  // isTyping: false,
};

//create AiChatSlice with reducers and extraReducers
const AiChatSlice = createSlice({
  name: 'aiChat',
  initialState,
  reducers: {
    setInput(state, action) {
      state.input = action.payload;
    },
    addMessage(state, action) {
      state.messages.push(action.payload);
    },
    clearMessages(state) {
      state.messages = [];
      state.error = null;
    },
    
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessageToAI.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendMessageToAI.fulfilled, (state, action) => {
        state.loading = false;
        let aiResponse = action.payload?.pair?.ai_response;

        if (typeof aiResponse === "string") {
          try {
            aiResponse = JSON.parse(aiResponse);
          } catch (err) {
            state.error = "Failed to parse AI response";
            return;
          }
        }

        if (!aiResponse) {
          state.error = 'No response from AI';
          return;
        }

        const text = aiResponse.answer || aiResponse.reply || aiResponse.summary || 'No AI response';

        state.messages.push({
          role: 'assistant',
          text,
          aiResponse: aiResponse.ai_response,
          summary: aiResponse.summary,
          actionSteps: aiResponse.action_steps,
          type: aiResponse.type,
          disclaimer: aiResponse.disclaimer,
        });
      })
      .addCase(sendMessageToAI.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Error connecting to AI';
      });
  },
});

export const { setInput, addMessage, clearMessages } = AiChatSlice.actions;
export default AiChatSlice.reducer;
