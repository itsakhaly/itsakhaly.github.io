# itsakhaly portfolio

Personal portfolio of **Ali Khamis Ali** (Akhaly), live at **https://itsakhaly.github.io**.

A single-page site in dark navy frosted glass: a 3D globe towing an n8n-style workflow, draggable strength bubbles, experience, projects (including a readable 3D thesis book), tools, skills, education and contact.

## Project layout

```
src/                     source files (edit these)
  index.html             page markup with {{placeholders}}
  partials/projects.html project cards
  css/site.css           all styles, grouped by section
  js/main.js             three.js scene: globe, towed workflow, strength bubbles
  js/globe.js            globe, plane and n8n workflow (inlined into main.js at build)
  js/bubble-shader.js    glass bubble material (inlined into main.js at build)
  js/ui.js               lightbox, certificates, thesis reader, navigation
  data/tools.json        tools, groups and skills lists
  data/*-icons.json      brand logo SVGs
  data/land.json         globe land points (Tanzania and Malaysia highlighted)
build.py                 builds the served files below

index.html               built page (served)
assets/css, assets/js    built styles and scripts (served)
assets/vendor            three.js, self-hosted for fast loading
assets/covers, thesis,   images, certificates and CV
certificates, icons
```

## Build

```
python3 build.py
```

Requires Python 3 only. The build fills in projects, tools and skills, inlines the globe and shader code, and adds a short content hash to CSS and JS links so visitors always get the latest version. Commit the built files together with the sources; GitHub Pages serves the repository root.

## Privacy

Birth details on certificates are blurred, and the student ID is removed from the thesis pages and cover.
