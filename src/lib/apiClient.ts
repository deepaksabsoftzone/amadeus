import axios from "axios";

const apiClient = axios.create({
    baseURL: `${process.env.NEXT_PUBLIC_API_BASE_URL}/api`,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 10000,
});

// Add an interceptor to handle 'AbortError' gracefully
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.code === "ERR_CANCELED" || error.name === "CanceledError" || error.name === "AbortError" || error.message === "canceled") {
            // These are expected when a request is aborted (e.g., component unmount)
            // We treat this as a silent warning rather than a crashing error.
            console.warn("Request aborted cleanly:", error.message);
            return new Promise(() => { }); // Return a pending promise to prevent further error propagation
        }
        return Promise.reject(error);
    }
);

export default apiClient;
