import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useCatalogue } from '../../contexts/CatalogueContext';
import NotFound from '../NotFound';
import Product from './Product';

const ProductContainer = () => {
  const { productSlug } = useParams();
  const { productsBySlug, brandsBySlug } = useCatalogue();
  const { addItem } = useCart();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [lastAddedId, setLastAddedId] = useState<string>();

  const product = productSlug ? productsBySlug.get(productSlug) : undefined;
  const brand = product ? brandsBySlug.get(product.brandSlug) : undefined;

  if (!product || !brand) {
    return <NotFound />;
  }

  const handleQuantityChange = (variantId: string, quantity: number) =>
    setQuantities((current) => ({ ...current, [variantId]: quantity }));

  const handleAdd = (variantId: string) => {
    addItem(variantId, quantities[variantId] ?? 1);
    setQuantities((current) => ({ ...current, [variantId]: 1 }));
    setLastAddedId(variantId);
  };

  return (
    <Product
      product={product}
      brand={brand}
      quantities={quantities}
      lastAddedId={lastAddedId}
      onQuantityChange={handleQuantityChange}
      onAdd={handleAdd}
    />
  );
};

export default ProductContainer;
