// Tailwind is compiled ahead of time (no CDN script on the live site).
// After changing classes in any page, rebuild with:
//   npx tailwindcss@3.4.17 -i assets/css/tailwind.input.css -o assets/css/tailwind.css --minify
module.exports = {
  content: [
    './*.html',
    './_includes/**/*.html',
    './_layouts/**/*.html',
    './_posts/**/*.html',
    './script.js',
  ],
  theme: { extend: {} },
  plugins: [],
};
