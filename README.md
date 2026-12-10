# Multimarcas

Catálogo público dos produtos cosméticos profissionais revendidos pela Multimarcas (Seia). O profissional monta um pedido de encomenda no carrinho e envia-o por WhatsApp; não há compras no site. Vocabulário em [GLOSSARY.md](GLOSSARY.md), decisões em [docs/adr](docs/adr).

## Comandos

```bash
yarn dev          # servidor de desenvolvimento
yarn test         # testes (mensagem de WhatsApp, pesquisa, validação do catálogo)
yarn lint         # ESLint + typecheck
yarn build        # build de produção em dist/
yarn catalogue    # regenera src/data/catalogue.json e as imagens a partir das tabelas de preços
```

`yarn catalogue` precisa do `poppler` instalado (`pdftotext`, `pdftoppm`).

## Catálogo

- As tabelas de preços em PDF estão em `data/source/`; a configuração de cada marca (ficheiro, colunas, correções de nomes, regras de categoria) está em `scripts/catalogue/brands.config.ts`.
- Tabelas em formato de folha de cálculo são extraídas automaticamente; catálogos paginados (como a Schwarzkopf) são transcritos à mão para `data/manual/<marca>.json`.
- Depois de correr `yarn catalogue`, rever o diff de `src/data/catalogue.json` e correr `yarn test`.
