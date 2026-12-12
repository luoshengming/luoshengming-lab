import { resolve } from '$app/paths';
import type { RouteId } from '$app/types';

/**
 * Internal links keep the trailing slash required by the static export.
 * Without it, hard navigations (new tabs, shared URLs, the offline PWA) miss
 * the precached page URLs and rely on the host's redirect.
 */
export function pageHref(route: RouteId): string {
  const path = resolve(route);
  return path.endsWith('/') ? path : `${path}/`;
}
