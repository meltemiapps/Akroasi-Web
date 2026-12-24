import './styles/app.css';
import { start } from './ui/app.js';

// Offline use, installing and the media keys need a secure page.
if (location.protocol === 'http:' && location.hostname === 'akroasi.online') location.replace(location.href.replace('http:', 'https:'));
else {
  start().catch((e) => { console.error(e); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
