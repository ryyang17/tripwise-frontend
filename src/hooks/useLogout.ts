import { removeToken } from '../services/authService';
import { useNavigate } from 'react-router-dom';

export function useLogout() {
  const navigate = useNavigate();
  return () => {
    removeToken();
    navigate('/login');
  };
}
