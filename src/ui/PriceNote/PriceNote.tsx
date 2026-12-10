import type { Brand } from '../../types/catalogue.types';

interface PriceNoteProps {
  priceTableYear?: number;
  priceType?: Brand['priceType'];
  mentionsRecommendedRetail?: boolean;
}

const PriceNote = ({
  priceTableYear,
  priceType,
  mentionsRecommendedRetail = false,
}: PriceNoteProps) => (
  <p className="text-xs text-muted">
    {priceType === 'recommendedRetail'
      ? 'Preços de venda recomendados (PVR), sujeitos a confirmação'
      : 'Preços de referência sem IVA, sujeitos a confirmação'}
    {priceTableYear ? ` · Tabela de preços ${priceTableYear}` : ''}.
    {mentionsRecommendedRetail &&
      ' Os preços assinalados com PVR são preços de venda recomendados.'}
  </p>
);

export default PriceNote;
