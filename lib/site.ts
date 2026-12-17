export const EMAIL = 'oscar.ramos.andres@gmail.com';
export const GITHUB_USER = 'Elchamos64';
export const GITHUB_URL = `https://github.com/${GITHUB_USER}`;
export const LINKEDIN_URL = 'https://www.linkedin.com/in/oscar-ramos-7aab1a237/';
export const RESUME_URL = '/Oscar_Ramos_Resume.pdf';

export const SOCIAL_LINKS = [
  { href: GITHUB_URL, label: 'GitHub', external: true },
  { href: LINKEDIN_URL, label: 'LinkedIn', external: true },
  { href: `mailto:${EMAIL}`, label: 'Email', external: false },
];

/** Where Oscar is — drives the home page's local time + weather tile. */
export const LOCATION = {
  city: 'Rexburg, Idaho',
  latitude: 43.8231,
  longitude: -111.7924,
  timeZone: 'America/Boise', // Mountain Time
};
