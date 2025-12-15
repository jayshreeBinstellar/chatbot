
//api endpoints
const API_ENDPOINT = {

    SIGNIN: "auth/signin",
    SIGNUP: "auth/signup",
    SIGNOUT: "auth/signout",
    DELETE_ACCOUNT: "auth/deleteaccount",
    GET_PROFILE: "auth/getprofile",
    UPDATE_PROFILE: "auth/updateprofile",
    GUIDE_AI: "asst/guide",
    CONVERSATIONS: "asst/conversations",
    CONVERSATIONS_MESSAGES: (conversationId) => `asst/conversations/messages?conversationId=${conversationId}`,
    // DELETE_CONVERSATIONS: (conversationId) => `asst/conversations/delete?conversationId=${conversationId}`,
    DOWNLOAD_CONVERSATIONS: (conversationId) => `asst/conversations/download?conversationId=${conversationId}`,
    DELETE_CONVERSATIONS: `asst/conversations/delete`,

}
export default API_ENDPOINT