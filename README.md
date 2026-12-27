# SysCan Inc. website (version 2)

The pages and content of siman.ca (without the products), under the SysCan brand. React, Vite, React Router, Tailwind CSS.

```bash
npm install
npm run dev      # local development
npm run build    # output in dist/
```

## Where to edit

| What | File |
| --- | --- |
| Email, phones, menu, footer links | `src/lib/site.js` |
| Text of every page | `src/content/pages.json` |
| Home hero slides | `src/components/blocks/Hero.jsx` |
| Before/after figures | `src/components/blocks/Impact.jsx` |
| Colours and theme | `src/index.css` |
| Page layout styles | `src/content.css` |

Hosting must serve `index.html` for unknown paths so direct links work.

## Check before launch

- Location says "Ontario", copied from siman.ca.
- Legal pages were renamed from Siman Tech to SysCan Inc.; have them reviewed, including the "Last updated" date.
- The same text on two sites can hurt search ranking; rewrite key pages before launch.
- Forms open the visitor's email app. They do not submit to a server.
# syscan
