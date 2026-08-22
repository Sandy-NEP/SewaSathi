import { useSelector, useDispatch } from 'react-redux';
import {
  selectCurrentUser,
  selectCurrentToken,
  selectCurrentProvider,
  selectIsAuthenticated,
  selectIsAdmin,
  selectIsProvider,
  logOut,
} from '../redux/slices/authSlice.js';
import { useLogoutMutation } from '../redux/api/authApi.js';

export const useAuth = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const token = useSelector(selectCurrentToken);
  const provider = useSelector(selectCurrentProvider);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const isApprovedProvider = useSelector(selectIsProvider);
  const [logoutApi] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logoutApi().unwrap();
    } catch (e) {
      // Ignore network / auth errors on logout
    } finally {
      dispatch(logOut());
    }
  };

  return {
    user,
    token,
    provider,
    isAuthenticated,
    isAdmin,
    isApprovedProvider,
    isProvider: user?.role === 'provider' || isApprovedProvider || !!provider,
    logout: handleLogout,
  };
};
