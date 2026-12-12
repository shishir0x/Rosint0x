import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

if (window.location.hostname === 'www.rosint.dev') {
  const canonical = new URL(window.location.href);
  canonical.hostname = 'rosint.dev';
  window.location.replace(canonical.href);
} else {
  if (import.meta.env.PROD && !/^\/(admin|removal)(\/|$)/.test(window.location.pathname)) {
    import('@vercel/analytics').then(({ inject }) => inject()).catch(() => {});
  }
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
