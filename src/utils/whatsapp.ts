import { BUSINESS } from '../config/business';
import type { CustomerDetails, OrderLine } from '../types/order.types';
import { formatPrice } from './format';

export const MAX_RELIABLE_URL_LENGTH = 4000;

export const orderTotalCents = (lines: OrderLine[]) =>
  lines.reduce(
    (total, line) => total + line.variant.priceCents * line.quantity,
    0,
  );

const describeLine = ({
  brand,
  product,
  variant,
  quantity,
  note,
}: OrderLine) => {
  const parts = [
    brand.name,
    product.name,
    variant.label,
    variant.reference && `Ref. ${variant.reference}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const noteText = note.trim() ? ` (nota: ${note.trim()})` : '';
  const priceTypeText = brand.priceType === 'recommendedRetail' ? ' (PVR)' : '';
  return `• ${quantity} × ${parts}${noteText} — ${formatPrice(variant.priceCents * quantity)}${priceTypeText}`;
};

const describeTotal = (lines: OrderLine[]) => {
  const total = formatPrice(orderTotalCents(lines));
  // PVR prices may already include VAT, so the total can't promise "+ IVA" when they are mixed in.
  return lines.some(({ brand }) => brand.priceType === 'recommendedRetail')
    ? `Total estimado: ${total} (inclui preços PVR; sujeito a confirmação)`
    : `Total estimado: ${total} + IVA (sujeito a confirmação)`;
};

const describeCustomer = (customer: CustomerDetails) => {
  const fields: [string, string][] = [
    ['Nome', customer.name],
    ['Salão/Empresa', customer.businessName],
    ['NIF', customer.taxNumber],
    ['Localidade', customer.town],
  ];
  const delivery =
    customer.deliveryMethod === 'pickup'
      ? `Levantamento na loja (${BUSINESS.pickupLocation})`
      : `Entrega: ${customer.deliveryAddress.trim()}`;
  return [
    ...fields
      .filter(([, value]) => value.trim())
      .map(([label, value]) => `${label}: ${value.trim()}`),
    delivery,
    ...(customer.notes.trim() ? [`Observações: ${customer.notes.trim()}`] : []),
  ];
};

export const buildOrderMessage = (
  lines: OrderLine[],
  customer: CustomerDetails,
) =>
  [
    'Olá! Gostaria de fazer o seguinte pedido de encomenda:',
    '',
    ...lines.map(describeLine),
    '',
    describeTotal(lines),
    '',
    ...describeCustomer(customer),
  ].join('\n');

export const buildWhatsAppUrl = (message: string) =>
  `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;
