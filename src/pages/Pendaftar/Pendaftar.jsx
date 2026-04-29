import React, { useEffect, useState } from "react";
import { NavLink, useNavigate, useOutletContext } from "react-router-dom";
import axiosInstance from "../../utils/AxiosIntance";
import Swal from "sweetalert2";
import { FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import "./Pendaftar.css"; // Sesuaikan jika nama file CSS berbeda

const Pendaftaran = () => {
    const navigate = useNavigate();
    const { search = "" } = useOutletContext();

    const [pendaftar, setPendaftaran] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        getPendaftar();
    }, []);

    const getPendaftar = async () => {
        setLoading(true);
        try {
            // Endpoint sesuai dengan pendaftaran/router.js
            const result = await axiosInstance.get(`/api/pendaftaran/data-pendaftar`);
            setPendaftaran(result.data.data || []);
        } catch (error) {
            console.error("Gagal mengambil data pendaftar:", error);
        } finally {
            setLoading(false);
        }
    };

    // Filter berdasarkan nama kursus yang ada di dalam objek 'kursus'
    const filteredData = pendaftar.filter((item) => {
        const namaKursus = item.kursus?.nama_kursus || "";
        return namaKursus.toLowerCase().includes(search.toLowerCase());
    });

    // PAGINATION LOGIC
    const ITEMS_PER_PAGE = 5;
    const totalPage = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
    const paginatedData = filteredData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const handleDelete = async (id) => {
        Swal.fire({
            title: "Apakah Anda yakin?",
            text: "Data pendaftaran ini akan dihapus secara permanen!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#64748b",
            confirmButtonText: "Ya, Hapus!",
            cancelButtonText: "Batal"
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await axiosInstance.delete(`/api/pendaftaran/hapus/${id}`);
                    Swal.fire("Berhasil!", "Data pendaftaran telah dihapus.", "success");
                    getPendaftar();
                } catch (error) {
                    Swal.fire("Gagal!", error?.response?.data?.message || "Terjadi kesalahan.", "error");
                }
            }
        });
    };

    const handleEdit = (id) => {
        // Arahkan ke halaman edit pendaftaran
        navigate(`/dashboard/pendaftaran/edit/${id}`);
    };

    return (
        <div className="kursus-page" data-aos="fade-up">
            <div className="kategori-header" style={{ display: "flex", justifyContent: "space-between", marginBottom: "15px" }}>
                <h3>Daftar Pendaftar Kursus</h3>
                <NavLink to="/dashboard/pendaftaran/add" className="btn-add">
                    <FaPlus /> Tambah Pendaftaran
                </NavLink>
            </div>

            <div className="table-wrapper">
                <table className="kursus-table"  style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                        <tr>
                            <th>No</th>
                            <th>Nama Siswa</th>
                            <th>Nama Kursus</th>
                            <th>Harga</th>
                            <th>Status Pembayaran</th>
                            <th>Tanggal Daftar</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center" }}>Memuat data...</td>
                            </tr>
                        ) : paginatedData.length > 0 ? (
                            paginatedData.map((item, index) => (
                                <tr key={item.id}>
                                    <td>{(currentPage - 1) * ITEMS_PER_PAGE + index + 1}</td>
                                    {/* Data Siswa dari include User */}
                                    <td>{item.user?.nama_user || "N/A"}</td>
                                    {/* Data Kursus dari include Kursus */}
                                    <td>{item.kursus?.nama_kursus || "N/A"}</td>
                                    <td>Rp {item.kursus?.harga?.toLocaleString("id-ID")}</td>
                                    <td>
                                        <span className={`status-badge ${item.status_pembayaran}`}>
                                            {item.status_pembayaran}
                                        </span>
                                    </td>
                                    <td>{new Date(item.tanggal_daftar).toLocaleDateString("id-ID")}</td>
                                    <td className="action-cell">
                                        <button className="btn-action edit" onClick={() => handleEdit(item.id)}>
                                            <FaEdit />
                                        </button>
                                        <button className="btn-action delete" onClick={() => handleDelete(item.id)}>
                                            <FaTrash />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="7" style={{ textAlign: "center" }}>Data tidak ditemukan</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* PAGINATION */}
            {totalPage > 1 && (
            <div className="pagination">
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

export default Pendaftaran;