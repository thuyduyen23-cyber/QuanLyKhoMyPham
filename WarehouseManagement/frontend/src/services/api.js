const BASE_URL = '/api';

// Dùng sessionStorage thay cho localStorage để tự động đăng xuất ngay khi đóng tab / tắt trình duyệt web.
// Đồng thời dọn sạch token/user cũ lưu trong localStorage từ các phiên trước.
try {
  localStorage.removeItem('cosmetics_jwt_token');
  localStorage.removeItem('cosmetics_user');
} catch (_) {}

export const getAuthToken = () => {
  try {
    return sessionStorage.getItem('cosmetics_jwt_token');
  } catch (_) {
    return null;
  }
};

export const setAuthToken = (token) => {
  try {
    if (token) {
      sessionStorage.setItem('cosmetics_jwt_token', token);
    } else {
      sessionStorage.removeItem('cosmetics_jwt_token');
    }
    localStorage.removeItem('cosmetics_jwt_token');
  } catch (_) {}
};

export const getCurrentUserFromStorage = () => {
  try {
    const user = sessionStorage.getItem('cosmetics_user');
    return user ? JSON.parse(user) : null;
  } catch (e) {
    return null;
  }
};

export const setCurrentUserToStorage = (user) => {
  try {
    if (user) {
      sessionStorage.setItem('cosmetics_user', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('cosmetics_user');
    }
    localStorage.removeItem('cosmetics_user');
  } catch (_) {}
};

async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    setAuthToken(null);
    setCurrentUserToStorage(null);
    let errorMsg = 'Tài khoản hoặc mật khẩu không chính xác';
    try {
      const errorData = await response.json();
      errorMsg = errorData.message || errorData.error || errorMsg;
    } catch (_) {}
    const err = new Error(errorMsg);
    err.status = 401;
    throw err;
  }

  if (!response.ok) {
    let errorMsg = `Lỗi hệ thống (${response.status})`;
    try {
      const errorData = await response.json();
      errorMsg = errorData.message || errorData.error || errorMsg;
    } catch (_) {}
    const err = new Error(errorMsg);
    err.status = response.status;
    throw err;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  get: (url) => request(url, { method: 'GET' }),
  post: (url, body) => request(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url, body) => request(url, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (url, body) => request(url, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  del: (url) => request(url, { method: 'DELETE' }),
};
