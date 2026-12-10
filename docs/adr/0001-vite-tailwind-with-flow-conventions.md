# Vite + Tailwind standalone app, following Flow's code conventions but not its stack

The site follows the development conventions of the Flow project (strict TypeScript, Yarn 1, PascalCase components as arrow functions with `interface XProps` and default export, Container/Presentation split, Context + throwing hook, `react-router-dom` v6 with lazy routes, Prettier `singleQuote`, ESLint flat config, English GLOSSARY with `_UI_` Portuguese labels). It deliberately does not reuse Flow's stack (Nx + Webpack + MUI 6 + `makeStyles`): it is a single standalone Vite app styled with Tailwind v4, because the owner asked for Tailwind and a small static catalogue does not justify an Nx workspace or a component framework.

## Consequences

- Don't "align" the styling with Flow by bringing in MUI, nor the build by moving to Nx/Webpack.
- Unlike Flow, the app has Vitest unit tests, limited to the WhatsApp message builder, search normalisation and catalogue data validation.
