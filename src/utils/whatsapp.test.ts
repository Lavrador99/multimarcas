import { describe, expect, it } from 'vitest';
import type { Brand, Product, Variant } from '../types/catalogue.types';
import type { CustomerDetails, OrderLine } from '../types/order.types';
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  orderTotalCents,
} from './whatsapp';

const brand: Brand = {
  slug: 'schwarzkopf',
  name: 'Schwarzkopf',
  priceTableYear: 2026,
};

const variant = (overrides: Partial<Variant> = {}): Variant => ({
  id: 'schwarzkopf-igora-royal-60-ml',
  label: '60 ml',
  priceCents: 1200,
  ...overrides,
});

const product = (variants: Variant[]): Product => ({
  slug: 'schwarzkopf-igora-royal',
  brandSlug: 'schwarzkopf',
  category: 'coloracao',
  name: 'Igora Royal',
  variants,
});

const line = (overrides: Partial<OrderLine> = {}): OrderLine => {
  const lineVariant = overrides.variant ?? variant();
  return {
    brand,
    product: product([lineVariant]),
    variant: lineVariant,
    quantity: 1,
    note: '',
    ...overrides,
  };
};

const customer = (
  overrides: Partial<CustomerDetails> = {},
): CustomerDetails => ({
  name: 'Ana Silva',
  businessName: '',
  taxNumber: '',
  town: '',
  deliveryMethod: 'pickup',
  deliveryAddress: '',
  notes: '',
  ...overrides,
});

describe('orderTotalCents', () => {
  it('sums unit price times quantity of every line', () => {
    const lines = [
      line({ quantity: 3 }),
      line({
        variant: variant({ id: 'other', priceCents: 8900 }),
        quantity: 2,
      }),
    ];
    expect(orderTotalCents(lines)).toBe(3 * 1200 + 2 * 8900);
  });
});

describe('buildOrderMessage', () => {
  it('flags recommended retail price lines and drops the VAT promise from the total', () => {
    const retailBrand: Brand = {
      ...brand,
      slug: 'wahl',
      name: 'Wahl',
      priceType: 'recommendedRetail',
    };
    const message = buildOrderMessage(
      [line(), line({ brand: retailBrand })],
      customer(),
    );
    expect(message).toContain(
      '• 1 × Wahl · Igora Royal · 60 ml — 12,00\u00a0€ (PVR)',
    );
    expect(message).toContain(
      'Total estimado: 24,00\u00a0€ (inclui preços PVR; sujeito a confirmação)',
    );
    expect(message).not.toContain('+ IVA');
  });

  it('lists each line with quantity, brand, product, variant, reference, note and line total', () => {
    const message = buildOrderMessage(
      [
        line({
          quantity: 3,
          note: ' tom 7-1 ',
          variant: variant({ reference: 'IG60' }),
        }),
      ],
      customer(),
    );
    expect(message).toContain(
      '• 3 × Schwarzkopf · Igora Royal · 60 ml · Ref. IG60 (nota: tom 7-1) — 36,00',
    );
  });

  it('omits label, reference and note when they are empty', () => {
    const message = buildOrderMessage(
      [line({ variant: variant({ label: undefined }) })],
      customer(),
    );
    expect(message).toContain('• 1 × Schwarzkopf · Igora Royal — 12,00');
    expect(message).not.toContain('nota');
    expect(message).not.toContain('Ref.');
  });

  it('states the estimated total without VAT', () => {
    const message = buildOrderMessage([line({ quantity: 2 })], customer());
    expect(message).toMatch(
      /Total estimado: 24,00\s€ \+ IVA \(sujeito a confirmação\)/,
    );
  });

  it('only includes the optional customer fields that were filled in', () => {
    const message = buildOrderMessage(
      [line()],
      customer({
        businessName: 'Salão Ana',
        taxNumber: ' ',
        notes: 'Ligar à tarde',
      }),
    );
    expect(message).toContain('Nome: Ana Silva');
    expect(message).toContain('Salão/Empresa: Salão Ana');
    expect(message).not.toContain('NIF');
    expect(message).not.toContain('Localidade');
    expect(message).toContain('Observações: Ligar à tarde');
  });

  it('describes pickup at the shop or delivery to the given address', () => {
    expect(buildOrderMessage([line()], customer())).toContain(
      'Levantamento na loja (Seia)',
    );
    expect(
      buildOrderMessage(
        [line()],
        customer({
          deliveryMethod: 'delivery',
          deliveryAddress: 'Rua A, Gouveia',
        }),
      ),
    ).toContain('Entrega: Rua A, Gouveia');
  });
});

describe('buildWhatsAppUrl', () => {
  it('targets the business number with the message URL-encoded', () => {
    const url = buildWhatsAppUrl('Olá & obrigado\nLinha 2');
    expect(url.startsWith('https://wa.me/351963870111?text=')).toBe(true);
    expect(decodeURIComponent(url.split('text=')[1])).toBe(
      'Olá & obrigado\nLinha 2',
    );
  });
});
