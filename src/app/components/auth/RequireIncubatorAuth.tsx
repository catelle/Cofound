import { Navigate } from 'react-router';
import { INCUBATOR_TOKEN_STORAGE_KEY } from '../../lib/incubatorAccount';

export function RequireIncubatorAuth({ children }: { children: JSX.Element }) {
  if (typeof window === 'undefined') {
    return children;
  }

  const token = window.localStorage.getItem(INCUBATOR_TOKEN_STORAGE_KEY) || '';

  if (!token) {
    return <Navigate to="/incubator/login" replace />;
  }

  return children;
}
