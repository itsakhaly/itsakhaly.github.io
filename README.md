# itsakhaly portfolio

Personal portfolio of **Ali Khamis Ali** (Akhaly), live at **https://itsakhaly.github.io**.

A single-page site in dark navy frosted glass:

- a lit 3D globe with a modelled airliner flying the Zanzibar to Kuala Lumpur great-circle route, towing an n8n-style workflow (Business, Data, AI)
- draggable glass strength bubbles that show what each combination creates
- experience with certificates, projects (including a readable 3D thesis book and the EGX poster), tools, skills, education and contact

## Digital business card

`card/` is a stand-alone page at https://itsakhaly.github.io/card/ (tab name "itsakhaly card"), opened by the QR code and the NFC chip on the printed card. Its front shows an airliner climbing past a control tower on a half globe, as on the printed card. The card flips on tap to show its back, and it offers one-tap **Save contact** (`card/ali-khamis-ali.vcf`), call, WhatsApp, email, LinkedIn, portfolio and CV, a full-screen QR code (`/card/#qr`), and share and copy-link buttons. It installs as a Home screen app (`manifest.webmanifest`) and works offline (`sw.js`). It is hand-written HTML and is not touched by the build.

## Project layout

```
src/                      source files: edit these
  index.html              page markup with {{placeholders}}
  partials/projects.html  project cards
  css/site.css            styles, grouped by section
  js/main.js              three.js scene and strength bubbles
  js/globe.js             globe, airliner and n8n workflow (inlined into main.js)
  js/bubble-shader.js     glass bubble material (inlined into main.js)
  js/ui.js                lightbox, certificates, thesis reader, navigation
  data/tools.json         tools, groups and skills
  data/*-icons.json       brand logo SVGs
  data/land.json          globe land points (Tanzania and Malaysia highlighted)

build.py                  builds the served files below
index.html, 404.html      pages served by GitHub Pages
assets/css, assets/js     built styles and scripts (minified)
assets/fonts              self-hosted Inter and Instrument Serif (Latin)
assets/vendor             three.js r160 (minified), self-hosted
assets/...                images, certificates, thesis pages, CV, icons
robots.txt, sitemap.xml, site.webmanifest
```

## Build

```
npm install        # once: installs esbuild for minifying
npm run build      # or: python3 build.py
```

The build fills in projects, tools and skills, inlines the globe and shader code, minifies CSS and JS (when esbuild is installed), and adds a content hash to the CSS and JS links so visitors always get the latest version. Commit the built files together with the sources; GitHub Pages serves the repository root.

## Privacy

Birth details on certificates are blurred, the student ID is removed from the thesis pages and cover, and a project partner's email is removed from the EGX poster.

## Rights

The source code is MIT licensed. Personal content (text, CV, certificates, thesis pages, photos and the EGX poster) belongs to Ali Khamis Ali and is not licensed for reuse. See LICENSE. To report a security or privacy issue, see SECURITY.md.
