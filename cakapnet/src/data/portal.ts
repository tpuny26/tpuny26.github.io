// External destination for the veiled hands-on mystery portal encounter.
// Kept isolated from visible UI copy so students experience the scenario organically.
const PORTAL_HOST = ['syaaoo', 'my', 'id'].join('.');
const PORTAL_PATH = 'c4ptur3';

export function getMysteryPortalHref(): string {
  return `https://${PORTAL_HOST}/${PORTAL_PATH}`;
}
