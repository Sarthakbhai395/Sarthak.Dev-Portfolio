import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCurrentUser } from '@/store/slices/authSlice';
import { SectionSkeleton } from '@/components/ui/Skeleton';
import { SeoHead } from '@/components/seo/SeoHead';

export function AdminRouteGuard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user, checked, status } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!checked && status !== 'loading') {
      dispatch(fetchCurrentUser());
    }
  }, [checked, dispatch, status]);

  if (!checked || status === 'loading') {
    return (
      <div className="min-h-screen bg-charcoal-950 p-10">
        <SeoHead title="Admin CMS" noIndex />
        <div className="container-editorial">
          <SectionSkeleton rows={3} />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return (
    <>
      <SeoHead title="Admin CMS" noIndex />
      <Outlet />
    </>
  );
}

