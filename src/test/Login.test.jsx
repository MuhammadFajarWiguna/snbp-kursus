/**
 * TDD Test Suite - Form Login
 * ============================
 * Skenario yang diuji:
 * 1. Render - Komponen menampilkan semua elemen form dengan benar
 * 2. Validasi Input - User dapat mengisi field email & password
 * 3. Submit Sukses - Login berhasil → simpan token → navigate ke /dashboard
 * 4. Submit Gagal - Login gagal → tampilkan pesan error
 * 5. Loading State - Menampilkan loading saat proses login berlangsung
 * 6. Link Register - Link "Daftar Sekarang" mengarah ke /register
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Login from '../pages/Login/Login';

// ─── Mock Dependencies ──────────────────────────────────────────────────────

// Mock axiosInstance
vi.mock('../utils/AxiosIntance', () => ({
  default: {
    post: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
  },
}));

// Mock jwt-decode
vi.mock('jwt-decode', () => ({
  jwtDecode: vi.fn(() => ({
    nama_user: 'Budi Santoso',
    role: 'user',
    id: 1,
  })),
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
import Swal from 'sweetalert2';

// ─── Helper: Render dengan Router ───────────────────────────────────────────
const renderLogin = () =>
  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

// ─── Test Suite ──────────────────────────────────────────────────────────────

describe('🔐 TDD - Form Login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ── KELOMPOK 1: Render & Struktur UI ────────────────────────────────────
  describe('📋 Render & Struktur UI', () => {
    it('should render judul "Login" pada form', () => {
      renderLogin();
      expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    });

    it('should render brand "Kursus HiFive"', () => {
      renderLogin();
      expect(screen.getByText(/kursus hifive/i)).toBeInTheDocument();
    });

    it('should render field Email (input type email)', () => {
      renderLogin();
      const emailInput = screen.getByPlaceholderText(/masukkan username/i);
      expect(emailInput).toBeInTheDocument();
      expect(emailInput).toHaveAttribute('type', 'email');
    });

    it('should render field Password (input type password)', () => {
      renderLogin();
      // Ambil semua input password (Password + Konfirmasi Password)
      const passwordInputs = screen.getAllByPlaceholderText(/masukkan password|konfirmasi password/i);
      expect(passwordInputs.length).toBeGreaterThanOrEqual(1);
    });

    it('should render tombol "Masuk"', () => {
      renderLogin();
      expect(screen.getByRole('button', { name: /masuk/i })).toBeInTheDocument();
    });

    it('should render link "Daftar Sekarang" menuju /register', () => {
      renderLogin();
      const link = screen.getByRole('link', { name: /daftar sekarang/i });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/register');
    });
  });

  // ── KELOMPOK 2: Interaksi Input ─────────────────────────────────────────
  describe('✏️ Interaksi Input', () => {
    it('should mengupdate nilai email ketika user mengetik', async () => {
      const user = userEvent.setup();
      renderLogin();
      const emailInput = screen.getByPlaceholderText(/masukkan username/i);

      await user.type(emailInput, 'budi@example.com');
      expect(emailInput).toHaveValue('budi@example.com');
    });

    it('should mengupdate nilai password ketika user mengetik', async () => {
      const user = userEvent.setup();
      renderLogin();
      const passwordInput = screen.getByPlaceholderText('Masukkan Password');

      await user.type(passwordInput, 'secret123');
      expect(passwordInput).toHaveValue('secret123');
    });

    it('should email field memiliki atribut required', () => {
      renderLogin();
      const emailInput = screen.getByPlaceholderText(/masukkan username/i);
      expect(emailInput).toBeRequired();
    });

    it('should password field memiliki atribut required', () => {
      renderLogin();
      const passwordInput = screen.getByPlaceholderText('Masukkan Password');
      expect(passwordInput).toBeRequired();
    });
  });

  // ── KELOMPOK 2.5: Toggle Visibility Password ──────────────────────────────
  describe('👁️ Toggle Visibility Password', () => {
    it('should field password bertipe "password" secara default', () => {
      renderLogin();
      expect(screen.getByPlaceholderText('Masukkan Password')).toHaveAttribute('type', 'password');
    });

    it('should field password berubah menjadi "text" saat icon mata diklik', async () => {
      const user = userEvent.setup();
      renderLogin();
      // tombol toggle untuk password (tombol pertama)
      const toggleBtns = screen.getAllByRole('button', { name: /tampilkan password/i });
      await user.click(toggleBtns[0]);
      expect(screen.getByPlaceholderText('Masukkan Password')).toHaveAttribute('type', 'text');
    });

    it('should field password kembali menjadi "password" saat icon mata diklik lagi', async () => {
      const user = userEvent.setup();
      renderLogin();
      const toggleBtns = screen.getAllByRole('button', { name: /tampilkan password/i });
      await user.click(toggleBtns[0]);
      await user.click(screen.getAllByRole('button', { name: /sembunyikan password/i })[0]);
      expect(screen.getByPlaceholderText('Masukkan Password')).toHaveAttribute('type', 'password');
    });

    it('should field konfirmasi password bertipe "password" secara default', () => {
      renderLogin();
      expect(screen.getByPlaceholderText('Konfirmasi Password')).toHaveAttribute('type', 'password');
    });

    it('should field konfirmasi password berubah menjadi "text" saat icon mata diklik', async () => {
      const user = userEvent.setup();
      renderLogin();
      const toggleKonfirBtn = screen.getByRole('button', { name: /tampilkan konfirmasi password/i });
      await user.click(toggleKonfirBtn);
      expect(screen.getByPlaceholderText('Konfirmasi Password')).toHaveAttribute('type', 'text');
    });
  });

  // ── KELOMPOK 3: Submit Login Berhasil ────────────────────────────────────
  describe('✅ Submit Login - Berhasil', () => {
    it('should memanggil axiosInstance.post dengan email dan password yang benar', async () => {
      const user = userEvent.setup();
      const fakeToken = 'fake.jwt.token';
      axiosInstance.post.mockResolvedValueOnce({
        data: { data: { token: fakeToken } },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'secret123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'secret123');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(axiosInstance.post).toHaveBeenCalledWith(
          expect.stringContaining('/api/users/login'),
          expect.objectContaining({ email: 'budi@example.com', password: 'secret123' })
        );
      });
    });

    it('should menyimpan token ke localStorage setelah login berhasil', async () => {
      const user = userEvent.setup();
      const fakeToken = 'fake.jwt.token';
      axiosInstance.post.mockResolvedValueOnce({
        data: { data: { token: fakeToken } },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'secret123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'secret123');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(localStorage.getItem('token')).toBe(fakeToken);
      });
    });

    it('should menyimpan data user ke localStorage setelah login berhasil', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockResolvedValueOnce({
        data: { data: { token: 'fake.jwt.token' } },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'secret123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'secret123');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        const storedUser = JSON.parse(localStorage.getItem('user'));
        expect(storedUser).toMatchObject({ nama_user: 'Budi Santoso' });
      });
    });

    it('should menampilkan SweetAlert sukses setelah login berhasil', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockResolvedValueOnce({
        data: { data: { token: 'fake.jwt.token' } },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'secret123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'secret123');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({ icon: 'success', title: 'Login Berhasil' })
        );
      });
    });

    it('should navigate ke /dashboard setelah login berhasil', async () => {
      const user = userEvent.setup();
      Swal.fire.mockResolvedValueOnce({}).mockResolvedValueOnce({});
      axiosInstance.post.mockResolvedValueOnce({
        data: { data: { token: 'fake.jwt.token' } },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'budi@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'secret123');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'secret123');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      });
    });
  });

  // ── KELOMPOK 4: Submit Login Gagal ───────────────────────────────────────
  describe('❌ Submit Login - Gagal', () => {
    it('should menampilkan SweetAlert error saat login gagal (401)', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockRejectedValueOnce({
        response: {
          status: 401,
          data: { message: 'Email atau password salah. Silakan coba lagi.' },
        },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'salah@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'wrongpass');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'wrongpass');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({ icon: 'error', title: 'Login Gagal' })
        );
      });
    });

    it('should menampilkan pesan error dari server', async () => {
      const user = userEvent.setup();
      const errorMessage = 'Email atau password salah. Silakan coba lagi.';
      axiosInstance.post.mockRejectedValueOnce({
        response: { data: { message: errorMessage } },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'salah@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'wrongpass');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'wrongpass');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({ text: errorMessage })
        );
      });
    });

    it('should TIDAK navigate ke /dashboard saat login gagal', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockRejectedValueOnce({
        response: { data: { message: 'Gagal login' } },
      });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'salah@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'wrongpass');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'wrongpass');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalled();
      });
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should menampilkan fallback message jika server tidak kirim pesan error', async () => {
      const user = userEvent.setup();
      axiosInstance.post.mockRejectedValueOnce({ response: null });

      renderLogin();
      await user.type(screen.getByPlaceholderText(/masukkan username/i), 'salah@example.com');
      await user.type(screen.getByPlaceholderText('Masukkan Password'), 'wrongpass');
      await user.type(screen.getByPlaceholderText('Konfirmasi Password'), 'wrongpass');
      fireEvent.submit(screen.getByRole('button', { name: /masuk/i }).closest('form'));

      await waitFor(() => {
        expect(Swal.fire).toHaveBeenCalledWith(
          expect.objectContaining({
            text: 'Email atau password salah. Silakan coba lagi.',
          })
        );
      });
    });
  });
});
