import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { review, cases, pathOf, pages, titleFor } from './content';
const mount = document.getElementById('app');
let root, previous;
function navigate() {
  let [path, anchor = ''] = review
    ? (location.hash.slice(1) || '/').split('#')
    : [location.pathname.replace(/index\.html$/, ''), location.hash.slice(1)];
  if (path === '/' && cases.some((p) => p.slug === anchor)) {
    location.replace(pathOf(anchor));
    return;
  }
  if (path === '/' && anchor === 'experience') {
    location.replace('/about/#experience');
    return;
  }
  if (!pages[path]) path = '/';
  const tree = <App key={path} route={path} anchor={anchor} />;
  if (!root && !review) root = hydrateRoot(mount, tree);
  else {
    if (previous !== path) window.scrollTo(0, 0);
    document.title = titleFor(path);
    root ??= createRoot(mount);
    root.render(tree);
  }
  previous = path;
}
navigate();
window.addEventListener('hashchange', navigate);
