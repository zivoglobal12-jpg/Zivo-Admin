import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { CourierApp } from './pages/CourierApp.tsx'

// /courier is the development courier app; it never loads the admin shell.
const isCourier = window.location.pathname.startsWith('/courier')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isCourier ? <CourierApp /> : <App />}
  </StrictMode>,
)
