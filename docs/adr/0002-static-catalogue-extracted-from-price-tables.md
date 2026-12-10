# Static catalogue extracted from the Price Table PDFs, no backend

The catalogue is a set of JSON files (one per Brand) committed to the repo, produced by extraction scripts that read each Brand's Price Table PDF and are then reviewed by hand. The site is static, with no backend, CMS or database, and Order Requests leave only as a prefilled WhatsApp message to the owner. This keeps hosting free and the site maintenance-free, at the cost of the owner not editing products alone: a new Price Table means re-running its extractor and publishing.

## Considered Options

- **Google Sheet maintained by the owner, read by the site**: rejected for now because the 68 PDFs have heterogeneous formats and must be normalised anyway; it remains the natural next step if the owner wants to edit alone.
- **Headless CMS**: rejected as cost and setup out of proportion to the catalogue.

## Consequences

- Source PDFs live in `data/source/`, outside the site bundle; extractors are per Price Table format, not per Brand.
- Resale prices are always shown as a reference "sujeito a confirmação", with the Price Table year.
