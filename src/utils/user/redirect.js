// Fallback origin used only when window.location has no origin (e.g. some test environments).
const PLACEHOLDER_ORIGIN = 'https://same-origin.invalid';

export default {
  REDIRECT_URI_KEY: 'redirect_uri',

  saveRedirectURI(redirect_uri = window.location.href) {
    localStorage.setItem(this.REDIRECT_URI_KEY, redirect_uri);
  },

  getRedirectURI() {
    return localStorage.getItem(this.REDIRECT_URI_KEY) || window.location.origin;
  },

  clear() {
    localStorage.removeItem(this.REDIRECT_URI_KEY);
  },

  /**
   * Return a same-origin relative URL (path + query + hash) that is safe to assign to window.location.
   * Anything that resolves to another origin or a non-http(s) scheme (e.g. `//evil.com`, `/\evil.com`,
   * `https://evil.com`, `javascript:...`, `data:...`) is replaced by `fallback`.
   * @param {*} url untrusted redirect target (e.g. from a query string or localStorage)
   * @param {String} fallback value returned when url is missing or unsafe
   * @returns {String}
   */
  safeRedirectURL(url, fallback = '/') {
    if (typeof url !== 'string') return fallback;
    const value = url.trim();
    if (!value) return fallback;

    const origin = (window.location && window.location.origin) || PLACEHOLDER_ORIGIN;
    let parsed;
    try {
      parsed = new URL(value, `${origin}/`);
    } catch (e) {
      return fallback;
    }
    if (parsed.origin !== origin || (parsed.protocol !== 'http:' && parsed.protocol !== 'https:')) {
      return fallback;
    }
    // A same-origin URL can still have a pathname starting with '//' (e.g. '/..//evil.com' or
    // 'https://this-site//evil.com'); returned as a relative URL that would be protocol-relative.
    if (parsed.pathname.startsWith('//')) {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  },
};
