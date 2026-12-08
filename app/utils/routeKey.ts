/**
 * A route path in the one spelling, for looking a page up in a table.
 *
 * `/private` and `/private/` are the same page, and which one a visitor is on
 * is not up to this code. The static build writes `private/index.html`, so a
 * host serving it answers at `/private/` — and `npm run dev` answers the same
 * page at `/private`. Everything keyed by path has to agree with both.
 *
 * This was not hypothetical. The drawer, the navbar's active-section
 * highlight and the background hues were all written against `/private`,
 * worked in dev, and were all three dead on the generated site: the drawer
 * offered only the way home from a page with six sections. It is the reason
 * AGENTS.md says not to judge from `npm run dev` alone.
 */
export function routeKey(path: string): string {
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
}
