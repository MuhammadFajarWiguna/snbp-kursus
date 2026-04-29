import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../utils/AxiosIntance";
import Swal from "sweetalert2";
import "./Pendaftar.css";

const EditPendaftaran = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    // State Form
    const [kursusId, setKursusId] = useState("");
    const [tanggalDaftar, setTanggalDaftar] = useState("");
    const [statusPembayaran, setStatusPembayaran] = useState("");

    // State Pendukung
    const [listKursus, setListKursus] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // 1. Ambil daftar kursus untuk dropdown
                const resKursus = await axiosInstance.get("/api/kursus");
                setListKursus(resKursus.data.data || []);

                // 2. Ambil data pendaftaran berdasarkan ID (Endpoint: /api/pendaftaran/data/:id)
                const response = await axiosInstance.get(`/api/pendaftaran/data/${id}`);
                const data = response.data.data;

                // Set value ke state (gunakan format YYYY-MM-DD untuk input date)
                setKursusId(data.kursus_id);
                setStatusPembayaran(data.status_pembayaran);
                if (data.tanggal_daftar) {
                    setTanggalDaftar(data.tanggal_daftar.split(" ")[0]);
                }
            } catch (error) {
                console.error("Gagal mengambil data:", error);
                Swal.fire("Error", "Data tidak ditemukan", "error");
            }
        };
        fetchData();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {

            await axiosInstance.patch(`/api/pendaftaran/update/${id}`, {
                kursus_id: kursusId,
                tanggal_daftar: tanggalDaftar,
                status_pembayaran: statusPembayaran,
            });

            Swal.fire("Berhasil", "Data pendaftaran diperbarui", "success");
            navigate(-1);
        } catch (error) {
            console.log(error.response);
            Swal.fire("Gagal", error.response?.data?.message || "Terjadi kesalahan", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="users-page" data-aos="fade-up">
            <div className="users-header">
                <h3>Edit Pendaftaran</h3>
            </div>

            <form onSubmit={handleSubmit} className="form-wrapper">
                <div className="form-grup">
                    <label htmlFor="kursus">Kursus</label>
                    <select
                        id="kursus"
                        value={kursusId}
                        onChange={(e) => setKursusId(e.target.value)}
                        required
                        className="form-control"
                    >
                        <option value="">-- Pilih Kursus --</option>
                        {listKursus.map((k) => (
                            <option key={k.id} value={k.id}>{k.nama_kursus}</option>
                        ))}
                    </select>
                </div>

                <div className="form-grup">
                    <label htmlFor="tgl_daftar">Tanggal Pendaftaran</label>
                    <input
                        type="date"
                        id="tgl_daftar"
                        value={tanggalDaftar}
                        onChange={(e) => setTanggalDaftar(e.target.value)}
                        required
                    />
                </div>

                <div className="form-grup">
                    <label htmlFor="status">Status Pembayaran</label>
                    <select
                        id="status"
                        value={statusPembayaran}
                        onChange={(e) => setStatusPembayaran(e.target.value)}
                        required
                    >
                        <option value="pending">Pending</option>
                        <option value="lunas">Lunas</option>
                        <option value="expired">Expired</option>
                    </select>
                </div>

                <div className="btn-group" style={{ marginTop: "20px" }}>
                    <button type="button" onClick={() => navigate(-1)} className="btn-delete" disabled={loading}>
                        Batal
                    </button>

                    <button type="submit" className="btn-tambah" disabled={loading}>
                        {loading ? "Menyimpan..." : "Update Data"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditPendaftaran;