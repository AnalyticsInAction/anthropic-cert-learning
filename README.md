# Anthropic Certification Learning

A mobile-first proof of concept for preparing for the Claude Certified Architect - Foundations (CCAR-F) exam through atomic lessons, immediate retrieval, scenario practice, voice-session packets, and local spaced review.

## Live site

The GitHub Pages site is published at:

https://analyticsinaction.github.io/anthropic-cert-learning/

## Local development

```powershell
pnpm install
pnpm dev
```

Run the complete validation suite with:

```powershell
pnpm test:all
```

## Content model

- `content/curriculum.json` contains the exam metadata, sources, and 16 atomic lessons.
- `content/packets.json` composes the atoms into four voice-friendly learning sessions.
- `content/assessments.json` contains an original baseline and integrated scenario assessment.
- Published packet JSON is available at `/packets/{packet-id}.json`.
- The published catalogue is available at `/data/catalog.json`.

## Important notice

This is an independent educational project. It is not affiliated with, endorsed by, or sponsored by Anthropic. Claude and related marks belong to their respective owners. The learning material and practice questions in this repository are original and cite public vendor documentation; the official exam guide is linked rather than republished. Do not add recalled, copied, or confidential exam questions.

No license is granted for reuse of this proof-of-concept content or code.
