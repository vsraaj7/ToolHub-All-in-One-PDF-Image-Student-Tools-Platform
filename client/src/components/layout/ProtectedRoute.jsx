import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { Spinner } from '../ui/Spinner.jsx';

const ProtectedRoute = ({ children, requirePremium = false }) => {
  const { isAuthenticated, isPremium, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requirePremium && !isPremium) {
    return <Navigate to="/pricing" replace />;
  }

  return children;
};

export default ProtectedRoute;
