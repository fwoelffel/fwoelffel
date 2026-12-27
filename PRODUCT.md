# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and tech leads who land on fwoelffel.me (from a CV, a LinkedIn message, a GitHub profile). In about ten seconds they need to know who Frédéric is (senior software engineer, backend architecture and agentic tooling in TypeScript / Node.js, health, finance and industry, Strasbourg or remote) and reach LinkedIn or GitHub. Secondary: peers and curious visitors who enjoy the holographic cards.

## Product Purpose

Own the domain and point visitors to Frédéric's profiles. Success: a recruiter identifies the role, focus and domains at a glance and clicks through to LinkedIn or GitHub. Side work hangs off the landing as appendices (`/appendices`), each one click further: A, the holographic trading cards (7 variants), a playful extra; B, ManyClaudes, a shipped open-source macOS app, proof of work outside the main stack; C, an astronomical clock of Strasbourg with the cathedral's green ray, a front-end drawing computed in the browser; D, his running over the last twelve months from Strava, counted in absurd units, a playful extra built from real data at build time; F, Human in the loop, an open-source browser game about working with an AI, a playful extra hosted on its own; G, Constellation, an open-source web app that draws goals as a night sky, proof of work in TypeScript.

## Positioning

A personal homepage that is sober and professional first, with a hand-built interactive card experience as proof of front-end craft.

## Capabilities and Constraints

- Static Astro site, no UI framework, no client-side dependency, JavaScript of a few kB (see CLAUDE.md for the full rules).
- Content is limited to what `site/src/config.ts` holds: name, role, focus (with the stack), domains, city, remote, tagline (stack and city), live GitHub avatar, LinkedIn and GitHub links. No bio, no email, no employer for now.
- Site copy in English only (international audience, no translation). Works without JavaScript. Phone and desktop equally.

## Brand Commitments

- Name: Frédéric Woelffel; domain fwoelffel.me.
- Self-hosted fonts only, Phosphor icons, live GitHub avatar as the only third-party request.
- Card variants are "inspired by" genres only, never existing games' names or designs.

## Evidence on Hand

Live GitHub avatar (account id in `site/src/config.ts`), LinkedIn and GitHub URLs. ManyClaudes (https://github.com/fwoelffel/ManyClaudes): its README is the only source for what the site says about it. Constellation (https://github.com/fwoelffel/constellation): its repository is the only source, and it has no users or figures to quote. Human in the loop (https://github.com/fwoelffel/human-in-the-loop): the same. The focus (backend architecture) and domains (health, finance, industry) come from his LinkedIn profile (experience at IRCAD, IHU Strasbourg, Mansa, Mercateam), without naming employers on the site. No testimonials, other projects, bio or metrics: never invent them.

## Product Principles

- Ten-second clarity for a recruiter beats everything else.
- Say less: only facts that are true and already confirmed.
- The playful part is an invitation, never an obstacle to the professional part.
- Light, fast, accessible, static.

## Accessibility & Inclusion

WCAG 2.2 AA; reduced motion and color scheme honoured; 44 px touch targets; never block zoom.
