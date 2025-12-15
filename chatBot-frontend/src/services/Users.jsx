import APIManager from "../api/ApiManager";
import API_ENDPOINT from "../api/APIEndPoint";

export const healthGuide = async (payload) => {
  return await APIManager.postRequest({
    path: API_ENDPOINT.GUIDE_AI,
    data: payload,
    token: true
  })
}

export const conversations = async () => {
  return await APIManager.getRequest({
    path: API_ENDPOINT.CONVERSATIONS,
    token: true
  })
}

export const conversationsMessages = async (conversationId) => {
  return await APIManager.getRequest({
    path: API_ENDPOINT.CONVERSATIONS_MESSAGES(conversationId),
    token: true
  })
}

// export const deleteConversations = async (conversationId) => {
//     return await APIManager.deleteRequest({
//         path: API_ENDPOINT.DELETE_CONVERSATIONS(conversationId),
//         token: true
//     })
// }

export const deleteConversations = async (conversationIdOrIds) => {
  if (typeof conversationIdOrIds === "string" || typeof conversationIdOrIds === "number") {
    // Single delete — send as array in body
    return await APIManager.deleteRequest({
      path: API_ENDPOINT.DELETE_CONVERSATIONS,
      token: true,
      data: { conversationIds: [conversationIdOrIds] },
    });
  }

  if (Array.isArray(conversationIdOrIds) && conversationIdOrIds.length > 0) {
    // Multiple delete — send body
    return await APIManager.deleteRequest({
      path: API_ENDPOINT.DELETE_CONVERSATIONS,
      token: true,
      data: { conversationIds: conversationIdOrIds },
    });
  }

  throw new Error("Invalid argument: must be conversationId or array of IDs");
};


// export const downloadConversations = async (conversationId) => {
//   return await APIManager.getRequest({
//     path: API_ENDPOINT.DOWNLOAD_CONVERSATIONS(conversationId),
//     token: true,
//     responseType: 'blob'
//   })
// }
