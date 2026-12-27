/**
 * Structured data (schema.org JSON-LD), rendered in the head by
 * src/layouts/Base.astro. Facts come from src/config.ts (and, for
 * ManyClaudes and Constellation, from their repositories through
 * ./manyclaudes and ./constellation): never add one that isn't there.
 */
import {
  annexes,
  githubAvatar,
  identity,
  links,
  previewImageSize,
} from '../config';
import { constellation } from './constellation';
import { manyclaudes } from './manyclaudes';

const at = (path: string) => new URL(path, identity.url).href;
const personId = at('/#person');
const websiteId = at('/#website');

/** The person, by reference, from pages other than the home page. */
const personRef = {
  '@type': 'Person',
  '@id': personId,
  name: identity.fullName,
  url: at('/'),
};

/** The home page: the site, the profile page and the person it is about. */
export const homeData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: at('/'),
      // The site name search engines show next to its results.
      name: identity.fullName,
      alternateName: identity.host,
      inLanguage: 'en',
      publisher: { '@id': personId },
    },
    {
      '@type': 'ProfilePage',
      '@id': at('/'),
      url: at('/'),
      name: `${identity.fullName} · ${identity.role}`,
      isPartOf: { '@id': websiteId },
      mainEntity: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: identity.fullName,
      givenName: identity.firstName,
      familyName: identity.lastName,
      jobTitle: identity.role,
      description: identity.description,
      url: at('/'),
      image: githubAvatar(previewImageSize),
      address: {
        '@type': 'PostalAddress',
        addressLocality: identity.city,
        addressCountry: identity.country,
      },
      knowsAbout: [identity.focus, ...identity.stack],
      // Ties the role to the city and the skills, for searches on both.
      hasOccupation: {
        '@type': 'Occupation',
        name: identity.role,
        occupationLocation: { '@type': 'City', name: identity.city },
        ...(identity.remote && {
          description: `In ${identity.city} or remote.`,
        }),
        skills: [identity.focus, ...identity.stack],
      },
      sameAs: links.map((l) => l.href),
    },
  ],
};

/** Home › Appendices (› the appendix at `href`). */
const breadcrumbs = (href?: string) => {
  const annex = annexes.find((a) => a.href === href);
  const trail = [
    { name: identity.fullName, path: '/' },
    { name: 'Appendices', path: '/appendices' },
    ...(annex ? [{ name: annex.title, path: annex.href }] : []),
  ];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: at(step.path),
    })),
  };
};

/** The appendices' index, or one appendix (by its route). */
export const annexData = (href?: string) => ({
  '@context': 'https://schema.org',
  ...breadcrumbs(href),
});

/** ManyClaudes' platform, as its fact sheet gives it (from the README). */
const platform = manyclaudes.specs.find(([key]) => key === 'Platform')?.[1];

/** Appendix B: its breadcrumbs and the app itself. */
export const manyclaudesData = {
  '@context': 'https://schema.org',
  '@graph': [
    breadcrumbs('/appendices/manyclaudes'),
    {
      '@type': 'SoftwareApplication',
      name: 'ManyClaudes',
      description: manyclaudes.pitch,
      url: at('/appendices/manyclaudes'),
      operatingSystem: platform,
      applicationCategory: 'UtilitiesApplication',
      license: 'https://opensource.org/licenses/MIT',
      isAccessibleForFree: true,
      downloadUrl: manyclaudes.release,
      sameAs: manyclaudes.repo,
      author: personRef,
    },
  ],
};

/** Appendix G: its breadcrumbs and the app itself. */
export const constellationData = {
  '@context': 'https://schema.org',
  '@graph': [
    breadcrumbs('/appendices/constellation'),
    {
      '@type': 'WebApplication',
      name: 'Constellation',
      description: constellation.pitch,
      url: at('/appendices/constellation'),
      applicationCategory: 'LifestyleApplication',
      license: 'https://opensource.org/licenses/MIT',
      isAccessibleForFree: true,
      sameAs: constellation.repo,
      author: personRef,
    },
  ],
};
