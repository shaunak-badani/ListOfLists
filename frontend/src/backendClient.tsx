import axios from "axios";
import { log } from "./lib/logger"
import { globalStore } from "./store/store";

const apiURL = import.meta.env.VITE_API_ENDPOINT;
log("apiURL : ", apiURL);

const backendClient = axios.create({
    baseURL: apiURL
});

const GENERIC_MESSAGE = "Something went wrong. Please try again later.";

backendClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const message =
            error.response?.data?.detail || GENERIC_MESSAGE;
        const status = error.response?.status;

        log("API error:", { status, message });

        globalStore.getState().setError(message);
        return Promise.reject({ data: null, error: { message } });
    }
  );

export default backendClient;