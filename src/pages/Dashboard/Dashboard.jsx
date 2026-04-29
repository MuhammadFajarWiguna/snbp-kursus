import React, { useState, useEffect } from "react";
import axiosInstance from "../../utils/AxiosIntance";
import { FaUsers, FaChalkboardTeacher, FaBookOpen, FaFileAlt, FaCalendarAlt } from "react-icons/fa";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { jwtDecode } from "jwt-decode";
import "./Dashboard.css";

const Dashboard = () => {
  const [role, setRole] = useState("");
  const [userId, setUserId] = useState(null);
  const [stats, setStats] = useState({
    totalMentor: 0,
    totalSiswa: 0,
    totalKursus: 0,
    totalPendaftaran: 0,
  });
  const [pendaftaran, setPendaftaran] = useState([]);
  const [kursusList, setKursusList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    let currentRole = "";
    let currentUserId = null;

    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        currentRole = decoded.role;
        currentUserId = decoded.id || decoded.sub;
        setRole(currentRole);
        setUserId(currentUserId);
      } catch (e) {
        console.error("Token decode error", e);
      }
    }
    fetchDashboardData(currentRole, currentUserId);
  }, []);

  const fetchDashboardData = async (currentRole, currentUserId) => {
    try {
      setLoading(true);
      const [resUsers, resKursus] = await Promise.all([
        axiosInstance.get("/api/users"),
        axiosInstance.get("/api/kursus")
      ]);

      const allUsers = resUsers.data.data || [];
      const allKursus = resKursus.data.data || [];

      console.log("Fetching dashboard data for:", { currentRole, currentUserId });

      // Try fetching pendaftaran data from multiple possible endpoints
      let pendaftaranData = [];
      const possibleEndpoints = [
        "/api/pendaftaran/data-pendaftar",
        "/api/pendaftaran/tampil",
        "/api/pendaftaran/riwayat",
        "/api/pendaftaran/me",
        "/api/pendaftaran/mine",
        "/api/pendaftaran/pendaftaran-user",
        "/api/pendaftaran/data-user",
        "/api/pendaftaran/status",
        "/api/pendaftaran",
      ];

      for (const endpoint of possibleEndpoints) {
        try {
          const res = await axiosInstance.get(endpoint);
          if (res.data && res.data.data) {
            const rawData = res.data.data;
            const tempPendaftaran = Array.isArray(rawData) ? rawData : [rawData];

            if (tempPendaftaran.length > 0 || endpoint === "/api/pendaftaran/data-pendaftar") {
              pendaftaranData = tempPendaftaran;
              console.log(`Successfully fetched pendaftaran from ${endpoint}`, pendaftaranData.length, "records");
              break;
            }
          }
        } catch (e) {
          if (e.response?.status !== 404) {
            console.warn(`Endpoint ${endpoint} returned ${e.response?.status}:`, e.response?.data);
          }
        }
      }

      // Robust mapping
      const mappedPendaftaran = pendaftaranData.map(p => ({
        ...p,
        nama_user: p.nama_user || p.user?.nama_user || p.pelanggan?.nama || "Siswa",
        nama_kursus: p.nama_kursus || p.kursus?.nama_kursus || p.produk?.nama_barang || "Kursus",
        status: p.status || p.status_pembayaran || "selesai",
        tanggal_daftar: p.tanggal_daftar || p.tanggal || p.created_at || p.tgl_daftar
      }));

      setStats({
        totalMentor: allUsers.filter((u) => u.role === "mentor").length,
        totalSiswa: allUsers.filter((u) => u.role === "siswa").length,
        totalKursus: allKursus.length,
        totalPendaftaran: mappedPendaftaran.length,
      });

      setPendaftaran(mappedPendaftaran);
      setKursusList(allKursus);
    } catch (error) {
      console.error("Gagal mengambil data dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPendaftaran = pendaftaran.filter((item) => {
    if (!startDate || !endDate) return true;
    const itemDate = new Date(item.tanggal_daftar || item.created_at || item.tanggal);
    return itemDate >= new Date(startDate) && itemDate <= new Date(endDate);
  });

  const filteredKursus = kursusList.filter((item) => {
    if (!startDate || !endDate) return true;
    const itemDate = new Date(item.created_at || item.createdAt || item.tanggal);
    return itemDate >= new Date(startDate) && itemDate <= new Date(endDate);
  });

  const displayStats = {
    totalMentor: stats.totalMentor,
    totalSiswa: stats.totalSiswa,
    totalKursus: filteredKursus.length,
    totalPendaftaran: filteredPendaftaran.length,
  };

  const chartData = [
    { name: "Mentor", value: displayStats.totalMentor },
    { name: "Siswa", value: displayStats.totalSiswa },
    { name: "Kursus", value: displayStats.totalKursus },
    { name: "Pendaftaran", value: displayStats.totalPendaftaran },
  ];

  const COLORS = ["#3498db", "#2ecc71", "#9b59b6", "#f39c12"];

  const renderAdminDashboard = () => (
    <>
      <div className="dashboard-cards" data-aos="fade-up">
        <div className="dashboard-card blue">
          <div className="dashboard-card-icon"><FaChalkboardTeacher /></div>
          <div className="dashboard-card-info">
            <p>Total Mentor</p>
            <h4>{loading ? "..." : displayStats.totalMentor} Orang</h4>
          </div>
        </div>

        <div className="dashboard-card green">
          <div className="dashboard-card-icon"><FaUsers /></div>
          <div className="dashboard-card-info">
            <p>Total Siswa</p>
            <h4>{loading ? "..." : displayStats.totalSiswa} Siswa</h4>
          </div>
        </div>

        <div className="dashboard-card purple">
          <div className="dashboard-card-icon"><FaBookOpen /></div>
          <div className="dashboard-card-info">
            <p>Total Kursus</p>
            <h4>{loading ? "..." : displayStats.totalKursus} Materi</h4>
          </div>
        </div>

        <div className="dashboard-card orange">
          <div className="dashboard-card-icon"><FaFileAlt /></div>
          <div className="dashboard-card-info">
            <p>Pendaftaran</p>
            <h4>{loading ? "..." : displayStats.totalPendaftaran} Data</h4>
          </div>
        </div>
      </div>

      <div className="dashboard-report-section" data-aos="fade-up" style={{ marginTop: "30px", background: "#fff", padding: "20px", borderRadius: "10px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
        <div className="report-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h4>Laporan Pendaftaran Berdasarkan Tanggal</h4>
          <div className="date-filters" style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <FaCalendarAlt color="#64748b" />
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="date-input" />
            <span>sampai</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="date-input" />
            <button className="btn-print" onClick={() => window.print()}>Cetak Laporan</button>
          </div>
        </div>

        <div className="table-wrapper">
          <table className="kursus-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Siswa</th>
                <th>Kursus</th>
                <th>Tanggal Daftar</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" style={{ textAlign: "center" }}>Memuat data...</td></tr>
              ) : filteredPendaftaran.length > 0 ? (
                filteredPendaftaran.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.nama_user || item.user?.nama_user || "N/A"}</td>
                    <td>{item.nama_kursus || item.kursus?.nama_kursus || "N/A"}</td>
                    <td>{item.tanggal_daftar ? new Date(item.tanggal_daftar).toLocaleDateString("id-ID") : "N/A"}</td>
                    <td><span className={`status-badge ${item.status}`}>{item.status}</span></td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5" style={{ textAlign: "center" }}>Data pendaftaran tidak tersedia</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="dashboard-chart-section" style={{ marginTop: "30px", background: "#fff", padding: "20px", borderRadius: "10px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
        <h4 style={{ marginBottom: "20px", textAlign: "center" }}>Statistik Keseluruhan</h4>
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} fill="#8884d8" paddingAngle={5} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  );

  const renderSiswaDashboard = () => {
    // Filter hanya pendaftaran milik user ini DAN yang statusnya sudah lunas/selesai
    const myKursus = pendaftaran.filter(p => {
      const pUserId = p.user_id || p.user?.id || p.pelanggan_id || p.pelanggan?.id || p.userId;
      const isMyData = String(pUserId) === String(userId);
      const isPaid = ["lunas", "settlement", "success", "selesai"].includes(p.status?.toLowerCase());
      return isMyData && isPaid;
    });

    return (
      <div className="siswa-dashboard">
        <div className="welcome-section" data-aos="fade-up" style={{ background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)", padding: "30px", borderRadius: "15px", color: "#fff", marginBottom: "30px" }}>
          <h2>Selamat Datang di HiFive Learning!</h2>
          <p>Ayo terus kembangkan skill kamu dengan mengikuti kursus-kursus terbaik kami.</p>
        </div>


      </div>
    );
  };

  const renderMentorDashboard = () => (
    <div className="mentor-dashboard">
      <div className="welcome-section" data-aos="fade-up" style={{ background: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)", padding: "30px", borderRadius: "15px", color: "#fff", marginBottom: "30px" }}>
        <h2>Halo Mentor, Semangat Mengajar!</h2>
        <p>Kelola kursus dan pantau perkembangan siswa Anda dari sini.</p>
      </div>

      <div className="dashboard-cards">
        <div className="dashboard-card green">
          <div className="dashboard-card-icon"><FaUsers /></div>
          <div className="dashboard-card-info">
            <p>Total Siswa</p>
            <h4>{loading ? "..." : displayStats.totalSiswa} Siswa</h4>
          </div>
        </div>

        <div className="dashboard-card blue">
          <div className="dashboard-card-icon"><FaBookOpen /></div>
          <div className="dashboard-card-info">
            <p>Total Kursus</p>
            <h4>{loading ? "..." : displayStats.totalKursus} Materi</h4>
          </div>
        </div>
      </div>

      <div style={{ marginTop: "30px" }}>
        <div className="table-container" data-aos="fade-up" style={{ background: "#fff", padding: "20px", borderRadius: "15px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)", marginBottom: "30px" }}>
          <h4 style={{ marginBottom: "20px", color: "#1e293b" }}>Data Siswa Terbaru</h4>
          <div className="table-wrapper">
            <table className="kursus-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nama Siswa</th>
                  <th>Email</th>
                  <th>Alamat</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="4" style={{ textAlign: "center" }}>Memuat data...</td></tr>
                ) : pendaftaran.length > 0 ? (
                  pendaftaran.slice(0, 5).map((item, index) => (
                    <tr key={item.id}>
                      <td>{index + 1}</td>
                      <td>{item.nama_user}</td>
                      <td>{item.email || "-"}</td>
                      <td>{item.alamat || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" style={{ textAlign: "center" }}>Belum ada siswa terdaftar</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const getDashboardTitle = () => {
    switch (role) {
      case "admin": return "Admin Dashboard";
      case "mentor": return "Mentor Dashboard";
      case "siswa": return "Student Dashboard";
      default: return "Dashboard";
    }
  };

  return (
    <div className="dashboard-page">
      <h3>{getDashboardTitle()}</h3>
      {role === "admin" && renderAdminDashboard()}
      {role === "mentor" && renderMentorDashboard()}
      {role === "siswa" && renderSiswaDashboard()}
    </div>
  );
};


export default Dashboard;

