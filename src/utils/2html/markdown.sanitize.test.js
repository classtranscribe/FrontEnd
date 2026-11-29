import katex from 'katex';
import { markdown2Html } from './markdown';

// showdown-katex cannot run in jsdom (see markdown.test.js); replace it with a no-op extension.
jest.mock('showdown-katex', () => () => []);

describe('markdown2Html sanitization', () => {
  it('still renders ordinary markdown', () => {
    const out = markdown2Html('**bold** and [link](https://example.com)\n\n| a | b |\n|---|---|\n| 1 | 2 |');
    expect(out).toContain('<strong>bold</strong>');
    expect(out).toContain('<a href="https://example.com">link</a>');
    expect(out).toContain('<table');
  });

  it('keeps images including data URIs', () => {
    const out = markdown2Html('![alt](data:image/png;base64,AAAA)');
    expect(out).toContain('<img');
    expect(out).toContain('src="data:image/png;base64,AAAA"');
  });

  it('strips script tags and event handlers from raw HTML', () => {
    const out = markdown2Html('hi <script>alert(1)</script><img src=x onerror="alert(1)"><b onclick="alert(1)">x</b>');
    expect(out).not.toMatch(/<script/i);
    expect(out).not.toMatch(/onerror/i);
    expect(out).not.toMatch(/onclick/i);
  });

  it('strips javascript: links', () => {
    const out = markdown2Html('[click](javascript:alert(1)) <a href="javascript:alert(1)">x</a>');
    expect(out).not.toMatch(/javascript:/i);
  });

  it('keeps the custom <latex> tag used by the PDF/LaTeX export builders', () => {
    const out = markdown2Html('Area is <latex>\\frac{a}{b}</latex> units');
    expect(out).toContain('<latex>\\frac{a}{b}</latex>');
  });

  it('keeps KaTeX HTML and MathML output, including the TeX annotation', () => {
    const rendered = katex.renderToString('x^2', { throwOnError: false });
    const out = markdown2Html(rendered);
    expect(out).toContain('class="katex"');
    expect(out).toContain('<semantics>');
    expect(out).toMatch(/<annotation encoding="application\/x-tex">x\^2<\/annotation>/);
  });

  it('removes forms', () => {
    const out = markdown2Html('<form action="https://evil.example"><input type="password"></form>');
    expect(out).not.toMatch(/<form/i);
  });
});
