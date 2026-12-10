import { useState } from 'react';
import { useCart } from '../../contexts/CartContext';
import {
  buildOrderMessage,
  buildWhatsAppUrl,
  MAX_RELIABLE_URL_LENGTH,
  orderTotalCents,
} from '../../utils/whatsapp';
import Cart, { type CopyStatus } from './Cart';

const CartContainer = () => {
  const { lines, customer, updateItem, removeItem, clearCart, updateCustomer } =
    useCart();
  const [hasSent, setHasSent] = useState(false);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle');

  const message = buildOrderMessage(lines, customer);
  const whatsAppUrl = buildWhatsAppUrl(message);
  const missingFields = [
    !customer.name.trim() && 'o seu nome',
    customer.deliveryMethod === 'delivery' &&
      !customer.deliveryAddress.trim() &&
      'a morada de entrega',
  ].filter((field): field is string => Boolean(field));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
  };

  const handleClear = () => {
    clearCart();
    setHasSent(false);
  };

  return (
    <Cart
      lines={lines}
      customer={customer}
      totalCents={orderTotalCents(lines)}
      missingFields={missingFields}
      isMessageLong={whatsAppUrl.length > MAX_RELIABLE_URL_LENGTH}
      hasSent={hasSent}
      copyStatus={copyStatus}
      onItemChange={updateItem}
      onItemRemove={removeItem}
      onCustomerChange={updateCustomer}
      whatsAppUrl={whatsAppUrl}
      onSend={() => setHasSent(true)}
      onCopy={handleCopy}
      onClear={handleClear}
      onKeep={() => setHasSent(false)}
    />
  );
};

export default CartContainer;
