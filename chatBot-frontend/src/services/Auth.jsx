import APIManager from "../api/ApiManager";
import API_ENDPOINT from "../api/APIEndPoint";

export const signIn = async (payload) => {
   return await APIManager.postRequest({
    path: API_ENDPOINT.SIGNIN,
    data: payload,
    token: false
   })
}

export const signUp = async (payload) => {
    return await APIManager.postRequest({
        path: API_ENDPOINT.SIGNUP,
        data: payload,
        token: false
    })
}

export const signOut = async () => {
    return await APIManager.postRequest({
        path: API_ENDPOINT.SIGNOUT,
        token: true
    })
}

export const deleteAccount = async (password) => {
  return await APIManager.deleteRequest({
    path: API_ENDPOINT.DELETE_ACCOUNT,
    data: {password},
    token: true
  })
}

export const getProfile =  async () => {
  return await APIManager.getRequest({
    path: API_ENDPOINT.GET_PROFILE,
    token: true
  })
}

export const updateProfile = async (payload) => {
    return await APIManager.putRequest({
        path: API_ENDPOINT.UPDATE_PROFILE,
        data: payload,
        token: true
    })
}