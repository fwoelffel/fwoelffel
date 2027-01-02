# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and tech leads who land on fwoelffel.me (from a CV, a LinkedIn message, a GitHub profile). In about ten seconds they need to know who Frédéric is (senior software engineer, backend architecture and agentic tooling in TypeScript / Node.js, health, finance and industry, Strasbourg or remote) and reach LinkedIn or GitHub. Secondary: peers and curious visitors who enjoy the side work.

## Product Purpose

Own the domain and point visitors to Frédéric's profiles. Success: a recruiter identifies the role, focus and domains at a glance and clicks through to LinkedIn or GitHub. Side work hangs off the landing as appendices (`/appendices`), each one click further: A, ManyClaudes, a shipped open-source macOS app, proof of work outside the main stack; B, Mileage, an open-source page that counts his training from Strava in absurd units, a playful extra hosted on its own; C, the site's graphic assets (logo, link previews) to view, download or link to; D, Human in the loop, an open-source browser game about working with an AI, a playful extra hosted on its own; E, Constellation, an open-source web app that draws goals as a night sky, proof of work in TypeScript; F, Memento Mori, an open-source web app that builds a life in weeks with 3D bricks, proof of work in WebGL.

## Positioning

A personal homepage that is sober and professional first, with hand-built appendices as proof of front-end craft.

## Capabilities and Constraints

- Static Astro site, no UI framework, no client-side dependency, JavaScript of a few kB (see CLAUDE.md for the full rules).
- Content is limited to what `src/config.ts` holds: name, role, focus (with the stack), domains, city, remote, LinkedIn and GitHub links. No bio, no email, no employer for now.
- Site copy in English only (international audience, no translation). Works without JavaScript. Phone and desktop equally.

## Brand Commitments

- Name: Frédéric Woelffel; domain fwoelffel.me.
- Self-hosted fonts only, Phosphor icons, no third-party request at runtime.

## Evidence on Hand

Live GitHub avatar (account id in `src/config.ts`), LinkedIn and GitHub URLs. ManyClaudes (https://github.com/fwoelffel/ManyClaudes): its README is the only source for what the site says about it. Constellation (https://github.com/fwoelffel/constellation): its repository is the only source, and it has no users or figures to quote. Human in the loop (https://github.com/fwoelffel/human-in-the-loop), Mileage (https://github.com/fwoelffel/mileage) and Memento Mori (https://github.com/fwoelffel/memento-mori): the same. The focus (backend architecture) and domains (health, finance, industry) come from his LinkedIn profile (experience at IRCAD, IHU Strasbourg, Mansa, Mercateam), without naming employers on the site. No testimonials, other projects, bio or metrics: never invent them.

## Product Principles

- Ten-second clarity for a recruiter beats everything else.
- Say less: only facts that are true and already confirmed.
- The playful part is an invitation, never an obstacle to the professional part.
- Light, fast, accessible, static.

## Accessibility & Inclusion

WCAG 2.2 AA; reduced motion and color scheme honoured; 44 px touch targets; never block zoom.
