import { useState, useEffect, createContext, useContext } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sg_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = (userData) => {
    const enrichedUser = {
      ...userData,
      token: import.meta.env.VITE_API_TOKEN,
    };
    setUser(enrichedUser);
    localStorage.setItem('sg_user', JSON.stringify(enrichedUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('sg_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default useAuth;
