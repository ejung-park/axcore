import { StrictMode } from 'react' //개발모드
import { createRoot } from 'react-dom/client'

import './styles/index.css'
import './lib/i18n'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
