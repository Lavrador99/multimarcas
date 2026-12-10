import { Link } from 'react-router-dom';
import { useCatalogue } from '../../contexts/CatalogueContext';
import SectionHeading from '../../ui/SectionHeading';
import { formatProductCount } from '../../utils/format';

const Brands = () => {
  const { brands, products } = useCatalogue();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading as="h1" eyebrow="Marcas" title="As nossas marcas" />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((brand) => (
          <li key={brand.slug}>
            <Link
              to={`/brands/${brand.slug}`}
              className="flex items-baseline justify-between gap-4 bg-white px-6 py-6 transition hover:bg-ink hover:text-cream"
            >
              <span className="font-display text-3xl">{brand.name}</span>
              <span className="text-xs text-muted">
                {formatProductCount(
                  products.filter((product) => product.brandSlug === brand.slug)
                    .length,
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Brands;
