import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { pedirPersistencia } from './almacen'
import './index.css'

// Le pedimos al navegador que no borre los datos para hacer espacio.
pedirPersistencia()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
