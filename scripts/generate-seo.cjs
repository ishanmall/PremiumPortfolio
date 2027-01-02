const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://portfolio-b1973.web.app';
const PROFILE_IMG = `${SITE_URL}/isha.ndisha_1785611777_3954320607764516452_77465641188.webp`;
const appSrc = fs.readFileSync(path.join('src', 'App.jsx'), 'utf8');

const extractConst = (name) => {
  const m = appSrc.match(new RegExp(`const ${name} = (\\[[\\s\\S]*?\\r?\\n\\]);`));
  if (!m) throw new Error(`Could not extract ${name} from src/App.jsx`);
  return new Function(`return ${m[1]};`)();
};

const PROJECTS = extractConst('PROJECTS');
const WIP_PROJECTS = extractConst('WIP_PROJECTS');
const today = new Date().toISOString().split('T')[0];

// 1. public/robots.txt (Allow Google, Bing & all AI crawlers)
const robotsTxt = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: CCBot
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
# AI Discovery: ${SITE_URL}/llms.txt
`;
fs.writeFileSync(path.join('public', 'robots.txt'), robotsTxt, 'utf8');

// 2. public/sitemap.xml
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${SITE_URL}/?card=1</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${SITE_URL}/llms.txt</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`;
fs.writeFileSync(path.join('public', 'sitemap.xml'), sitemapXml, 'utf8');

// 3. public/llms.txt (Standard AI / LLM discovery file for ChatGPT, Claude, Perplexity, Gemini)
const cats = ['Android', '3D Simulators', 'Websites', 'Website Games', 'Extensions'];
const llmsSections = cats.map((cat) => {
  const list = PROJECTS.filter((p) => p[1] === cat);
  if (!list.length) return '';
  return `## ${cat} (${list.length})\n` + list.map(([name, , , , url, desc, , stack]) =>
    `- **${name}**: ${desc} | Stack: ${(stack || []).join(', ')} | URL: ${url}`
  ).join('\n');
}).filter(Boolean).join('\n\n');

const wipLines = WIP_PROJECTS.map(([name, stack, url]) => `- **${name}** (${stack}): ${url}`).join('\n');

const llmsTxt = `# Ishan Mall — Android Developer & 3D Web Software Engineer

> Official portfolio and project index of Ishan Mall, B.Tech Computer Science & Engineering student at Institute of Technology & Management (ITM), GIDA, Gorakhpur (AKTU, 2024–2027).

- **Website**: ${SITE_URL}/
- **Digital Resume Card**: ${SITE_URL}/?card=1
- **Email**: ishanmall789@gmail.com
- **Location**: Gorakhpur, Uttar Pradesh, India
- **Google Play Store**: https://play.google.com/store/apps/dev?id=4926136840256493221
- **GitHub**: https://github.com/ishanmall
- **LinkedIn**: https://www.linkedin.com/in/ishan-mall-4b20ab296/
- **Credly**: https://www.credly.com/users/ishan-mall/
- **YouTube**: https://www.youtube.com/@ishanmall9527

${llmsSections}

## In The Lab (Work in Progress)
${wipLines}

## Certifications & Training
- **NASA (ARSET & Open Science)**: 7 certifications in Remote Sensing, Air Quality Applications, Hyperspectral Data, Sustainable Earth Science, and NASA Open Science 101.
- **ISRO / IIRS**: 13 specialized courses in AI/ML for Geodata Analysis & Hydroinformatics, GIS & GNSS, Microwave & Hyperspectral Remote Sensing, NISAR Applications, Tropical Cyclone Forecasting, and Planetary Raman Spectroscopy.
- **Android & AI**: Android App Development with AI, YUVA AI for All, Operating Systems Basics.
`;
fs.writeFileSync(path.join('public', 'llms.txt'), llmsTxt, 'utf8');

// 4. Inject static SEO meta, JSON-LD for all projects, and <noscript> crawlable index into index.html
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Ishan Mall — Android Developer & 3D Web Portfolio',
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Ishan Mall',
      alternateName: ['Ishan Mall Gorakhpur', 'Ishan Mall Developer'],
      url: `${SITE_URL}/`,
      image: PROFILE_IMG,
      email: 'mailto:ishanmall789@gmail.com',
      jobTitle: 'Android Developer & 3D Web Software Engineer',
      address: { '@type': 'PostalAddress', addressLocality: 'Gorakhpur', addressRegion: 'Uttar Pradesh', addressCountry: 'IN' },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Institute of Technology & Management, GIDA, Gorakhpur (AKTU)' },
      sameAs: [
        'https://play.google.com/store/apps/dev?id=4926136840256493221',
        'https://github.com/ishanmall',
        'https://www.linkedin.com/in/ishan-mall-4b20ab296/',
        'https://www.youtube.com/@ishanmall9527',
        'https://www.credly.com/users/ishan-mall/',
      ],
    },
    {
      '@type': 'ItemList',
      '@id': `${SITE_URL}/#projects`,
      name: `Ishan Mall — ${PROJECTS.length} Live Projects`,
      numberOfItems: PROJECTS.length,
      itemListElement: PROJECTS.map(([name, cat, , , url, desc, , stack], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': cat === 'Android' ? 'MobileApplication' : cat === 'Extensions' ? 'SoftwareApplication' : 'WebApplication',
          name,
          applicationCategory: cat,
          description: desc,
          url,
          keywords: (stack || []).join(', '),
          author: { '@id': `${SITE_URL}/#person` },
        },
      })),
    },
  ],
};

const allNames = PROJECTS.map((p) => p[0]).join(', ');
const seoHeadBlock = `<!-- AUTO-SEO-START -->
    <meta name="description" content="Official portfolio of Ishan Mall (Gorakhpur, AKTU) — Android Developer &amp; 3D Web Software Engineer. Explore ${PROJECTS.length}+ live Android apps, 3D WebGL simulators, websites, 3D games, Chrome extensions, and NASA/ISRO certifications." />
    <meta name="keywords" content="Ishan Mall, Ishan Mall Gorakhpur, Ishan Mall Android Developer, Ishan Mall Portfolio, ${allNames}" />
    <meta name="author" content="Ishan Mall" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${SITE_URL}/" />
    <meta property="og:type" content="profile" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:title" content="Ishan Mall — Android Developer, 3D WebGL Engineer &amp; ${PROJECTS.length}+ Projects" />
    <meta property="og:description" content="Explore ${PROJECTS.length}+ live Android apps, 3D WebGL simulators, 3D web games, Chrome extensions, and NASA/ISRO certifications by Ishan Mall." />
    <meta property="og:image" content="${PROFILE_IMG}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Ishan Mall — Android Developer &amp; 3D Web Portfolio" />
    <meta name="twitter:description" content="${PROJECTS.length}+ live Android apps, 3D simulators, web games, and extensions by Ishan Mall." />
    <meta name="twitter:image" content="${PROFILE_IMG}" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
    <!-- AUTO-SEO-END -->`;

const noscriptBlock = `<!-- AUTO-NOSCRIPT-START -->
    <noscript>
      <main style="font-family:system-ui,sans-serif;max-width:900px;margin:2rem auto;padding:1rem;line-height:1.6">
        <h1>Ishan Mall — Android Developer &amp; 3D Web Software Engineer</h1>
        <p>B.Tech CSE (2024–2027), Institute of Technology &amp; Management, GIDA, Gorakhpur (AKTU). Contact: <a href="mailto:ishanmall789@gmail.com">ishanmall789@gmail.com</a></p>
        <h2>All ${PROJECTS.length} Live Projects</h2>
        <ul>
          ${PROJECTS.map(([name, cat, , , url, desc]) => `<li><a href="${url}"><strong>${name}</strong></a> (${cat}) — ${desc}</li>`).join('\n          ')}
        </ul>
      </main>
    </noscript>
    <!-- AUTO-NOSCRIPT-END -->`;

let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(/<!-- AUTO-SEO-START -->[\s\S]*?<!-- AUTO-SEO-END -->\s*/g, '');
html = html.replace(/<!-- AUTO-NOSCRIPT-START -->[\s\S]*?<!-- AUTO-NOSCRIPT-END -->\s*/g, '');
html = html.replace('</head>', `  ${seoHeadBlock}\n  </head>`);
html = html.replace('</body>', `  ${noscriptBlock}\n  </body>`);
fs.writeFileSync('index.html', html, 'utf8');

console.log(`SEO generated for ${PROJECTS.length} projects (robots.txt, sitemap.xml, llms.txt, index.html).`);
