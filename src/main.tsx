import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import App from './App';
import { CartProvider } from './contexts/CartContext';
import { CatalogueProvider } from './contexts/CatalogueContext';
import './index.css';

const app = (
  <CatalogueProvider>
    <CartProvider>
      <App />
    </CartProvider>
  </CatalogueProvider>
);

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    {import.meta.env.MODE === 'demo' ? (
      <HashRouter>{app}</HashRouter>
    ) : (
      <BrowserRouter>{app}</BrowserRouter>
    )}
  </StrictMode>,
);
