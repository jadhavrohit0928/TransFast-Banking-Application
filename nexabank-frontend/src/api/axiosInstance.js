import axios from 'axios';

// ✅ This points to your .NET backend
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ✅ Auto-attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('nexabank_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ If backend returns 401 - go back to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('nexabank_token');
      localStorage.removeItem('nexabank_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

/*
```

---

## Fix 3 — Create a .env File for Frontend

In your `nexabank-frontend` folder (root level, same place as `package.json`), create a new file called exactly:
```
.env
```

Add this single line inside it:
```
REACT_APP_API_URL=http://localhost:5000/api
*/