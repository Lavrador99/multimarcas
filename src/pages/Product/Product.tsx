import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CATEGORY_NAMES } from '../../catalogue/categories';
import type {
  Brand,
  Product as ProductModel,
} from '../../types/catalogue.types';
import { formatPrice } from '../../utils/format';
import Button from '../../ui/Button';
import PriceNote from '../../ui/PriceNote';
import PriceTypeBadge from '../../ui/PriceTypeBadge';
import ProductImage from '../../ui/ProductImage';
import QuantityInput from '../../ui/QuantityInput';

interface ProductProps {
  product: ProductModel;
  brand: Brand;
  quantities: Record<string, number>;
  lastAddedId?: string;
  onQuantityChange: (variantId: string, quantity: number) => void;
  onAdd: (variantId: string) => void;
}

const Product = ({
  product,
  brand,
  quantities,
  lastAddedId,
  onQuantityChange,
  onAdd,
}: ProductProps) => {
  const image = product.variants.find((variant) => variant.image)?.image;
  const wasAdded = product.variants.some(
    (variant) => variant.id === lastAddedId,
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <nav className="mb-8 text-xs tracking-[0.2em] text-muted uppercase">
        <Link to={`/brands/${brand.slug}`} className="hover:text-ink">
          {brand.name}
        </Link>
        {product.line && ` / ${product.line}`}
      </nav>

      <div className="grid gap-10 md:grid-cols-[2fr_3fr]">
        <div className="md:sticky md:top-28 md:self-start">
          <ProductImage src={image} alt={product.name} size="large" />
        </div>

        <div>
          <Link
            to={`/catalog?category=${product.category}`}
            className="text-xs tracking-[0.3em] text-bronze uppercase hover:text-bronze-dark"
          >
            {CATEGORY_NAMES[product.category]}
          </Link>
          <h1 className="mt-2 font-display text-4xl leading-tight font-medium sm:text-5xl">
            {product.name}
          </h1>
          {product.description && (
            <p className="mt-4 text-muted">{product.description}</p>
          )}

          <ul className="mt-8 divide-y divide-line border-y border-line">
            {product.variants.map((variant) => (
              <li
                key={variant.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-3 py-5"
              >
                {variant.image && variant.image !== image && (
                  <ProductImage
                    src={variant.image}
                    alt={variant.label ?? product.name}
                    size="small"
                  />
                )}
                <div className="min-w-0 flex-1 basis-40">
                  <p className="font-medium">{variant.label ?? product.name}</p>
                  <p className="mt-1 text-xs text-muted">
                    {[
                      variant.reference && `Ref. ${variant.reference}`,
                      variant.ean && `EAN ${variant.ean}`,
                      variant.unitsPerBox &&
                        variant.unitsPerBox > 1 &&
                        `cx. ${variant.unitsPerBox} un.`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  <p className="min-w-20 pr-2 text-right font-medium whitespace-nowrap">
                    {formatPrice(variant.priceCents)}
                    <PriceTypeBadge priceType={brand.priceType} />
                  </p>
                  <QuantityInput
                    label={`quantidade de ${variant.label ?? product.name}`}
                    value={quantities[variant.id] ?? 1}
                    onChange={(quantity) =>
                      onQuantityChange(variant.id, quantity)
                    }
                  />
                  <Button
                    onClick={() => onAdd(variant.id)}
                    className="h-10 px-4"
                  >
                    {lastAddedId === variant.id ? <Check size={14} /> : null}
                    Adicionar
                  </Button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <PriceNote
              priceTableYear={brand.priceTableYear}
              priceType={brand.priceType}
            />
            {wasAdded && (
              <Link
                to="/cart"
                className="text-sm text-bronze-dark underline underline-offset-4"
              >
                Adicionado. Ver carrinho
              </Link>
            )}
          </div>
          <p className="mt-6 text-sm text-muted">
            Se precisar de uma cor, tom ou percentagem específica, indique-a no
            carrinho, em cada produto.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Product;
