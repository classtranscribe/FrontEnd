/* eslint-disable no-script-url -- these tests deliberately pass javascript: URLs to verify they are rejected */
import redirect from './redirect';

describe('redirect', () => {
  beforeEach(() => {
    localStorage.clear();
    // Mock window.location
    delete window.location;
    window.location = {
      href: 'http://localhost:3000/test',
      origin: 'http://localhost:3000',
    };
  });

  describe('saveRedirectURI', () => {
    it('stores URI to localStorage with default value', () => {
      redirect.saveRedirectURI();
      expect(localStorage.getItem('redirect_uri')).toBe('http://localhost:3000/test');
    });

    it('stores custom URI to localStorage', () => {
      redirect.saveRedirectURI('http://example.com/custom');
      expect(localStorage.getItem('redirect_uri')).toBe('http://example.com/custom');
    });
  });

  describe('getRedirectURI', () => {
    it('returns stored URI from localStorage', () => {
      localStorage.setItem('redirect_uri', 'http://example.com/stored');
      expect(redirect.getRedirectURI()).toBe('http://example.com/stored');
    });

    it('returns window.location.origin when no URI is stored', () => {
      expect(redirect.getRedirectURI()).toBe('http://localhost:3000');
    });
  });

  describe('clear', () => {
    it('removes the redirect URI from localStorage', () => {
      redirect.saveRedirectURI('http://example.com/test');
      expect(localStorage.getItem('redirect_uri')).toBe('http://example.com/test');

      redirect.clear();
      expect(localStorage.getItem('redirect_uri')).toBeNull();
    });
  });

  describe('REDIRECT_URI_KEY', () => {
    it('has correct key value', () => {
      expect(redirect.REDIRECT_URI_KEY).toBe('redirect_uri');
    });
  });
  describe('safeRedirectURL', () => {
    it.each([
      ['/offering/123?tab=1#x', '/offering/123?tab=1#x'],
      ['http://localhost:3000/video?id=5', '/video?id=5'],
      ['  /search  ', '/search'],
    ])('keeps same-origin target %p', (input, expected) => {
      expect(redirect.safeRedirectURL(input)).toBe(expected);
    });

    it.each([
      'https://evil.example/phish',
      '//evil.example/phish',
      '/\\evil.example',
      '\\\\evil.example',
      'javascript:alert(1)',
      ' JaVaScRiPt:alert(1)',
      'java\tscript:alert(1)',
      'data:text/html,<script>alert(1)</script>',
      'http://localhost:3001/',
      '/..//evil.example',
      'http://localhost:3000//evil.example/x',
      '//localhost:3000//evil.example',
      '',
      undefined,
      null,
      42,
    ])('rejects unsafe target %p', (input) => {
      expect(redirect.safeRedirectURL(input)).toBe('/');
    });

    it('uses the provided fallback', () => {
      expect(redirect.safeRedirectURL('https://evil.example', '/home')).toBe('/home');
    });

    it('still works when window.location has no origin', () => {
      window.location = '';
      expect(redirect.safeRedirectURL('/custom')).toBe('/custom');
      expect(redirect.safeRedirectURL('https://evil.example')).toBe('/');
      expect(redirect.safeRedirectURL('javascript:alert(1)')).toBe('/');
    });
  });
});
