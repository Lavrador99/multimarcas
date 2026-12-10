import { Gem, HeartHandshake, Layers, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../catalogue/categories';
import { useCatalogue } from '../../contexts/CatalogueContext';
import Button from '../../ui/Button';
import SectionHeading from '../../ui/SectionHeading';

const VALUES = [
  {
    icon: Gem,
    title: 'Qualidade profissional',
    text: 'Produtos escolhidos para o trabalho de salão.',
  },
  {
    icon: Layers,
    title: 'Variedade de marcas',
    text: 'Coloração, cuidado, aparelhos e descartáveis.',
  },
  {
    icon: HeartHandshake,
    title: 'Beleza que transforma',
    text: 'Acompanhamento próximo de cada encomenda.',
  },
];

const STEPS = [
  'Procure no catálogo e adicione os produtos ao carrinho.',
  'Preencha os seus dados e envie o pedido por WhatsApp.',
  'Confirmamos consigo preços, disponibilidade e entrega.',
];

const Home = () => {
  const { brands, products } = useCatalogue();
  const categoryCounts = new Map<string, number>();
  products.forEach((product) =>
    categoryCounts.set(
      product.category,
      (categoryCounts.get(product.category) ?? 0) + 1,
    ),
  );
  const categories = CATEGORIES.filter((category) =>
    categoryCounts.has(category.slug),
  );

  return (
    <>
      <section className="border-b border-line bg-sand">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20">
          <div>
            <p className="mb-4 text-xs tracking-[0.35em] text-bronze uppercase">
              Produtos cosméticos profissionais
            </p>
            <h1 className="font-display text-5xl leading-[1.05] font-medium sm:text-6xl">
              Tudo o que o seu salão precisa, num só lugar.
            </h1>
            <p className="mt-5 max-w-md text-muted">
              Para cabeleireiros, esteticistas, barbeiros e profissionais da
              beleza. Consulte o catálogo, monte o seu pedido e envie-o por
              WhatsApp. Tratamos do resto consigo.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/catalog">Ver catálogo</Button>
              <Button to="/brands" variant="secondary">
                Ver marcas
              </Button>
            </div>
          </div>
          <img
            src={`${import.meta.env.BASE_URL}images/brand/hero.webp`}
            alt="Produtos Multimarcas sobre uma bancada"
            className="aspect-[4/3] w-full object-cover shadow-[0_30px_60px_-35px_rgba(29,27,26,0.5)]"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <ul className="grid gap-8 sm:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-bronze/40 text-bronze">
                <Icon size={20} strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-xs tracking-[0.25em] uppercase">{title}</p>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow="Explorar" title="Categorias" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <li key={category.slug}>
              <Link
                to={`/catalog?category=${category.slug}`}
                className="flex h-full min-h-24 flex-col justify-between bg-white p-4 transition hover:bg-ink hover:text-cream"
              >
                <span className="font-display text-xl leading-tight">
                  {category.name}
                </span>
                <span className="mt-3 text-xs text-muted">
                  {categoryCounts.get(category.slug)} produtos
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="As nossas marcas" title="Marcas disponíveis" />
        <ul className="flex flex-wrap gap-3">
          {brands.map((brand) => (
            <li key={brand.slug}>
              <Link
                to={`/brands/${brand.slug}`}
                className="block border border-line px-5 py-3 font-display text-xl transition hover:border-ink"
              >
                {brand.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ink text-cream">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_2fr]">
          <div>
            <MessageCircle
              size={28}
              strokeWidth={1.5}
              className="text-bronze"
            />
            <h2 className="mt-4 font-display text-4xl">Como encomendar</h2>
            <p className="mt-3 text-sm text-cream/70">
              Não há pagamentos no site: cada pedido é confirmado pessoalmente,
              por mensagem ou chamada.
            </p>
          </div>
          <ol className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step} className="border-t border-cream/20 pt-4">
                <span className="font-display text-4xl text-bronze">
                  {index + 1}
                </span>
                <p className="mt-2 text-sm text-cream/80">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
};

export default Home;
