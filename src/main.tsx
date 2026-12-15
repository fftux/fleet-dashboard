import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// PatternFly base styles (fonts, colors, layout tokens)
import '@patternfly/react-core/dist/styles/base.css';
import { BrowserRouter } from 'react-router';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
