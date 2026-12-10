import { Link, useParams } from 'react-router-dom';
import { CATEGORY_NAMES } from '../../catalogue/categories';
import { useCatalogue } from '../../contexts/CatalogueContext';
import type { Product } from '../../types/catalogue.types';
import PriceNote from '../../ui/PriceNote';
import ProductGrid from '../../ui/ProductGrid';
import SectionHeading from '../../ui/SectionHeading';
import { formatProductCount } from '../../utils/format';
import NotFound from '../NotFound';

const groupProducts = (products: Product[]) => {
  const groups = new Map<string, Product[]>();
  const usesLines = products.some((product) => product.line);
  products.forEach((product) => {
    const key = usesLines
      ? (product.line ?? 'Outros')
      : CATEGORY_NAMES[product.category];
    groups.set(key, [...(groups.get(key) ?? []), product]);
  });
  return [...groups.entries()];
};

const Brand = () => {
  const { brandSlug } = useParams();
  const { brandsBySlug, products } = useCatalogue();
  const brand = brandSlug ? brandsBySlug.get(brandSlug) : undefined;

  if (!brand) {
    return <NotFound />;
  }

  const brandProducts = products.filter(
    (product) => product.brandSlug === brand.slug,
  );
  const groups = groupProducts(brandProducts);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <nav className="mb-6 text-xs tracking-[0.2em] text-muted uppercase">
        <Link to="/brands" className="hover:text-ink">
          Marcas
        </Link>{' '}
        / {brand.name}
      </nav>
      <SectionHeading
        as="h1"
        eyebrow={formatProductCount(brandProducts.length)}
        title={brand.name}
      >
        <PriceNote
          priceTableYear={brand.priceTableYear}
          priceType={brand.priceType}
        />
      </SectionHeading>

      {groups.length > 1 && (
        <nav className="mb-10 flex flex-wrap gap-2" aria-label="Secções">
          {groups.map(([name]) => (
            <a
              key={name}
              href={`#${encodeURIComponent(name)}`}
              className="border border-line px-3 py-1.5 text-xs tracking-[0.15em] uppercase hover:border-ink"
            >
              {name}
            </a>
          ))}
        </nav>
      )}

      <div className="space-y-14">
        {groups.map(([name, groupProducts]) => (
          <section
            key={name}
            id={encodeURIComponent(name)}
            className="scroll-mt-28"
          >
            {groups.length > 1 && (
              <h2 className="mb-5 font-display text-3xl">{name}</h2>
            )}
            <ProductGrid products={groupProducts} showBrand={false} />
          </section>
        ))}
      </div>
    </div>
  );
};

export default Brand;
