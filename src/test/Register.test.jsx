/**
 * TDD Test Suite - Form Register
 * ================================
 * Skenario yang diuji:
 * 1. Render - Komponen menampilkan semua elemen form dengan benar
 * 2. Validasi Input - User dapat mengisi semua field
 * 3. Validasi Password - Password dan konfirmasi harus sama
 * 4. Indoregion - Dropdown provinsi, kabupaten, kecamatan, desa
 * 5. Submit Sukses - Register berhasil → navigate ke /login
 * 6. Submit Gagal - Register gagal → tampilkan pesan error
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Register from '../pages/Register/Register';

// ─── Mock Dependencies ──────────────────────────────────────────────────────

// Mock axiosInstance (untuk register ke backend)
vi.mock('../utils/AxiosIntance', () => ({
  default: {
    post: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}));

// Mock axios (untuk indoregion API publik)
vi.mock('axios', () => ({
  default: {
    get: vi.fn(),
  },
}));

// Mock SweetAlert2
vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn().mockResolvedValue({ isConfirmed: true }),
    showLoading: vi.fn(),
  },
}));

// Mock react-router-dom navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// ─── Import mocks after vi.mock ──────────────────────────────────────────────
import axiosInstance from '../utils/AxiosIntance';
import axios from 'axios';
import Swal from 'sweetalert2';

// ─── Data Dummy Indoregion ───────────────────────────────────────────────────
const fakeProvinces = [
  { id: '31', name: 'DKI JAKARTA' },
  { id: '32', name: 'JAWA BARAT' },
];
const fakeRegencies = [{ id: '3101', name: 'KAB. KEPULAUAN SERIBU' }, { id: '3171', name: 'KOTA JAKARTA SELATAN' }];
const fakeDistricts = [{ id: '310101', name: 'KEP. SERIBU UTARA' }];
const fakeVillages = [{ id: '3101012001', name: 'PULAU HARAPAN' }];

// ─── Helper: Render dengan Router ───────────────────────────────────────────
const renderRegister = () =>
  render(
    <MemoryRouter>
      <Register />
    </MemoryRouter>
  );

// ─── Test Suite ──────────────────────────────────────────────────────────────

describe('📝 TDD - Form Register', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();

    // Default mock: indoregion provinsi berhasil dimuat
    axios.get.mockResolvedValue({ data: fakeProvinces });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ── KELOMPOK 1: Render & Struktur UI ────────────────────────────────────
  describe('📋 Render & Struktur UI', () => {
    it('should render judul "Register" pada form', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByRole('heading', { name: /register/i })).toBeInTheDocument();
      });
    });

    it('should render brand "Kursus HiFive"', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByText(/kursus hifive/i)).toBeInTheDocument();
      });
    });

    it('should render field Username (input text)', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/masukkan username/i)).toBeInTheDocument();
      });
    });

    it('should render field Email (input email)', async () => {
      renderRegister();
      await waitFor(() => {
        const emailInput = screen.getByPlaceholderText(/masukkan email/i);
        expect(emailInput).toBeInTheDocument();
        expect(emailInput).toHaveAttribute('type', 'email');
      });
    });

    it('should render field No Handphone', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByPlaceholderText(/masukkan nomor handphone/i)).toBeInTheDocument();
      });
    });

    it('should render field Password dan Konfirmasi Password', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByPlaceholderText('Masukkan Password')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Konfirmasi Password')).toBeInTheDocument();
      });
    });

    it('should render tombol "Daftar"', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /daftar/i })).toBeInTheDocument();
      });
    });

    it('should render link "Login di sini" menuju /login', async () => {
      renderRegister();
      await waitFor(() => {
        const link = screen.getByRole('link', { name: /login di sini/i });
        expect(link).toBeInTheDocument();
        expect(link).toHaveAttribute('href', '/login');
      });
    });

    it('should render dropdown Provinsi', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByText(/pilih provinsi/i)).toBeInTheDocument();
      });
    });
  });

  // ── KELOMPOK 2: Interaksi Input ─────────────────────────────────────────
  describe('✏️ Interaksi Input', () => {
    it('should mengupdate nilai username ketika user mengetik', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan username/i));

      const usernameInput = screen.getByPlaceholderText(/masukkan username/i);
      await user.type(usernameInput, 'Budi Santoso');
      expect(usernameInput).toHaveValue('Budi Santoso');
    });

    it('should mengupdate nilai email ketika user mengetik', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan email/i));

      const emailInput = screen.getByPlaceholderText(/masukkan email/i);
      await user.type(emailInput, 'budi@example.com');
      expect(emailInput).toHaveValue('budi@example.com');
    });

    it('should mengupdate nilai no HP ketika user mengetik', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan nomor handphone/i));

      const noHpInput = screen.getByPlaceholderText(/masukkan nomor handphone/i);
      await user.type(noHpInput, '081234567890');
      expect(noHpInput).toHaveValue(81234567890);
    });

    it('should mengupdate nilai password ketika user mengetik', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText('Masukkan Password'));

      const passwordInput = screen.getByPlaceholderText('Masukkan Password');
      await user.type(passwordInput, 'mysecret123');
      expect(passwordInput).toHaveValue('mysecret123');
    });
  });

  // ── KELOMPOK 2.5: Toggle Visibility Password ──────────────────────────────
  describe('👁️ Toggle Visibility Password', () => {
    it('should field password bertipe "password" secara default', async () => {
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText('Masukkan Password'));
      expect(screen.getByPlaceholderText('Masukkan Password')).toHaveAttribute('type', 'password');
    });

    it('should field password berubah menjadi "text" saat icon mata diklik', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText('Masukkan Password'));
      const toggleBtns = screen.getAllByRole('button', { name: /tampilkan password/i });
      await user.click(toggleBtns[0]);
      expect(screen.getByPlaceholderText('Masukkan Password')).toHaveAttribute('type', 'text');
    });

    it('should field konfirmasi password bertipe "password" secara default', async () => {
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText('Konfirmasi Password'));
      expect(screen.getByPlaceholderText('Konfirmasi Password')).toHaveAttribute('type', 'password');
    });

    it('should field konfirmasi password berubah menjadi "text" saat icon mata diklik', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText('Konfirmasi Password'));
      const toggleKonfirBtn = screen.getByRole('button', { name: /tampilkan konfirmasi password/i });
      await user.click(toggleKonfirBtn);
      expect(screen.getByPlaceholderText('Konfirmasi Password')).toHaveAttribute('type', 'text');
    });
  });

  // ── KELOMPOK 3: Validasi Password ───────────────────────────────────────
  describe('🔒 Validasi Password', () => {
    it('should menampilkan SweetAlert warning jika password tidak cocok', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText('Masukkan Password'));

      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'password123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'passwordXXX');
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({
            icon: 'warning',
            title: 'Password Tidak Cocok',
          })
        );
      });
    });

    it('should TIDAK memanggil API jika password tidak cocok', async () => {
      const user = userEvent.setup();
      renderRegister();
      await waitFor(() => screen.getByPlaceholderText('Masukkan Password'));

      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'password123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'passwordXXX');
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalled();
      });
      expect(axiosInstance.post).not.toHaveBeenCalled();
    });
  });

  // ── KELOMPOK 4: Indoregion Dropdown ─────────────────────────────────────
  describe('🗺️ Indoregion - Dropdown Wilayah', () => {
    it('should memanggil API provinsi saat komponen di-render', async () => {
      renderRegister();
      await waitFor(() => {
        expect(axios.get).toHaveBeenCalledWith(
          'https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json'
        );
      });
    });

    it('should menampilkan daftar provinsi pada dropdown setelah data dimuat', async () => {
      renderRegister();
      await waitFor(() => {
        expect(screen.getByText('DKI JAKARTA')).toBeInTheDocument();
        expect(screen.getByText('JAWA BARAT')).toBeInTheDocument();
      });
    });

    it('should memanggil API kabupaten saat provinsi dipilih', async () => {
      axios.get
        .mockResolvedValueOnce({ data: fakeProvinces }) // provinces
        .mockResolvedValueOnce({ data: fakeRegencies }); // regencies

      renderRegister();
      await waitFor(() => screen.getByText('DKI JAKARTA'));

      const provinsiSelect = screen.getByDisplayValue('Pilih Provinsi');
      fireEvent.change(provinsiSelect, { target: { value: '31' } });

      await waitFor(() => {
        expect(axios.get).toHaveBeenCalledWith(
          'https://www.emsifa.com/api-wilayah-indonesia/api/regencies/31.json'
        );
      });
    });

    it('should menampilkan daftar kabupaten setelah provinsi dipilih', async () => {
      axios.get
        .mockResolvedValueOnce({ data: fakeProvinces })
        .mockResolvedValueOnce({ data: fakeRegencies });

      renderRegister();
      await waitFor(() => screen.getByText('DKI JAKARTA'));

      const provinsiSelect = screen.getByDisplayValue('Pilih Provinsi');
      fireEvent.change(provinsiSelect, { target: { value: '31' } });

      await waitFor(() => {
        expect(screen.getByText('KOTA JAKARTA SELATAN')).toBeInTheDocument();
      });
    });

    it('should dropdown Kabupaten disabled jika provinsi belum dipilih', async () => {
      renderRegister();
      await waitFor(() => screen.getByText('DKI JAKARTA'));

      const kabupatenSelect = screen.getByDisplayValue('Pilih Kabupaten/Kota');
      expect(kabupatenSelect).toBeDisabled();
    });

    it('should memanggil API kecamatan saat kabupaten dipilih', async () => {
      axios.get
        .mockResolvedValueOnce({ data: fakeProvinces })
        .mockResolvedValueOnce({ data: fakeRegencies })
        .mockResolvedValueOnce({ data: fakeDistricts });

      renderRegister();
      await waitFor(() => screen.getByText('DKI JAKARTA'));

      fireEvent.change(screen.getByDisplayValue('Pilih Provinsi'), { target: { value: '31' } });
      await waitFor(() => screen.getByText('KOTA JAKARTA SELATAN'));

      fireEvent.change(screen.getByDisplayValue('Pilih Kabupaten/Kota'), { target: { value: '3171' } });
      await waitFor(() => {
        expect(axios.get).toHaveBeenCalledWith(
          'https://www.emsifa.com/api-wilayah-indonesia/api/districts/3171.json'
        );
      });
    });

    it('should memanggil API desa saat kecamatan dipilih', async () => {
      axios.get
        .mockResolvedValueOnce({ data: fakeProvinces })
        .mockResolvedValueOnce({ data: fakeRegencies })
        .mockResolvedValueOnce({ data: fakeDistricts })
        .mockResolvedValueOnce({ data: fakeVillages });

      renderRegister();
      await waitFor(() => screen.getByText('DKI JAKARTA'));

      fireEvent.change(screen.getByDisplayValue('Pilih Provinsi'), { target: { value: '31' } });
      await waitFor(() => screen.getByText('KOTA JAKARTA SELATAN'));

      fireEvent.change(screen.getByDisplayValue('Pilih Kabupaten/Kota'), { target: { value: '3171' } });
      await waitFor(() => screen.getByText('KEP. SERIBU UTARA'));

      fireEvent.change(screen.getByDisplayValue('Pilih Kecamatan'), { target: { value: '310101' } });
      await waitFor(() => {
        expect(axios.get).toHaveBeenCalledWith(
          'https://www.emsifa.com/api-wilayah-indonesia/api/villages/310101.json'
        );
      });
    });
  });

  // ── KELOMPOK 5: Submit Register Berhasil ─────────────────────────────────
  describe('✅ Submit Register - Berhasil', () => {
    const fillValidForm = async (user) => {
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'Budi Santoso');
      await user.type(screen.getByPlaceholderText(/masukkan email/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText(/masukkan nomor handphone/i), '081234567890');
      await user.type(screen.getByPlaceholderText(/masukkan detail alamat/i), 'Jl. Merdeka No. 1');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'password123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'password123');
    };

    it('should memanggil axiosInstance.post dengan data register yang benar', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockResolvedValueOnce({ status: 201, data: {} });

      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan username/i));
      await fillValidForm(user);
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(axiosInstance.post).toHaveBeenCalledWith(
          '/api/users/register',
          expect.objectContaining({
            nama_user: 'Budi Santoso',
            email: 'budi@example.com',
            password: 'password123',
            konfirmasi_password: 'password123',
          })
        );
      });
    });

    it('should menampilkan SweetAlert sukses setelah register berhasil', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockResolvedValueOnce({ status: 201, data: {} });

      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan username/i));
      await fillValidForm(user);
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({
            icon: 'success',
            title: 'Register Berhasil',
          })
        );
      });
    });

    it('should navigate ke /login setelah register berhasil', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockResolvedValueOnce({ status: 201, data: {} });
      Swal.fire.mockResolvedValue({});

      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan username/i));
      await fillValidForm(user);
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/login');
      });
    });
  });

  // ── KELOMPOK 6: Submit Register Gagal ────────────────────────────────────
  describe('❌ Submit Register - Gagal', () => {
    it('should menampilkan SweetAlert error saat register gagal', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockRejectedValueOnce({
        response: { data: { message: 'Email sudah terdaftar.' } },
      });

      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan username/i));
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'Budi');
      await user.type(screen.getByPlaceholderText(/masukkan email/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText(/masukkan nomor handphone/i), '08123');
      await user.type(screen.getByPlaceholderText(/masukkan detail alamat/i), 'Jl. X');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'pass123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'pass123');
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({
            icon: 'error',
            title: 'Register Gagal',
            text: 'Email sudah terdaftar.',
          })
        );
      });
    });

    it('should menampilkan fallback error jika server tidak kirim pesan', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockRejectedValueOnce({ response: null });

      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan username/i));
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'Budi');
      await user.type(screen.getByPlaceholderText(/masukkan email/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText(/masukkan nomor handphone/i), '08123');
      await user.type(screen.getByPlaceholderText(/masukkan detail alamat/i), 'Jl. X');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'pass123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'pass123');
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({
            text: 'Terjadi kesalahan pada server.',
          })
        );
      });
    });

    it('should TIDAK navigate ke /login saat register gagal', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockRejectedValueOnce({
        response: { data: { message: 'Email sudah terdaftar.' } },
      });

      renderRegister();
      await waitFor(() => screen.getByPlaceholderText(/masukkan username/i));
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'Budi');
      await user.type(screen.getByPlaceholderText(/masukkan email/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText(/masukkan nomor handphone/i), '08123');
      await user.type(screen.getByPlaceholderText(/masukkan detail alamat/i), 'Jl. X');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'pass123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'pass123');
      fireEvent.submit(screen.getByRole('button', { name: /daftar/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalled();
      });
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});
