import { Navigate } from 'react-router-dom';
import { isLoggedIn } from '../../utils/session';

export default function RequireAuth({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
}
