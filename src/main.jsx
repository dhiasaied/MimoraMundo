import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/unbounded'
import '@fontsource-variable/onest'
import '@fontsource/dm-mono/400.css'
import '@fontsource/dm-mono/500.css'
import './styles/site.css'
import App from './App'

// The ribbon in the 3D scene is drawn with these fonts, so they load before anything is painted.
const fonts = Promise.all([document.fonts.load('800 40px "Unbounded Variable"'), document.fonts.load('500 20px "DM Mono"')])
Promise.race([fonts, new Promise((r) => setTimeout(r, 3000))]).finally(() => {
  createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
})
