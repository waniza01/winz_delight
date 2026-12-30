import { useQuery } from '@tanstack/react-query';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router';
import { NotificationBar } from '@client/components/notification-bar';
import { Loading, PageBoundary } from '@client/components/status';
import { sessionQuery } from '@client/features/admin/admin-queries';
import { api, request } from '@client/lib/api';
import { classNames } from '@client/lib/class-names';
import { queryClient } from '@client/lib/queries';

const links = [
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/make-your-own', label: 'Make your own' },
  { to: '/admin/promotions', label: 'Promotions' },
  { to: '/admin/settings', label: 'Settings' },
];

const linkClass = 'flex-[1_1_140px] rounded-lg px-3.5 text-left leading-[46px] md:flex-none';

export const AdminLayout = () => {
  const { isPending, isError } = useQuery(sessionQuery);
  const navigate = useNavigate();

  if (isPending) return <Loading />;
  if (isError) return <Navigate to="/admin/login" replace />;

  const signOut = async () => {
    await request(api.auth.logout.$post());
    queryClient.clear();
    await navigate('/admin/login');
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#faf7f6] md:flex-row">
      <title>Admin | Winz Delight</title>
      <nav
        aria-label="Admin"
        className="flex flex-wrap content-start gap-1 bg-blush px-4 py-5 md:w-[220px] md:flex-none md:flex-col md:flex-nowrap md:py-6"
      >
        <p className="w-full px-3.5 pb-3 display-title text-[28px] leading-tight font-semibold">
          Winz Delight
        </p>
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              classNames(linkClass, isActive ? 'bg-white font-medium' : 'hover:bg-white/60')
            }
          >
            {label}
          </NavLink>
        ))}
        <a href="/" className={classNames(linkClass, 'text-wine')}>
          View the shop
        </a>
        <button type="button" onClick={signOut} className={classNames(linkClass, 'text-wine')}>
          Sign out
        </button>
      </nav>
      <main className="flex min-w-0 flex-1 flex-col gap-5.5 px-4 pt-6 pb-24 md:px-9 md:pt-7">
        <PageBoundary>
          <Outlet />
        </PageBoundary>
      </main>
      <NotificationBar />
    </div>
  );
};
