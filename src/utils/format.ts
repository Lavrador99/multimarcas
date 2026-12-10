const PRICE_FORMATTER = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR',
});

export const formatPrice = (cents: number) =>
  PRICE_FORMATTER.format(cents / 100);

export const formatProductCount = (count: number) =>
  count === 1 ? '1 produto' : `${count} produtos`;
