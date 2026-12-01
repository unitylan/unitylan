// Tailwind is compiled ahead of time (no CDN script on the live site).
// After changing classes in any page, rebuild with:
//   npx tailwindcss@3.4.17 -i assets/css/tailwind.input.css -o assets/css/tailwind.css --minify
// and commit assets/css/tailwind.css. GitHub Pages doesn't run this step, so a class
// missing from the compiled file simply has no styles on the live site.
module.exports = {
  content: [
    './*.html',
    './_includes/**/*.html',
    './_layouts/**/*.html',
    './_posts/**/*.html',
    './script.js',
  ],
  theme: {
    extend: {
      fontFamily: {
        // Headings only; body text stays on the system stack. Font is self-hosted
        // (assets/fonts) so nothing loads from a third party before cookie consent.
        display: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Alias of the blue the site already uses, so components read as "brand".
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
    },
  },
  plugins: [],
};
