# Multimarcas

Public catalogue of the professional cosmetic products Multimarcas resells, where a professional builds an Order Request that is sent to the owner by WhatsApp. There is no purchase on the site: the owner accepts and handles every order outside it.

## Language

### Catalogue

**Brand**:
A manufacturer or product family whose Price Table Multimarcas resells (e.g. Schwarzkopf, Wahl, Descartáveis).
_UI_: Marca
_Avoid_: supplier, manufacturer

**Price Table**:
The document a Brand's prices come from, with the resale price of each Variant for a given year.
_UI_: Tabela de Preços
_Avoid_: catalogue (for the source document), price list

**Line**:
An optional grouping of Products inside a Brand (e.g. IGORA inside Schwarzkopf).
_UI_: Linha
_Avoid_: range, collection, series

**Category**:
A fixed, cross-Brand grouping of Products by kind of use (e.g. Coloração, Barbearia, Descartáveis e têxteis). Each Product has exactly one.
_UI_: Categoria
_Avoid_: type, section

**Product**:
An item of a Brand that a professional recognises by name, such as Igora Royal. It is never ordered directly: it is ordered through one of its Variants.
_UI_: Produto
_Avoid_: item, article

**Variant**:
The orderable unit of a Product, with its own size, shade or reference and its own resale price.
_UI_: Variante (shown as the size/shade, e.g. «60 ml»)
_Avoid_: SKU, option, product (when meaning the orderable unit)

**Resale price**:
The Variant's price as stated in its Brand's Price Table, shown as a reference that the owner confirms when handling the Order Request.
_UI_: Preço de revenda
_Avoid_: retail price, final price

**Recommended retail price**:
The price a Brand's Price Table gives as the suggested price to the public instead of a Resale price. Some Brands only publish this one, so their Variants show it, flagged, in place of a Resale price.
_UI_: PVR (preço de venda recomendado)
_Avoid_: PVP, retail price

### Ordering

**Professional**:
The salon owner, hairdresser, beautician or other beauty professional who browses the catalogue and sends an Order Request.
_UI_: Profissional / Cliente
_Avoid_: user, consumer, buyer

**Order Request**:
The list of Variants and quantities a Professional sends to the owner by WhatsApp. It is a request, not a purchase: price, stock and delivery are agreed afterwards outside the site.
_UI_: Pedido de encomenda
_Avoid_: order, purchase, checkout

**Cart**:
The Order Request the Professional is still building on the site, before sending it.
_UI_: Carrinho
_Avoid_: basket, bag
