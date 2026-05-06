import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import { toast } from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Check for existing token on mount
  useEffect(() => {
    const token = localStorage.getItem('toolhub_token');
    const savedUser = localStorage.getItem('toolhub_user');

    if (token && savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        // Verify token is still valid
        authAPI.getProfile()
          .then((res) => {
            setUser(res.data.data.user);
            localStorage.setItem('toolhub_user', JSON.stringify(res.data.data.user));
          })
          .catch(() => {
            logout();
          })
          .finally(() => {
            setLoading(false);
          });
      } catch (error) {
        logout();
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const res = await authAPI.login({ email, password });
      const { user: userData, token } = res.data.data;

      localStorage.setItem('toolhub_token', token);
      localStorage.setItem('toolhub_user', JSON.stringify(userData));
      setUser(userData);

      toast.success('Login successful!');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await authAPI.register({ name, email, password });
      const { user: userData, token } = res.data.data;

      localStorage.setItem('toolhub_token', token);
      localStorage.setItem('toolhub_user', JSON.stringify(userData));
      setUser(userData);

      toast.success('Registration successful!');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('toolhub_token');
    localStorage.removeItem('toolhub_user');
    setUser(null);
    toast.success('Logged out successfully');
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('toolhub_user', JSON.stringify(updatedUser));
  };

  const refreshProfile = async () => {
    try {
      const res = await authAPI.getProfile();
      setUser(res.data.data.user);
      localStorage.setItem('toolhub_user', JSON.stringify(res.data.data.user));
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  const isPremium = user?.plan === 'PREMIUM';
  const isAdmin = user?.isAdmin === true;

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    refreshProfile,
    isPremium,
    isAdmin,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
