import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../utils/AxiosIntance";
import Swal from "sweetalert2";
import "./Pendaftar.css";

const AddPendaftaran = () => {
    const navigate = useNavigate();

    // State untuk form
    const [kursusId, setKursusId] = useState("");
    const [tanggalDaftar, setTanggalDaftar] = useState(new Date().toISOString().split("T")[0]);
    const [statusPembayaran, setStatusPembayaran] = useState("pending");

    // State untuk data pendukung
    const [listKursus, setListKursus] = useState([]);
    const [loading, setLoading] = useState(false);

    // Ambil daftar kursus untuk dipilih di dropdown
    useEffect(() => {
        const fetchKursus = async () => {
            try {
                const res = await axiosInstance.get("/api/kursus"); // Sesuaikan endpoint ambil semua kursus
                setListKursus(res.data.data || []);
            } catch (err) {
                console.error("Gagal mengambil daftar kursus", err);
            }
        };
        fetchKursus();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Endpoint sesuai router.js: /api/pendaftaran/tambah
            const response = await axiosInstance.post(`/api/pendaftaran/tambah`, {
                kursus_id: kursusId,
                tanggal_daftar: tanggalDaftar,
                status_pembayaran: statusPembayaran,
            });

            const { snap_token, message } = response.data;

            // Jika ada snap_token (untuk pembayaran Midtrans)
            if (snap_token) {
                Swal.fire({
                    title: "Pendaftaran Berhasil",
                    text: "Silakan selesaikan pembayaran Anda.",
                    icon: "info",
                    confirmButtonText: "Bayar Sekarang",
                }).then(() => {
                    // Logika Midtrans Snap (Membutuhkan script snap.js di index.html)
                    window.snap.pay(snap_token, {
                        onSuccess: function (result) {
                            Swal.fire("Berhasil!", "Pembayaran diterima.", "success");
                            navigate("/dashboard/pendaftaran");
                        },
                        onPending: function (result) {
                            Swal.fire("Pending", "Menunggu pembayaran Anda.", "warning");
                            navigate("/dashboard/pendaftaran");
                        },
                        onError: function (result) {
                            Swal.fire("Gagal", "Pembayaran gagal.", "error");
                        },
                    });
                });
            } else {
                // Jika admin yang menambah (biasanya tidak muncul snap token tergantung logic backend)
                Swal.fire("Berhasil!", message, "success");
                navigate("/dashboard/pendaftaran");
            }
        } catch (err) {
            Swal.fire({
                title: "Gagal",
                text: err?.response?.data?.message || "Terjadi kesalahan saat mendaftar.",
                icon: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="users-page" data-aos="fade-up">
            <div className="users-header">
                <h3>Tambah Pendaftaran Baru</h3>
            </div>

            <form onSubmit={handleSubmit} className="form-wrapper">
                <div className="form-grup">
                    <label htmlFor="kursus">Pilih Kursus</label>
                    <select
                        id="kursus"
                        value={kursusId}
                        onChange={(e) => setKursusId(e.target.value)}
                        required
                        className="form-control"
                    >
                        <option value="">-- Pilih Kursus --</option>
                        {listKursus.map((k) => (
                            <option key={k.id} value={k.id}>
                                {k.nama_kursus} - Rp {k.harga?.toLocaleString("id-ID")}
                            </option>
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
                    <label htmlFor="status">Status Awal</label>
                    <select
                        id="status"
                        value={statusPembayaran}
                        onChange={(e) => setStatusPembayaran(e.target.value)}
                    >
                        <option value="pending">Pending</option>
                        <option value="lunas">Lunas</option>
                    </select>
                </div>

                <div className="btn-group" style={{ marginTop: "20px" }}>
                    <button type="button" onClick={() => navigate(-1)} className="btn-delete" disabled={loading}>
                        Batal
                    </button>
                    <button type="submit" className="btn-tambah" disabled={loading}>
                        {loading ? "Proses..." : "Daftar Sekarang"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddPendaftaran;