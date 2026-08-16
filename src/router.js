export class Router {
  constructor() {
    this.routes = new Map();
    this.currentRoute = null;
    this.params = {};
    window.addEventListener('hashchange', () => this.resolve());
  }

  on(pattern, handler) {
    this.routes.set(pattern, handler);
    return this;
  }

  resolve() {
    const hash = window.location.hash.slice(1) || '/';
    
    for (const [pattern, handler] of this.routes) {
      const match = this.matchRoute(pattern, hash);
      if (match) {
        this.currentRoute = pattern;
        this.params = match.params;
        handler(match.params);
        return;
      }
    }
    
    // Default to home
    const homeHandler = this.routes.get('/');
    if (homeHandler) homeHandler({});
  }

  matchRoute(pattern, hash) {
    const patternParts = pattern.split('/');
    const hashParts = hash.split('/');
    
    if (patternParts.length !== hashParts.length) return null;
    
    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        params[patternParts[i].slice(1)] = hashParts[i];
      } else if (patternParts[i] !== hashParts[i]) {
        return null;
      }
    }
    return { params };
  }

  navigate(path) {
    window.location.hash = path;
  }
}

export const router = new Router();
