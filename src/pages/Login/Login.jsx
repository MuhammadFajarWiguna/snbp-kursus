import { useState } from "react";
import "./Login.css";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../../utils/AxiosIntance";
import { jwtDecode } from "jwt-decode";
import Swal from "sweetalert2";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordKonfir, setPasswordKonfir] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordKonfir, setShowPasswordKonfir] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    Swal.fire({
      title: "Sedang Memproses",
      text: "Harap tunggu sebentar...",
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const response = await axiosInstance.post(`${import.meta.env.VITE_API_URL}/api/users/login`, {
        email,
        password,
      });

      const token = response.data.data.token;

      if (token) {
        localStorage.setItem("token", token);

        const decoded = jwtDecode(token);
        console.log("Hasil bongkar token:", decoded);

        localStorage.setItem("user", JSON.stringify(decoded));

        Swal.fire({
          icon: "success",
          title: "Login Berhasil",
          text: `Selamat datang, ${decoded.nama_user || "User"}!`,
          timer: 1500,
          showConfirmButton: false,
        }).then(() => {
          navigate("/dashboard");
        });
      }
    } catch (error) {
      console.error("Login gagal", error.response?.data);

      Swal.fire({
        icon: "error",
        title: "Login Gagal",
        text: error.response?.data?.message || "Email atau password salah. Silakan coba lagi.",
        confirmButtonColor: "#3085d6",
      });
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <h2>Kursus HiFive</h2>
          <p>Tentukan Skill kamu</p>
        </div>

        <form className="login-form" onSubmit={handleLogin}>
          <h3>Login</h3>

          <div className="login-field">
            <label>Username (Email)</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Masukkan Username" />
          </div>

          <div className="login-field">
            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan Password"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                tabIndex={-1}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showPassword ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
              </button>
            </div>
          </div>

          <div className="login-field">
            <label>Konfirmasi password</label>
            <div className="password-wrapper">
              <input
                type={showPasswordKonfir ? "text" : "password"}
                required
                value={passwordKonfir}
                onChange={(e) => setPasswordKonfir(e.target.value)}
                placeholder="Konfirmasi Password"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPasswordKonfir((prev) => !prev)}
                tabIndex={-1}
                aria-label={showPasswordKonfir ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"}
              >
                {showPasswordKonfir ? <AiOutlineEyeInvisible /> : <AiOutlineEye />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-login">
            Masuk
          </button>



          <p className="mt-4 text-center">
            Belum punya akun?{" "}
            <Link to="/register" className="text-blue-500 hover:underline">
              Daftar Sekarang
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
