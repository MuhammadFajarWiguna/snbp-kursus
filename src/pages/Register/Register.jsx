import React, { useEffect, useState } from "react";
import "./Register.css";
import { useNavigate, Link } from "react-router-dom";
import axiosInstance from "../../utils/AxiosIntance";
import axios from "axios";
import Swal from "sweetalert2";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordKonfir, setPasswordKonfir] = useState("");
  const [alamat, setAlamat] = useState("");
  const [noHp, setNoHp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordKonfir, setShowPasswordKonfir] = useState(false);
  const navigate = useNavigate();

  // Indoregion states
  const [provinces, setProvinces] = useState([]);
  const [regencies, setRegencies] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [villages, setVillages] = useState([]);

  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedRegency, setSelectedRegency] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedVillage, setSelectedVillage] = useState("");

  const [provinceName, setProvinceName] = useState("");
  const [regencyName, setRegencyName] = useState("");
  const [districtName, setDistrictName] = useState("");
  const [villageName, setVillageName] = useState("");

  useEffect(() => {
    fetchProvinces();
  }, []);

  const fetchProvinces = async () => {
    try {
      const response = await axios.get("https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json");
      setProvinces(response.data);
    } catch (error) {
      console.error("Gagal mengambil data provinsi", error);
    }
  };

  const fetchRegencies = async (provinceId) => {
    try {
      const response = await axios.get(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${provinceId}.json`);
      setRegencies(response.data);
    } catch (error) {
      console.error("Gagal mengambil data kabupaten", error);
    }
  };

  const fetchDistricts = async (regencyId) => {
    try {
      const response = await axios.get(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${regencyId}.json`);
      setDistricts(response.data);
    } catch (error) {
      console.error("Gagal mengambil data kecamatan", error);
    }
  };

  const fetchVillages = async (districtId) => {
    try {
      const response = await axios.get(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${districtId}.json`);
      setVillages(response.data);
    } catch (error) {
      console.error("Gagal mengambil data desa", error);
    }
  };

  const handleProvinceChange = (e) => {
    const id = e.target.value;
    const name = provinces.find((p) => p.id === id)?.name || "";
    setSelectedProvince(id);
    setProvinceName(name);
    setRegencies([]);
    setDistricts([]);
    setVillages([]);
    setSelectedRegency("");
    setSelectedDistrict("");
    setSelectedVillage("");
    if (id) fetchRegencies(id);
  };

  const handleRegencyChange = (e) => {
    const id = e.target.value;
    const name = regencies.find((r) => r.id === id)?.name || "";
    setSelectedRegency(id);
    setRegencyName(name);
    setDistricts([]);
    setVillages([]);
    setSelectedDistrict("");
    setSelectedVillage("");
    if (id) fetchDistricts(id);
  };

  const handleDistrictChange = (e) => {
    const id = e.target.value;
    const name = districts.find((d) => d.id === id)?.name || "";
    setSelectedDistrict(id);
    setDistrictName(name);
    setVillages([]);
    setSelectedVillage("");
    if (id) fetchVillages(id);
  };

  const handleVillageChange = (e) => {
    const id = e.target.value;
    const name = villages.find((v) => v.id === id)?.name || "";
    setSelectedVillage(id);
    setVillageName(name);
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== passwordKonfir) {
      return Swal.fire({
        icon: "warning",
        title: "Password Tidak Cocok",
        text: "Pastikan password dan konfirmasi password sama!",
      });
    }

    const fullAlamat = `${alamat}, ${villageName}, ${districtName}, ${regencyName}, ${provinceName}`;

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
      const response = await axiosInstance.post(`/api/users/register`, {
        nama_user: name,
        email: email,
        alamat: fullAlamat,
        no_hp: noHp,
        password: password,
        konfirmasi_password: passwordKonfir,
      });

      if (response.status === 201) {
        Swal.fire({
          icon: "success",
          title: "Register Berhasil",
          text: "Akun berhasil dibuat! Silakan login untuk masuk.",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          navigate("/login");
        });
      }
    } catch (error) {
      console.error("Register gagal", error.response?.data);
      const errorMsg = error.response?.data?.message || "Terjadi kesalahan pada server.";
      Swal.fire({
        icon: "error",
        title: "Register Gagal",
        text: errorMsg,
        confirmButtonColor: "#3085d6",
      });
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-logo">
          <h2>Kursus HiFive</h2>
          <p>Tentukan Skill kamu</p>
        </div>

        <form className="register-form" onSubmit={handleRegister}>
          <h3>Register</h3>

          <div className="register-field">
            <label>Username</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Masukkan Username" />
          </div>

          <div className="register-field">
            <label>Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Masukkan Email" />
          </div>

          <div className="register-field">
            <label>No Handphone</label>
            <input type="number" required value={noHp} onChange={(e) => setNoHp(e.target.value)} placeholder="Masukkan nomor handphone" />
          </div>

          <div className="register-field">
            <label>Provinsi</label>
            <select required value={selectedProvince} onChange={handleProvinceChange}>
              <option value="">Pilih Provinsi</option>
              {provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="register-field">
            <label>Kabupaten/Kota</label>
            <select required value={selectedRegency} onChange={handleRegencyChange} disabled={!selectedProvince}>
              <option value="">Pilih Kabupaten/Kota</option>
              {regencies.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="register-field">
            <label>Kecamatan</label>
            <select required value={selectedDistrict} onChange={handleDistrictChange} disabled={!selectedRegency}>
              <option value="">Pilih Kecamatan</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="register-field">
            <label>Desa/Kelurahan</label>
            <select required value={selectedVillage} onChange={handleVillageChange} disabled={!selectedDistrict}>
              <option value="">Pilih Desa/Kelurahan</option>
              {villages.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="register-field">
            <label>Detail Alamat (Jalan, No Rumah, dll)</label>
            <input type="text" required value={alamat} onChange={(e) => setAlamat(e.target.value)} placeholder="Masukkan Detail Alamat" />
          </div>

          <div className="register-field">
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
          <div className="register-field">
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

          <button type="submit" className="btn-register">
            Daftar
          </button>

          <p className="mt-4 text-center">
            Sudah punya akun?{" "}
            <Link to="/login" className="text-blue-500 hover:underline">
              Login di sini
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;

