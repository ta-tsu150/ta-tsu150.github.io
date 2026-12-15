/** A single entry in the navigation drawer. */
export interface NavItem {
  readonly label: string
  /**
   * In-page anchor (`#about`), a route (`/blog`), or an absolute URL when
   * `external` is true.
   */
  readonly href: string
  /** Opens in a new tab and is never highlighted as the active section. */
  readonly external?: boolean
}

/**
 * A labelled block of nav entries, rendered with a divider between groups.
 *
 * Keeping route links and in-page anchors in separate groups matters once the
 * site has more than one page: an anchor like `#skills` only means something
 * on the page that actually has that section.
 */
export interface NavGroup {
  /** Omitted while a single group would make the heading redundant. */
  readonly label?: string
  readonly items: readonly NavItem[]
}

/** One card in the Skills grid. */
export interface SkillCategory {
  /** Iconify name, e.g. `lucide:server`. */
  readonly icon: string
  readonly title: string
  readonly detail: string
}

/** One entry on the vertical timeline. */
export interface TimelineEntry {
  readonly date: string
  /** Rendered as separate `<p>` elements, in order. */
  readonly paragraphs: readonly string[]
}

/**
 * Ids of the Works entries.
 *
 * Declared as a union rather than a bare string so that the `works` references
 * on each skill tag are checked at compile time. Adding an entry means adding
 * its id here too.
 */
export type WorkId =
  | 'internal-hr'
  | 'onprem-ai-apps'
  | 'medical-ops'
  | 'btoc-mobile'
  | 'dotnet-training'

/**
 * One chip in the Skills tag cloud.
 *
 * `works` lists the entries that actually demonstrate the skill — including
 * ones where the evidence is in the topic text rather than the stack list. An
 * empty array means nothing on the page backs it up yet, and the chip renders
 * as plain text instead of a control.
 */
export interface SkillTag {
  readonly label: string
  readonly works: readonly WorkId[]
}

/** One technical topic inside a work entry. */
export interface WorkTopic {
  readonly title: string
  readonly body: string
}

/**
 * One entry in the Works section — the evidence behind the Skills tags.
 *
 * Client and product names never appear here. Describe engagements by industry
 * and system type only, and keep internal system names, ticket ids and figures
 * out entirely. Anything committed here ships in the client bundle, so an entry
 * that is not cleared for publication must not be in this file at all.
 */
export interface WorkEntry {
  /** Stable key for list rendering, and the target of `SkillTag.works`. */
  readonly id: WorkId
  /** Industry plus system type, e.g. `医療・調剤領域の業務システム`. */
  readonly title: string
  readonly period: string
  /** Iconify name, e.g. `lucide:smartphone`. */
  readonly icon: string
  readonly challenge: string
  readonly role: string
  readonly stack: readonly string[]
  readonly topics: readonly WorkTopic[]
}

/** One of the Approach section's collapsible blocks. */
export interface ApproachPoint {
  /** A subject, not a sentence: `AI駆動開発`, not `AIを使って開発する`. */
  readonly title: string
  readonly body: string
}

/**
 * The Approach section — what he values and what it has led to.
 *
 * Its own section rather than the tail of About, because the two answer
 * different questions. About says who this is, in a paragraph; this says how
 * he works, at length. Folded into one card the second drowned the first, and
 * the section ran past two phone screens.
 */
export interface Approach {
  readonly points: readonly ApproachPoint[]
}

/**
 * The contact form at the foot of the page.
 *
 * The form posts to Formspree, which is what makes a form possible at all on a
 * static host. The address the messages arrive at is held in that account and
 * is deliberately not in this repository — a `mailto:` or an address in the
 * markup is exactly what gets harvested.
 */
export interface Contact {
  /**
   * The last segment of the Formspree endpoint, e.g. `xyeepzvd`.
   *
   * An empty string switches the section and its nav entry off rather than
   * shipping a form that silently goes nowhere.
   */
  readonly formId: string
  /** The paragraph above the fields. */
  readonly lead: string
}

/**
 * One slide in the Private page's gallery.
 *
 * Every image is 16:9 and 1920x1080, prepared by `tools/prep-gallery.mjs`.
 * The slideshow assumes that ratio: it gives the stage a fixed `aspect-ratio`
 * so the page does not resize as the slides change, and anything taller or
 * wider is cropped to fit rather than changing the frame.
 */
export interface GallerySlide {
  /** Path under `public/`, e.g. `/images/private/bike.jpg`. */
  readonly src: string
  /**
   * Names this slide on its button in the row under the stage. Nothing draws
   * it — the pictures carry themselves, and a caption over them was only in
   * the way — so this is read aloud and nowhere else.
   */
  readonly label: string
  /** What the picture shows, for anyone who cannot see it. */
  readonly alt: string
}

/**
 * The introduction under the slideshow on `/private`.
 *
 * Separate from `Profile.about`, and not a second copy of it. That one
 * introduces an engineer to someone deciding whether to work with him; this
 * one has no such job, so nothing here needs to agree with the role, the
 * tagline or the structured data.
 */
export interface PrivateIntro {
  /** The short line above the opening. */
  readonly eyebrow: string
  /** The opening, set larger and standing apart from the body. */
  readonly lead: string
  /** The body. One `<p>` each, in order; add to the array to add a paragraph. */
  readonly paragraphs: readonly string[]
}

/**
 * One tile on the Playground grid.
 *
 * These are personal side projects, which is what keeps them off the Works
 * list: a Works entry is client work with the client filed off, so it carries
 * no name and no link on purpose. These carry both, and a visitor who cannot
 * press them has been shown the wrong thing.
 */
export interface PlaygroundApp {
  /** Stable key for the grid; also the fallback tile's initial. */
  readonly id: string
  readonly name: string
  /**
   * Where the tile goes. Project Pages live under the same origin as this
   * site (`/terraclue/`), so these are paths rather than absolute URLs — but
   * they are still a plain `<a>`, because the target is a separate app and
   * handing it to the router would only produce a 404 inside this one.
   *
   * Omitted while there is nowhere to send anyone yet. The tile then draws
   * itself as a plain element rather than a link — not a link that refuses
   * to work — and says so on its face.
   */
  readonly href?: string
  /** One line under the name. Short: the tile is roughly 120px wide. */
  readonly blurb: string
  /**
   * The glyph, under `public/images/apps/`. Omit it and the tile draws the
   * initial instead, so an app can go up before its icon is drawn.
   */
  readonly icon?: string
  /**
   * What `icon` actually is.
   *
   * `glyph`, the default, is a mark with nothing behind it — a favicon's
   * pin or letterform — which the tile stands on a field tinted from `tone`.
   * `full` is an icon that is already finished, square and rounded, with its
   * own background: this site's own favicon is one. It fills the tile
   * instead, because a finished icon shrunk onto a second field reads as a
   * picture of an icon, and its transparent corners would let that field show
   * through as four pale wedges.
   */
  readonly iconFit?: 'glyph' | 'full'
  /**
   * The app's own colour, the way the dartboard's green is its own: it comes
   * from the app, not from this site's palette, and it does not follow the
   * theme. The tile tints a near-white field with it and draws the initial in
   * it, so one value covers both kinds of tile.
   */
  readonly tone: string
}

/** Everything the page renders, in one place. */
export interface Profile {
  readonly handle: string
  readonly name: string
  readonly nameJa: string
  /**
   * The job title, in one phrase. The single source for it: the page, the
   * `description` and the Open Graph tags all read from here, so the site
   * cannot go back to stating three different ones.
   */
  readonly role: string
  /** The areas behind the role, e.g. `Web / Mobile / Cloud`. */
  readonly tagline: string
  /**
   * One sentence, for machines: the `description` meta tag and the `Person`
   * structured data. Not rendered on the page — the About section reads
   * `about` instead, which is prose written for a reader.
   */
  readonly summary: string
  /** The About section: a greeting, and nothing else. */
  readonly about: string
  readonly approach: Approach
  /** Path under `public/`, e.g. `/images/tatsu.jpg`. Case-sensitive once deployed. */
  readonly avatar: string
  readonly skills: readonly SkillCategory[]
  readonly skillTags: readonly SkillTag[]
  readonly works: readonly WorkEntry[]
  readonly timeline: readonly TimelineEntry[]
  readonly contact: Contact
}
