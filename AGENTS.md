# Repo Guide

## Structure
- index.html: live site source
- index.md: Markdown version of the homepage for `Accept: text/markdown`
- llms.txt: agent-readable summary
- sitemap.xml: public URLs
- Karl_Gourgue_Resume.pdf: resume
- og-image.png: social card
- middleware.js: Markdown content negotiation on Vercel
- docs/: specs, learnings, patterns, roadmap

## Scripts
- Local preview: `python3 -m http.server 8000`

## Code Style
- HTML: semantic, 2-space indent
- CSS: inline in `index.html`, CSS variables at top
- JS: minimal, vanilla
- Keep files under ~500 LOC
- Do not put Karl's email or phone in `llms.txt`, JSON-LD, or Markdown responses
