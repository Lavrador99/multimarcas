import type { Brand } from '../../types/catalogue.types';

interface PriceTypeBadgeProps {
  priceType: Brand['priceType'];
}

const PriceTypeBadge = ({ priceType }: PriceTypeBadgeProps) =>
  priceType === 'recommendedRetail' ? (
    <abbr
      title="Preço de venda recomendado"
      className="ml-1 border border-line px-1 text-[0.6rem] font-normal tracking-wider text-muted no-underline"
    >
      PVR
    </abbr>
  ) : null;

export default PriceTypeBadge;
