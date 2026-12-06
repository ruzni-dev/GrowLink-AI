import { useEffect, type ReactNode } from 'react';
import { useAuth } from '../context/useAuth';
import { AuthLoadingSkeleton } from './LuxurySkeletons';

type ProtectedRouteProps = { children: ReactNode; onNavigate: (path: string) => void };

export function ProtectedRoute({ children, onNavigate }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  useEffect(() => {
    if (!isLoading && !user) onNavigate('/login');
  }, [isLoading, onNavigate, user]);
  if (isLoading) return <AuthLoadingSkeleton label="Loading your community space..." />;
  if (!user) return <AuthLoadingSkeleton label="Redirecting to sign in..." />;
  return <>{children}</>;
}
