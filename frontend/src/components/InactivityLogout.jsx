import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import { toast } from 'react-hot-toast';

const INACTIVITY_LIMIT = 5 * 60 * 1000; // 5 minutes 
export default function InactivityLogout() {
  const dispatch = useDispatch();

  useEffect(() => {
    let timeout;

    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        // Remove token and log out
        sessionStorage.removeItem('token');
        dispatch(logout());
        toast.error('You have been logged out due to inactivity.');
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000); // 2 seconds delay for toast
      }, INACTIVITY_LIMIT);
    };

    // List of events that indicate user activity
    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];

    events.forEach(event =>
      window.addEventListener(event, resetTimer)
    );

    resetTimer(); // Start timer on mount

    return () => {
      clearTimeout(timeout);
      events.forEach(event =>
        window.removeEventListener(event, resetTimer)
      );
    };
  }, [dispatch]);

  return null;
} 