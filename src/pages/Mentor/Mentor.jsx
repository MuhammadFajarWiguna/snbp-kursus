import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useOutletContext } from "react-router-dom";
import axiosInstance from "../../utils/AxiosIntance";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import "./Mentor.css";

const Mentor = () => {
  const navigate = useNavigate();
  const { search = "" } = useOutletContext();

  const [mentor, setMentor] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        setRole(decoded.role);
      } catch (e) {
        console.error("Error decoding token", e);
      }
    }
    getMentor();
  }, []);

  const getMentor = async () => {
    setLoading(true);
    try {
      const result = await axiosInstance.get(`/api/users`);

      const allUser = result.data.data || [];
      const OnlyMentor = allUser.filter((user) => user.role === "mentor");
      setMentor(OnlyMentor);

    } catch (error) {
      console.error("Gagal mengambil data Mentor", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = mentor.filter((s) => {
    return s.nama_user.toLowerCase().includes(search.toLowerCase());
  });

  // PAGINATION
  const ITEMS_PER_PAGE = 5;
  const totalPage = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handleDelete = async (id) => {
    const msg = window.confirm("Yakin ingin menghapus kursus ini?");
    if (!msg) return;
    try {
      await axiosInstance.delete(`/api/users/delete/${id}`);
      alert("Berhasil dihapus");
      getMentor();
    } catch (error) {
      console.log("Gagal hapus:", error?.response);
    }
  };

  const handleEdit = (id) => {
    navigate(`/dashboard/mentor/edit/${id}`);
  };

  return (
    <div className="mentor-dashboard-page">
      <div className="kategori-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "30px" }}>
        <h3 style={{ fontSize: "24px", color: "#1e293b", fontWeight: "700" }}>Manajemen Mentor</h3>
        {role !== "siswa" && (
          <NavLink to="/dashboard/mentor/add" className="btn-add">
            <FaPlus /> Tambah Mentor
          </NavLink>
        )}
      </div>

      <div className="mentor-card-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "25px" }}>
        {loading ? (
          <div style={{ textAlign: "center", gridColumn: "1 / -1", padding: "50px" }}>Memuat data...</div>
        ) : paginatedData.length > 0 ? (
          paginatedData.map((item) => (
            <div key={item.id} className="mentor-dashboard-card" style={{ background: "white", padding: "20px", borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.05)", border: "1px solid #f1f5f9", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div className="mentor-card-image" style={{ width: "90px", height: "90px", borderRadius: "50%", overflow: "hidden", marginBottom: "15px", border: "3px solid #dbeafe" }}>
                <img
                  src={item.profile ? `https://fajar.petik.or.id/uploads/${item.profile}` : "https://via.placeholder.com/90?text=Mentor"}
                  alt={item.nama_user}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  onError={(e) => { e.target.src = "https://via.placeholder.com/90?text=Mentor"; }}
                />
              </div>

              <div className="mentor-card-details" style={{ textAlign: "center", width: "100%" }}>
                <h4 style={{ fontSize: "18px", color: "#1e293b", marginBottom: "5px" }}>{item.nama_user}</h4>
                <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "15px" }}>{item.email}</p>

                <div style={{ textAlign: "left", background: "#f8fafc", padding: "12px", borderRadius: "12px", marginBottom: "20px" }}>
                  <p style={{ fontSize: "13px", color: "#64748b", marginBottom: "4px" }}><strong> HP:</strong> {item.no_hp || "-"}</p>
                  <p style={{ fontSize: "13px", color: "#64748b" }}><strong> Alamat:</strong> {item.alamat || "-"}</p>
                </div>

                {role !== "siswa" && (
                  <div className="mentor-card-actions" style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
                    <button className="btn-action edit" onClick={() => handleEdit(item.id)} title="Edit">
                      <FaEdit />
                    </button>
                    <button className="btn-action delete" onClick={() => handleDelete(item.id)} title="Hapus">
                      <FaTrash />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: "center", gridColumn: "1 / -1", padding: "50px" }}>Data tidak ditemukan</div>
        )}
      </div>

      {/* PAGINATION */}
      {totalPage > 1 && (
        <div className="pagination" style={{ marginTop: "15px", display: "flex", gap: "5px" }}>
          <button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
            &laquo; Prev
          </button>

          {Array.from({ length: totalPage }).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentPage(i + 1)}
              className={currentPage === i + 1 ? "active" : ""}
            >
              {i + 1}
            </button>
          ))}

          <button disabled={currentPage === totalPage} onClick={() => setCurrentPage((p) => p + 1)}>
            &raquo; Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Mentor;
