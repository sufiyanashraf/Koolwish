import { router } from './router.js';
import { renderHome } from './pages/home.js';
import { renderCreator } from './pages/creator.js';
import { renderWish } from './pages/wish.js';
import { renderShare } from './pages/share.js';
import { initAuth, onAuthChange } from './firebase/auth.js';

const app = document.getElementById('app');

function transition(renderFn, params = {}) {
  app.classList.add('page-exit');
  setTimeout(() => {
    app.innerHTML = '';
    renderFn(app, params);
    app.classList.remove('page-exit');
    app.classList.add('page-enter');
    setTimeout(() => app.classList.remove('page-enter'), 500);
    window.scrollTo(0, 0);
  }, 300);
}

router
  .on('/', () => transition(renderHome))
  .on('/create', () => transition(renderCreator))
  .on('/create/:type', (params) => transition(renderCreator, params))
  .on('/wish/:id', (params) => transition(renderWish, params))
  .on('/share/:id', (params) => transition(renderShare, params));

// Initialize
initAuth();
router.resolve();
