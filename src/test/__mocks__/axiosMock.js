// Mock untuk AxiosInstance (axiosInstance dari utils)
import { vi } from 'vitest';

const axiosInstance = {
  post: vi.fn(),
  get: vi.fn(),
  interceptors: {
    request: { use: vi.fn() },
    response: { use: vi.fn() },
  },
};

export default axiosInstance;
