import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('jwt_token'));
  const [usuario, setUsuario] = useState(() => {
    try {
      const saved = localStorage.getItem('admin_usuario');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const iniciarSesion = (nuevoToken, datosUsuario) => {
    localStorage.setItem('jwt_token', nuevoToken);
    localStorage.setItem('admin_usuario', JSON.stringify(datosUsuario));
    setToken(nuevoToken);
    setUsuario(datosUsuario);
  };

  const cerrarSesion = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('admin_usuario');
    setToken(null);
    setUsuario(null);
  };

  const esAdmin = Boolean(token && usuario?.rol === 'admin');

  return (
    <AuthContext.Provider value={{ token, usuario, esAdmin, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);