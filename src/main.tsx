import { createRoot } from 'react-dom/client';
import { App } from './App';
import { applyTheme, getTheme } from './design/theme';
import './design/tokens.css';
import './design/components.css';
import './styles.css';

applyTheme(getTheme());
createRoot(document.getElementById('root')!).render(<App />);
