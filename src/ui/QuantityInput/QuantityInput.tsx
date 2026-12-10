import { Minus, Plus } from 'lucide-react';

interface QuantityInputProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
}

const MAX_QUANTITY = 999;

const clamp = (value: number) =>
  Math.min(MAX_QUANTITY, Math.max(1, Math.round(value) || 1));

const QuantityInput = ({ value, onChange, label }: QuantityInputProps) => (
  <div className="inline-flex h-10 items-center border border-line bg-white">
    <button
      type="button"
      aria-label={`Diminuir ${label}`}
      className="flex h-full w-9 items-center justify-center text-muted hover:text-ink disabled:opacity-30"
      disabled={value <= 1}
      onClick={() => onChange(clamp(value - 1))}
    >
      <Minus size={14} />
    </button>
    <input
      type="number"
      inputMode="numeric"
      min={1}
      max={MAX_QUANTITY}
      aria-label={label}
      value={value}
      onChange={(event) => onChange(clamp(Number(event.target.value)))}
      className="h-full w-12 [appearance:textfield] border-x border-line text-center text-sm outline-none [&::-webkit-inner-spin-button]:appearance-none"
    />
    <button
      type="button"
      aria-label={`Aumentar ${label}`}
      className="flex h-full w-9 items-center justify-center text-muted hover:text-ink"
      onClick={() => onChange(clamp(value + 1))}
    >
      <Plus size={14} />
    </button>
  </div>
);

export default QuantityInput;
