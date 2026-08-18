import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './i18n' // Feature 10: Initialize i18next (EN + HI) before App renders
import App from './App.jsx'
import { Toaster } from "react-hot-toast";

<Toaster position="top-right" />

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Toaster position="top-right" />
  </StrictMode>,
)
