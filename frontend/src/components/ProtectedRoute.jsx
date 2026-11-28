import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { esAdmin } = useAuth();

  if (!esAdmin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}