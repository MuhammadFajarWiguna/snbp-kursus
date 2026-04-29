import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/AxiosIntance";
import CourseImg from "../../assets/kursus.png";
import MyNavbar from "../../components/MyNavbar/MyNavbar";
import Swal from "sweetalert2";
import "./Landing.css";
import { useDashboard } from "../../context/DashboardContext";
import { FaArrowUp } from "react-icons/fa";

const Landing = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const { search } = useDashboard();

  const getCourses = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/api/kursus");
      if (response.data && response.data.data) {
        setCourses(response.data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data kursus:", error?.response || error.message);
    } finally {
      setLoading(false);
    }
  };

  const getMentors = async () => {
    try {
      const response = await axiosInstance.get("/api/users/role/mentor");
      if (response.data && response.data.data) {
        setMentors(response.data.data);
      }
    } catch (error) {
      console.error("Gagal mengambil data mentor:", error);
    }
  };

  const handleBuy = async (id) => {
    const token = localStorage.getItem("token");
    if (!token) {
      Swal.fire({
        icon: "warning",
        title: "Perlu Login",
        text: "Silakan login terlebih dahulu untuk membeli kursus ini",
        showCancelButton: true,
        confirmButtonText: "Login Sekarang",
      }).then((result) => {
        if (result.isConfirmed) navigate("/login");
      });
      return;
    }

    try {
      Swal.fire({
        title: "Menyiapkan Pembayaran...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await axiosInstance.post("/api/pendaftaran/tambah", {
        kursus_id: id,
      });

      const snapToken = response.data.snap_token;
      Swal.close();

      // 3. Panggil Popup Midtrans
      window.snap.pay(snapToken, {
        onSuccess: function (result) {
          Swal.fire("Berhasil!", "Pembayaran sukses, silakan cek dashboard.", "success").then(() => navigate("/dashboard"));
        },
        onPending: function (result) {
          Swal.fire("Pending", "Segera selesaikan pembayaran Anda.", "info");
        },
        onError: function (result) {
          Swal.fire("Gagal", "Pembayaran gagal diproses.", "error");
        },
        onClose: function () {
          Swal.fire("Info", "Anda menutup jendela pembayaran.", "warning");
        },
      });
    } catch (error) {
      Swal.close();
      console.error("Error pendaftaran:", error);
      Swal.fire("Error", error.response?.data?.message || "Gagal memproses pendaftaran", "error");
    }
  };
  const filteredKursus = courses.filter((item) => {
    return item.nama_kursus.toLowerCase().includes(search.toLowerCase());
  });

  useEffect(() => {
    getCourses();
    getMentors();

    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="landing" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <MyNavbar />

      <div className="container" style={{ padding: "40px 20px" }}>
        <section className="hero" data-aos="fade-up" style={{ display: "flex", alignItems: "center", marginBottom: "80px", gap: "40px" }}>
          <div className="hero-left" style={{ flex: 1 }}>
            <span style={{ color: "#007bff", fontWeight: "bold", textTransform: "uppercase", fontSize: "0.9rem" }}>Upgrade Your Skills</span>
            <h1 style={{ fontSize: "3rem", marginBottom: "20px", lineHeight: "1.2", color: "#222" }}>
              Temukan Kursus Terbaik <br />
              <span style={{ color: "#007bff" }}>Asah Skill Kamu!</span>
            </h1>
            <p style={{ color: "#666", marginBottom: "30px", fontSize: "1.1rem" }}>Bergabunglah dengan ribuan siswa lainnya di Kursus HiFive. Belajar langsung dari praktisi industri.</p>
            <button
              onClick={() => {
                document.getElementById("daftar-kursus").scrollIntoView({ behavior: "smooth" });
              }}
              style={{
                padding: "15px 30px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "8px",
                margin: "10px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "1rem",
                boxShadow: "0 4px 15px rgba(0,123,255,0.3)",
              }}
            >
              Lihat Semua Kursus
            </button>

            <button
              onClick={() => {
                navigate("/dashboard");
              }}
              style={{
                padding: "15px 30px",
                backgroundColor: "#007bff",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "1rem",
                boxShadow: "0 4px 15px rgba(0,123,255,0.3)",
              }}
            >
              Dashboard saya
            </button>
          </div>
          <div className="hero-right" style={{ flex: 1, textAlign: "right" }}>
            <img src={CourseImg} alt="Hero" style={{ maxWidth: "100%", height: "auto", filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.1))" }} />
          </div>
        </section>

        {/* USP Section */}
        <section id="about-section" className="usp-section">
          <h2>Kenapa Pilih Kursus HiFive?</h2>

          <div className="usp-grid">
            <div className="usp-card" data-aos="fade-up">
              <h3>Mentor Profesional</h3>
              <p>Belajar langsung dari praktisi industri berpengalaman.</p>
            </div>

            <div className="usp-card" data-aos="fade-up">
              <h3>Belajar Fleksibel</h3>
              <p>Akses materi kapan saja dan di mana saja.</p>
            </div>

            <div className="usp-card" data-aos="fade-up">
              <h3>Sertifikat Resmi</h3>
              <p>Dapatkan sertifikat untuk CV dan portofolio.</p>
            </div>

            <div className="usp-card" data-aos="fade-up">
              <h3>Harga Terjangkau</h3>
              <p>Kursus berkualitas dengan harga ramah pelajar.</p>
            </div>
          </div>
        </section>

        {/* Benefit Section */}
        <section className="benefit-section" data-aos="fade-up">
          <div className="benefit-left">
            <h2 className="judulKarier">Tingkatkan Kariermu Sekarang</h2>
            <p>Dengan belajar di HiFive, kamu bisa meningkatkan skill, mempercepat karier, dan siap bersaing di dunia kerja modern.</p>

            <ul>
              <li>✅ Bangun Portofolio Nyata</li>
              <li>✅ Upgrade Skill Cepat</li>
              <li>✅ Siap Kerja</li>
              <li>✅ Belajar dari Nol</li>
            </ul>
          </div>
        </section>

        {/* Social Proof */}
        <section className="social-proof">
          <h2>Dipercaya Ribuan Siswa</h2>

          <div className="stats">
            <div data-aos="fade-up">
              <h3>10K+</h3>
              <p>Siswa Aktif</p>
            </div>

            <div data-aos="fade-up">
              <h3>250+</h3>
              <p>Kursus Online</p>
            </div>

            <div data-aos="fade-up">
              <h3>4.9⭐</h3>
              <p>Rating Kepuasan</p>
            </div>

            <div data-aos="fade-up">
              <h3>98%</h3>
              <p>Lulus & Puas</p>
            </div>
          </div>
        </section>

        {/* Testimoni */}
        <section className="testimonial">
          <h2>Apa Kata Mereka?</h2>

          <div className="testi-grid">
            <div className="testi-card" data-aos="fade-up">
              <p>"Materinya sangat mudah dipahami. Sekarang saya sudah kerja!"</p>
              <h4>- Andi</h4>
            </div>

            <div className="testi-card" data-aos="fade-up">
              <p>"Mentornya keren dan responsif. Recommended banget."</p>
              <h4>- Siti</h4>
            </div>

            <div className="testi-card" data-aos="fade-up">
              <p>"Harga murah tapi kualitas premium."</p>
              <h4>- Budi</h4>
            </div>
          </div>
        </section>

        {/* CTA Final */}
        <section className="cta-section" data-aos="fade-up">
          <h2 id="mulai">Mulai Belajar Hari Ini 🚀</h2>
          <p>Gabung ribuan siswa lainnya dan upgrade skill sekarang.</p>

          <button onClick={() => navigate("/register")}>Daftar Sekarang</button>
        </section>

        <section id="mentor-section" className="mentors">
          <h2>Mentor Profesional Kami</h2>
          <p className="section-subtitle">Belajar langsung dari para praktisi yang berpengalaman di bidangnya.</p>

          <div className="mentor-grid">
            {mentors.length > 0 ? (
              mentors.map((m) => (
                <div key={m.id} className="mentor-card" data-aos="fade-up">
                  <div className="mentor-avatar">
                    <img
                      src={m.profile ? `https://fajar.petik.or.id/uploads/${m.profile}` : "https://via.placeholder.com/150?text=Mentor"}
                      alt={m.nama_user}
                      onError={(e) => { e.target.src = "https://via.placeholder.com/150?text=Mentor"; }}
                    />
                  </div>
                  <div className="mentor-info">
                    <h3>{m.nama_user}</h3>
                    <span>Expert Mentor</span>
                    <p>Berpengalaman lebih dari 5 tahun di bidangnya.</p>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", gridColumn: "1 / -1" }}>
                <p>Memuat data mentor terbaik...</p>
              </div>
            )}
          </div>
        </section>

        <section id="daftar-kursus" className="kursus">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px" }}>
            <div>
              <h2 style={{ borderLeft: "5px solid #007bff", paddingLeft: "15px", marginBottom: "5px" }}>Daftar Kursus</h2>
              <p style={{ color: "#777", marginLeft: "20px" }}>Pilih program yang sesuai dengan minat kariermu</p>
            </div>
          </div>

          <div
            className="kursus-container"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: "30px",
            }}
          >
            {loading ? (
              <div style={{ textAlign: "center", gridColumn: "1 / -1", padding: "50px" }}>
                <p>Sedang memuat data kursus terbaik...</p>
              </div>
            ) : filteredKursus.length > 0 ? (
              filteredKursus.map((item) => (
                <div
                  key={item.id}
                  className="card-kursus" data-aos="fade-up"
                  style={{
                    border: "none",
                    padding: "0",
                    borderRadius: "15px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
                    backgroundColor: "#fff",
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    transition: "transform 0.3s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-10px)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
                >
                  <div style={{ padding: "25px", flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
                      <span style={{ backgroundColor: "#e7f3ff", color: "#007bff", padding: "5px 12px", borderRadius: "20px", fontSize: "0.75rem", fontWeight: "bold" }}>Best Seller</span>
                      <span style={{ color: "#f1c40f", fontSize: "0.9rem" }}>⭐ 4.9</span>
                    </div>

                    <h3 style={{ fontSize: "1.25rem", marginBottom: "12px", color: "#333", fontWeight: "bold" }}>{item.nama_kursus}</h3>
                    <p style={{ fontSize: "0.9rem", color: "#666", marginBottom: "20px", lineHeight: "1.5", height: "50px", overflow: "hidden" }}>{item.deskripsi}</p>

                    <div style={{ borderTop: "1px solid #eee", paddingTop: "15px", marginTop: "auto" }}>
                      <span style={{ fontWeight: "800", color: "#2d3436", fontSize: "1.2rem" }}>Rp {item.harga?.toLocaleString("id-ID")}</span>
                    </div>
                  </div>

                  <div className="btn-group" style={{ display: "flex", padding: "0 25px 25px 25px", gap: "10px" }}>
                    <button onClick={() => navigate(`/kursus/${item.id}`)} style={{ flex: 1, padding: "10px", backgroundColor: "#f1f2f6", color: "#2f3542", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
                      Detail
                    </button>
                    <button
                      onClick={() => handleBuy(item.id)}
                      style={{ flex: 1, padding: "10px", backgroundColor: "#27ae60", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", boxShadow: "0 4px 10px rgba(39,174,96,0.2)" }}
                    >
                      Beli Sekarang
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ textAlign: "center", gridColumn: "1 / -1", padding: "50px" }}>
                <h3>Maaf, kursus "{search}" tidak ditemukan.</h3>
                <p>Coba gunakan kata kunci lain.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <footer className="main-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-col brand-col">
              <h2 className="footer-logo">Hifive<span> Kursus</span></h2>
              <p>Platform edukasi digital terbaik untuk mengasah keterampilan praktis Anda. Belajar langsung dari ahlinya dan raih karier impianmu.</p>
              <div className="social-links">
                <a href="#" className="social-icon">Fb</a>
                <a href="#" className="social-icon">Tw</a>
                <a href="#" className="social-icon">Ig</a>
                <a href="#" className="social-icon">In</a>
              </div>
            </div>

            <div className="footer-col">
              <h3>Tautan Cepat</h3>
              <ul>
                <li><a href="/">Beranda</a></li>
                <li><a href="#daftar-kursus">Daftar Kursus</a></li>
                <li><a href="/about">Tentang Kami</a></li>
                <li><a href="#mentor-section">Mentor Kami</a></li>
              </ul>
            </div>

            <div className="footer-col">
              <h3>Hubungi Kami</h3>
              <ul>
                <li>📍 Jl. Margonda Raya No. 123, Depok, Jawa Barat</li>
                <li>📞 +62 21 1234 5678</li>
                <li>✉️ info@hifive.id</li>
                <li>⏰ Sen - Jum: 09:00 - 17:00</li>
              </ul>
            </div>

            <div className="footer-col maps-col">
              <h3>Lokasi Kami</h3>
              <div className="maps-container">
                <iframe
                  title="Google Maps Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15860.054366657!2d106.82715!3d-6.39!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69ec0900000001%3a0x2e69ec0900000001!2sDepok!5e0!3m2!1sid!2sid!4v1620000000000!5m2!1sid!2sid"
                  width="100%"
                  height="150"
                  style={{ border: 0, borderRadius: "12px" }}
                  allowFullScreen=""
                  loading="lazy"
                ></iframe>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; 2026 Kursus HiFive. All Rights Reserved. Crafted with ❤️ for your future.</p>
          </div>
        </div>
      </footer>

      {showScrollTop && (
        <button className="scroll-to-top" onClick={scrollToTop} data-aos="fade-left">
          <FaArrowUp />
        </button>
      )}
    </div>
  );
};

export default Landing;
