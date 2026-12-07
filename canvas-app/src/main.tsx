import './seeds.css'
import './tokens/raw.css'
import './tokens/color.css'
import './tokens/type.css'
import './tokens/space.css'
import './tokens/shape.css'
import './tokens/motion.css'
import './tokens/layers.css'
import './shell.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
