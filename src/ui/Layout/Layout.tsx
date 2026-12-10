import { MapPin, Phone, Search, ShoppingBag } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { BUSINESS } from '../../config/business';
import { useCart } from '../../contexts/CartContext';

const NAV_ITEMS = [
  { to: '/catalog', label: 'Catálogo' },
  { to: '/brands', label: 'Marcas' },
  { to: '/about', label: 'Contactos' },
];

const navClassName = ({ isActive }: { isActive: boolean }) =>
  `text-xs tracking-[0.2em] uppercase transition hover:text-bronze-dark ${isActive ? 'text-bronze-dark' : ''}`;

const Layout = () => {
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigate(
      query.trim()
        ? `/catalog?q=${encodeURIComponent(query.trim())}`
        : '/catalog',
    );
    setQuery('');
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3 sm:px-6">
          <Link to="/" className="flex shrink-0 flex-col leading-none">
            <span className="font-display text-2xl tracking-[0.18em]">
              MULTIMARCAS
            </span>
            <span className="mt-1 text-[0.55rem] tracking-[0.35em] text-bronze uppercase">
              Produtos cosméticos
            </span>
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} className={navClassName}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <form
            onSubmit={handleSearch}
            className="ml-auto hidden flex-1 justify-end sm:flex"
            role="search"
          >
            <label className="flex w-full max-w-xs items-center gap-2 border-b border-line focus-within:border-ink">
              <Search size={16} className="text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Procurar produto, marca ou referência"
                className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted/70"
              />
            </label>
          </form>
          <Link
            to="/cart"
            aria-label={`Carrinho com ${itemCount} unidades`}
            className="relative ml-auto flex items-center gap-2 sm:ml-0"
          >
            <ShoppingBag size={22} strokeWidth={1.5} />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-bronze px-1 text-[0.65rem] text-white">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
        <nav className="flex justify-center gap-6 border-t border-line/60 py-2 md:hidden">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navClassName}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-20 bg-ink text-cream/80">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="font-display text-2xl tracking-[0.18em] text-cream">
              MULTIMARCAS
            </p>
            <p className="mt-2 text-sm">Beleza · Cuidado · Confiança</p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="flex gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-bronze" />
              <span>
                {BUSINESS.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </span>
            </p>
            <a
              href={BUSINESS.phoneHref}
              className="flex gap-2 hover:text-cream"
            >
              <Phone size={16} className="mt-0.5 shrink-0 text-bronze" />
              {BUSINESS.phoneDisplay}
            </a>
          </div>
          <p className="text-xs leading-relaxed text-cream/60">
            Este site não guarda dados pessoais. Os dados que preencher no
            pedido seguem apenas na mensagem de WhatsApp que envia, e o carrinho
            fica guardado só neste dispositivo.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
