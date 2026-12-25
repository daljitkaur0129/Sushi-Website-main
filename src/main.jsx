import { createRoot } from 'react-dom/client'
import '@fontsource/dela-gothic-one/latin-400.css'
import '@fontsource/zen-kaku-gothic-new/latin-400.css'
import '@fontsource/zen-kaku-gothic-new/latin-500.css'
import '@fontsource/zen-kaku-gothic-new/latin-700.css'
import './style.css'
import App from './App.jsx'
// The 3D signs are painted with the same letters as the page, so they wait for the font
Promise.race([document.fonts.load('40px "Dela Gothic One"', 'Aa日本食寿司'), new Promise((r) => setTimeout(r, 2500))]).finally(() => createRoot(document.getElementById('root')).render(<App />))
