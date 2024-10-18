const Axios = require("axios");
// import { createQueryClient } from "./react-query";
// import { getInstance } from "recaptcha-v3";
// import { RECAPTCHA_KEY } from "@/config/constants";

const axios = Axios.create({
  baseURL: "https://core-api.ponder.one/",
  headers: {
    "ngrok-skip-browser-warning": "69420",
  },
});

module.exports = { axios };

// setting up the recaptcha token for every request
const reCaptchaRequestInterceptor = async (config) => {
  // const instance = getInstance && (await getInstance());
  // const token = (instance && (await instance?.execute(RECAPTCHA_KEY))) || "";
  const newConfig = { ...config };
  if (!newConfig.headers) {
    newConfig.headers = {};
  }
  // if (token) {
  //   newConfig.headers["recaptcha"] = `${token}`;
  // }
  return newConfig;
};

axios.interceptors.request.use(reCaptchaRequestInterceptor);

axios.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    const status = error.response?.status || 200;

    if (status === 401) {
      createQueryClient().clear();
      window.location.reload();
    }
    return Promise.reject(error);
  }
);
