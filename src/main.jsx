// No StrictMode: double-invoked effects fight Three.js/ScrollTrigger setup on
// an animation-heavy page; all effects here clean up properly regardless.
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Debug/probe namespace — must exist before any component effect runs
// (child effects fire before App's).
window.__lumiere = window.__lumiere || {}

createRoot(document.getElementById('root')).render(<App />)
