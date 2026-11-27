export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    fontFamily: { sans: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'] },
    colors: { bg: 'var(--bg)', surface: 'var(--surface)', surface2: 'var(--surface-2)', ink: 'var(--text)',
      muted: 'var(--muted)', line: 'var(--border)', primary: 'var(--primary)', onprimary: 'var(--on-primary)',
      accent: 'var(--accent)', onaccent: 'var(--on-accent)', link: 'var(--link)', ok: 'var(--ok)',
      hero: 'var(--hero)', onhero: 'var(--on-hero)', foot: 'var(--foot)', onfoot: 'var(--on-foot)', gold: 'var(--gold)' },
  } },
}
