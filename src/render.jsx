import { renderToString } from 'react-dom/server';
import { App } from './App';
import { pages, titleFor } from './content';
export { pages };
export function render(route) {
  const html = renderToString(<App route={route} />);
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0c0c0d">
<title>${titleFor(route)}</title>
<meta name="description" content="${pages[route][1].replaceAll('&', '&amp;')}">
<link rel="canonical" href="https://rachitchaudhary.com${route}">
<link rel="icon" href="/assets/rc.svg">
<link rel="stylesheet" href="/style.css">
<script defer src="/site.js"></script>
<script>
if(['rachitchaudhary.com','www.rachitchaudhary.com','rachit-chaudhary.github.io'].includes(location.hostname)){
window.dataLayer=window.dataLayer||[];
function gtag(){window.dataLayer.push(arguments)}
gtag('js',new Date());
gtag('config','G-WZ8VWTH8J9');
const tag=document.createElement('script');
tag.async=true;
tag.src='https://www.googletagmanager.com/gtag/js?id=G-WZ8VWTH8J9';
document.head.appendChild(tag)
}
</script>
</head><body><div id="app">${html}</div></body></html>\n`;
}
