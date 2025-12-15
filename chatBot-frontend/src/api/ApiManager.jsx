import axios from "axios";
import BASE_URL from "./ApiConstant";

const api = axios.create({
  baseURL: BASE_URL,
});

//request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    config.headers["Accept"] = "application/json";
    if (!(config.data instanceof FormData)) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

//response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      console.warn("Unauthorized - logging out");
      localStorage.clear();
      window.location.href = "/signin";
    }
    return Promise.reject(error);
  }
);

//helper to build headers
const getToken = () => localStorage.getItem("token");

//helper to build headers
const buildHeaders = (token = getToken(), isFormData = false) => {
  const headers = {
    Accept: "application/json",
  };

  if (!isFormData) headers["Content-Type"] = "application/json";
  if (token) headers["Authorization"] = `Bearer ${token}`;

  return headers;
};

//API Manager class
class APIManager {
  //GET request
  static async getRequest({ path, token = null, responseType = null }) {
    try {
      const config = {
        headers: buildHeaders(token),
        withCredentials: true,
      };
      if (responseType) {
        config.responseType = responseType;
      }
      const response = await api.get(path, config);
      return responseType ? response : response.data;
    } catch (error) {
      const res = error.response;
      throw {
        status: res?.status || 500,
        message:
          res?.data?.message ||
          res?.data?.error ||
          res?.statusText ||
          "Something went wrong",
        data: res?.data || {},
      };
    }
  }
  //POST request
  static async postRequest({ path, data, token = null }) {
    try {
      const isFormData = data instanceof FormData;
      const response = await api.post(path, data, {
        headers: buildHeaders(token, isFormData),
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      const res = error.response;
      throw {
        status: res?.status || 500,
        message:
          res?.data?.message ||
          res?.data?.error ||
          res?.statusText ||
          "Something went wrong",
        data: res?.data || {},
      };
    }
  }
  //PUT request
  static async putRequest({ path, data, token = null, isMultipart = false }) {
    try {
      const isFormData = isMultipart || data instanceof FormData;
      const response = await api.put(path, data, {
        headers: buildHeaders(token, isFormData),
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      const res = error.response;
      throw {
        status: res?.status || 500,
        message:
          res?.data?.message ||
          res?.data?.error ||
          res?.statusText ||
          "Something went wrong",
        data: res?.data || {},
      };
    }
  }
  //DELETE request
  static async deleteRequest({ path, data = {}, token = null }) {
    try {
      const isFormData = data instanceof FormData;
      const response = await api.delete(path, {
        headers: buildHeaders(token, isFormData),
        data,
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      const res = error.response;
      throw {
        status: res?.status || 500,
        message:
          res?.data?.message ||
          res?.data?.error ||
          res?.statusText ||
          "Something went wrong",
        data: res?.data || {},
      };
    }
  }
}

export default APIManager;
