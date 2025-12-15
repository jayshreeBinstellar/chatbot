import { configureStore } from '@reduxjs/toolkit'
import chatReducer from './slice/ChatSlice'
import aiChatReducer from './slice/AiChatSlice'

export const store = configureStore({
  reducer: {
    chat: chatReducer,
    aiChat: aiChatReducer
  },
})

export default store
