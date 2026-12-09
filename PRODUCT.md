# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and tech leads who land on fwoelffel.me (from a CV, a LinkedIn message, a GitHub profile). In about ten seconds they need to know who Frédéric is (senior software engineer, TypeScript / Node.js, Strasbourg) and reach LinkedIn or GitHub. Secondary: peers and curious visitors who enjoy the holographic cards.

## Product Purpose

Own the domain and point visitors to Frédéric's profiles. Success: a recruiter identifies the role and stack at a glance and clicks through to LinkedIn or GitHub. The holographic trading cards (7 variants) stay part of the site as a playful extra, reachable from the landing page.

## Positioning

A personal homepage that is sober and professional first, with a hand-built interactive card experience as proof of front-end craft.

## Capabilities and Constraints

- Static Astro site, no UI framework, no client-side dependency, JavaScript of a few kB (see CLAUDE.md for the full rules).
- Content is limited to what `site/src/config.ts` holds: name, role, tagline (stack and city), live GitHub avatar, LinkedIn and GitHub links. No bio, no email, no employer for now.
- Site copy in English only (international audience, no translation). Works without JavaScript. Phone and desktop equally.
- Open decision: how the cards coexist with the landing (thumbnail, dedicated route, or both).

## Brand Commitments

- Name: Frédéric Woelffel; domain fwoelffel.me.
- Self-hosted fonts only, Phosphor icons, live GitHub avatar as the only third-party request.
- Card variants are "inspired by" genres only, never existing games' names or designs.

## Evidence on Hand

Live GitHub avatar (account id in `site/src/config.ts`), LinkedIn and GitHub URLs. No testimonials, projects list, bio or metrics: never invent them.

## Product Principles

- Ten-second clarity for a recruiter beats everything else.
- Say less: only facts that are true and already confirmed.
- The playful part is an invitation, never an obstacle to the professional part.
- Light, fast, accessible, static.

## Accessibility & Inclusion

WCAG 2.2 AA; reduced motion and color scheme honoured; 44 px touch targets; never block zoom.
