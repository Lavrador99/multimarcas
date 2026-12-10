import type { CategoryRule } from './brands.config';

export const GENERIC_CATEGORY_RULES: CategoryRule[] = [
  {
    pattern:
      /verniz|unhas?\b|\bnails?\b|gel uv|polygel|polish|acetona|\btips\b|lima\b|limas\b|cut[íi]cula|pestana|\blash|sobrancelha|henna|manicure|pedicure|alicate/i,
    category: 'unhas-pestanas',
  },
  {
    pattern:
      /depila|roll[ -]?on|cera (granulada|em discos|quente|tépida)|parafina/i,
    category: 'depilacao',
  },
  {
    pattern:
      /oxidante|oxigenada|peroxyde|revelador|descolor|desc\.|lighten|bleach/i,
    category: 'descoloracao-oxidantes',
  },
  {
    pattern: /barba|beard|barbe|shav|after shave|navalha|aftershave/i,
    category: 'barbearia',
  },
  {
    pattern:
      /secador|prancha|placa de alisamento|m[áa]quina|escova|\bpentes?\b|tesoura|ferro|\bmodelador\b|difusor|clipper|trimmer|vaporizador|esterilizador|aparelho|l[âa]mina|base de carga|carregador|cabeça|rolo|mola|pinça|trincha|pincel|pinceis|taça|expositor|mobili[áa]rio|cadeira|carro\b|lavatório|foil|papel alum/i,
    category: 'aparelhos-acessorios',
  },
  {
    pattern:
      /descart|toalha|avental|luva|capa\b|touca|lençol|celulose|algodão/i,
    category: 'descartaveis-texteis',
  },
  {
    pattern: /colora[çc][ãa]o|\btinta\b|semi[ -]?perm|espuma de cor/i,
    category: 'coloracao',
  },
  {
    pattern:
      /shampo|champô|condicionador|amaciador|m[áa]scara|ampola|s[ée]rum|tratamento|treatment|botox|queratina|keratin|t[óo]nico|leave[ -]?in|[óo]leo (capilar|de argan)|reconstru|hidrata|creme (de )?pentear/i,
    category: 'tratamento-cuidado',
  },
  {
    pattern: /shower|duche|gel de banho/i,
    category: 'estetica-pele',
  },
  {
    pattern: /colou?r|matiz|toner|tons\b/i,
    category: 'coloracao',
  },
  {
    pattern:
      /\bcera\b|wax|gel\b|laca|spray|mousse|espuma|pomada|pasta|fixa|styling|finaliz|permanente/i,
    category: 'styling',
  },
  {
    pattern:
      /corpo|rosto|facial|solar|spf|massagem|esfolia|exfolia|bronze|m[ãa]os|p[ée]s\b|ultra[ -]?sons|micelar|anti[ -]?celulite/i,
    category: 'estetica-pele',
  },
];
