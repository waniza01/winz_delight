import { useSuspenseQuery } from '@tanstack/react-query';
import { Link, Outlet, ScrollRestoration } from 'react-router';
import { PageBoundary } from '@client/components/status';
import { homeQuery } from '@client/lib/queries';

const Header = () => {
  const { settings, categories } = useSuspenseQuery(homeQuery).data;
  const links = [
    ...categories.map(({ name, slug }) => ({ label: name, to: `/#${slug}` })),
    { label: 'Make your own', to: '/make-your-own' },
    { label: 'How to order', to: '/#how-to-order' },
  ];

  return (
    <header className="page-width flex flex-wrap items-center justify-between gap-x-8 py-3.5">
      <Link to="/" className="display-title text-[34px] leading-12 font-semibold">
        {settings.shopName}
      </Link>
      <nav aria-label="Main" className="-mx-5 flex no-scrollbar gap-x-6.5 overflow-x-auto px-5">
        {links.map(({ label, to }) => (
          <Link key={to} to={to} className="text-base leading-11 whitespace-nowrap">
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
};

const Footer = () => {
  const { shopName, whatsappNumber, instagramName, deliveryAreas } =
    useSuspenseQuery(homeQuery).data.settings;
  return (
    <footer className="bg-ink text-blush">
      <div className="page-width">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2 border-t border-white/20 py-8 text-base">
          <span className="mr-auto display-title text-3xl font-semibold">{shopName}</span>
          {whatsappNumber && (
            <a href={`https://wa.me/${whatsappNumber}`}>WhatsApp +{whatsappNumber}</a>
          )}
          {instagramName && (
            <a href={`https://www.instagram.com/${instagramName.replace(/^@/, '')}`}>
              Instagram {instagramName}
            </a>
          )}
          {deliveryAreas && <span>{deliveryAreas}</span>}
        </div>
      </div>
    </footer>
  );
};

export const ShopLayout = () => (
  <PageBoundary>
    <Header />
    <main>
      <PageBoundary>
        <Outlet />
      </PageBoundary>
    </main>
    <Footer />
    <ScrollRestoration />
  </PageBoundary>
);
