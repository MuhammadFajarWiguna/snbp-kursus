import axios from "axios";

const axiosInstance = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// Setiap request otomatis tambah token
axiosInstance.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response Interceptor untuk menangani error global
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        // Jika server merespon dengan 401 (Unauthorized)
        if (error.response && error.response.status === 401) {
            console.warn("Sesi telah berakhir (401). Mengalihkan ke halaman login...");
            
            // Hapus data sesi yang sudah tidak valid
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            
            // Redirect ke login hanya jika belum di halaman login
            if (!window.location.pathname.includes("/login")) {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;
