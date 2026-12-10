import { Copy, MessageCircle, Trash2 } from 'lucide-react';
import type { ChangeEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BUSINESS } from '../../config/business';
import type {
  CartItem,
  CustomerDetails,
  OrderLine,
} from '../../types/order.types';
import { formatPrice } from '../../utils/format';
import Button from '../../ui/Button';
import PriceNote from '../../ui/PriceNote';
import PriceTypeBadge from '../../ui/PriceTypeBadge';
import ProductImage from '../../ui/ProductImage';
import QuantityInput from '../../ui/QuantityInput';
import SectionHeading from '../../ui/SectionHeading';

export type CopyStatus = 'idle' | 'copied' | 'failed';

interface CartProps {
  lines: OrderLine[];
  customer: CustomerDetails;
  totalCents: number;
  missingFields: string[];
  isMessageLong: boolean;
  hasSent: boolean;
  copyStatus: CopyStatus;
  onItemChange: (
    variantId: string,
    changes: Partial<Omit<CartItem, 'variantId'>>,
  ) => void;
  onItemRemove: (variantId: string) => void;
  onCustomerChange: (changes: Partial<CustomerDetails>) => void;
  whatsAppUrl: string;
  onSend: () => void;
  onCopy: () => void;
  onClear: () => void;
  onKeep: () => void;
}

const inputClassName =
  'h-11 w-full border border-line bg-white px-3 text-sm outline-none focus:border-ink';

interface FieldProps {
  label: string;
  optional?: boolean;
  children: ReactNode;
}

const Field = ({ label, optional, children }: FieldProps) => (
  <label className="block">
    <span className="mb-1.5 block text-xs tracking-[0.15em] text-muted uppercase">
      {label}
      {optional && (
        <span className="tracking-normal normal-case"> (opcional)</span>
      )}
    </span>
    {children}
  </label>
);

const COPY_LABELS: Record<CopyStatus, string> = {
  idle: 'Copiar mensagem',
  copied: 'Mensagem copiada',
  failed: 'Não foi possível copiar',
};

const Cart = ({
  lines,
  customer,
  totalCents,
  missingFields,
  isMessageLong,
  hasSent,
  copyStatus,
  onItemChange,
  onItemRemove,
  onCustomerChange,
  whatsAppUrl,
  onSend,
  onCopy,
  onClear,
  onKeep,
}: CartProps) => {
  const handleCustomerInput =
    (field: keyof CustomerDetails) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onCustomerChange({ [field]: event.target.value });

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <SectionHeading
          as="h1"
          eyebrow="Pedido de encomenda"
          title="O carrinho está vazio"
        />
        <p className="-mt-4 text-muted">
          Procure no catálogo e adicione os produtos que pretende encomendar.
        </p>
        <div className="mt-8">
          <Button to="/catalog">Ver catálogo</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SectionHeading as="h1" eyebrow="Pedido de encomenda" title="Carrinho">
        O pedido é enviado por WhatsApp e confirmado pessoalmente: não há
        pagamentos no site.
      </SectionHeading>

      <div className="grid gap-12 lg:grid-cols-[3fr_2fr]">
        <section aria-label="Produtos no carrinho">
          <ul className="divide-y divide-line border-y border-line">
            {lines.map(({ brand, product, variant, quantity, note }) => (
              <li key={variant.id} className="flex gap-4 py-5">
                <Link to={`/products/${product.slug}`} className="shrink-0">
                  <ProductImage
                    src={variant.image}
                    alt={product.name}
                    size="small"
                  />
                </Link>
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[0.65rem] tracking-[0.25em] text-bronze uppercase">
                        {brand.name}
                      </p>
                      <Link
                        to={`/products/${product.slug}`}
                        className="hover:text-bronze-dark"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-muted">
                        {[
                          variant.label,
                          variant.reference && `Ref. ${variant.reference}`,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                        {variant.label || variant.reference ? ' · ' : ''}
                        {formatPrice(variant.priceCents)} /un.
                        <PriceTypeBadge priceType={brand.priceType} />
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remover ${product.name}`}
                      onClick={() => onItemRemove(variant.id)}
                      className="text-muted hover:text-ink"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <QuantityInput
                      label={`quantidade de ${product.name}`}
                      value={quantity}
                      onChange={(value) =>
                        onItemChange(variant.id, { quantity: value })
                      }
                    />
                    <input
                      type="text"
                      value={note}
                      onChange={(event) =>
                        onItemChange(variant.id, { note: event.target.value })
                      }
                      placeholder="Tom, cor ou nota (opcional)"
                      aria-label={`Nota para ${product.name}`}
                      className="h-10 min-w-0 flex-1 border border-line bg-white px-3 text-sm outline-none focus:border-ink"
                    />
                    <p className="ml-auto w-24 text-right font-medium">
                      {formatPrice(variant.priceCents * quantity)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-baseline justify-between">
            <p className="text-xs tracking-[0.2em] uppercase">Total estimado</p>
            <p className="font-display text-3xl">{formatPrice(totalCents)}</p>
          </div>
          <div className="mt-1 text-right">
            <PriceNote
              mentionsRecommendedRetail={lines.some(
                ({ brand }) => brand.priceType === 'recommendedRetail',
              )}
            />
          </div>
        </section>

        <section
          aria-label="Os seus dados"
          className="space-y-5 bg-white p-6 sm:p-8"
        >
          <h2 className="font-display text-3xl">Os seus dados</h2>
          <Field label="Nome">
            <input
              className={inputClassName}
              value={customer.name}
              onChange={handleCustomerInput('name')}
              autoComplete="name"
            />
          </Field>
          <Field label="Salão ou empresa" optional>
            <input
              className={inputClassName}
              value={customer.businessName}
              onChange={handleCustomerInput('businessName')}
              autoComplete="organization"
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="NIF" optional>
              <input
                className={inputClassName}
                value={customer.taxNumber}
                onChange={handleCustomerInput('taxNumber')}
                inputMode="numeric"
              />
            </Field>
            <Field label="Localidade" optional>
              <input
                className={inputClassName}
                value={customer.town}
                onChange={handleCustomerInput('town')}
                autoComplete="address-level2"
              />
            </Field>
          </div>

          <fieldset>
            <legend className="mb-2 text-xs tracking-[0.15em] text-muted uppercase">
              Receber a encomenda
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ['pickup', `Levantar na loja (${BUSINESS.pickupLocation})`],
                  ['delivery', 'Entrega na morada'],
                ] as const
              ).map(([method, label]) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center gap-2 border px-3 py-3 text-sm ${
                    customer.deliveryMethod === method
                      ? 'border-ink'
                      : 'border-line'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryMethod"
                    value={method}
                    checked={customer.deliveryMethod === method}
                    onChange={() =>
                      onCustomerChange({ deliveryMethod: method })
                    }
                    className="accent-ink"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {customer.deliveryMethod === 'delivery' && (
            <Field label="Morada de entrega">
              <textarea
                className={`${inputClassName} h-20 py-2`}
                value={customer.deliveryAddress}
                onChange={handleCustomerInput('deliveryAddress')}
                autoComplete="street-address"
              />
            </Field>
          )}
          <Field label="Observações" optional>
            <textarea
              className={`${inputClassName} h-24 py-2`}
              value={customer.notes}
              onChange={handleCustomerInput('notes')}
              placeholder="Produtos que não encontrou, horários, outras indicações…"
            />
          </Field>

          {hasSent ? (
            <div className="space-y-3 border border-whatsapp/40 bg-whatsapp/5 p-4">
              <p className="text-sm">
                Abrimos o WhatsApp com o seu pedido. Depois de o enviar, quer
                esvaziar o carrinho?
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={onClear}>Esvaziar carrinho</Button>
                <Button variant="ghost" onClick={onKeep}>
                  Manter
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {missingFields.length > 0 && (
                <p className="text-sm text-bronze-dark">
                  Falta indicar {missingFields.join(' e ')}.
                </p>
              )}
              {isMessageLong && (
                <p className="text-sm text-bronze-dark">
                  O pedido é extenso e o WhatsApp pode cortar a mensagem. Se
                  isso acontecer, copie a mensagem e cole-a na conversa.
                </p>
              )}
              <Button
                variant="whatsapp"
                fullWidth
                disabled={missingFields.length > 0}
                href={missingFields.length > 0 ? undefined : whatsAppUrl}
                onClick={onSend}
              >
                <MessageCircle size={16} />
                Enviar pedido por WhatsApp
              </Button>
              <Button
                variant="ghost"
                fullWidth
                disabled={missingFields.length > 0}
                onClick={onCopy}
              >
                <Copy size={14} />
                {COPY_LABELS[copyStatus]}
              </Button>
            </div>
          )}
          <p className="text-xs text-muted">
            O pedido segue para o WhatsApp {BUSINESS.phoneDisplay}. Também pode
            ligar para o mesmo número.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Cart;
