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

/** One row of the owner's-manual spec table on `/private`. */
export interface ManualEntry {
  /** The left column. Short — it is set in the display face and letterspaced. */
  readonly term: string
  readonly value: string
}

/**
 * The mock owner's manual under the introduction on `/private`.
 *
 * The joke is the format, not any one line, so the shape matters more than the
 * words: a model number, a spec table and a list of warnings is what makes it
 * read as a manual at a glance, before a word of it is read.
 */
export interface Manual {
  /** Stands in for a model number. */
  readonly model: string
  /** The revision line, e.g. `REV. 2026.12`. */
  readonly revision: string
  readonly spec: readonly ManualEntry[]
  /** Printed under 使用上の注意. */
  readonly warnings: readonly string[]
}

/**
 * One hobby section on `/private`.
 *
 * Deliberately thin. Each of these is meant to end up with a shape of its own
 * — a drawn shelf, a dartboard, a scope — and a field for every one of those
 * would be a template that fights the thing it is for. What is here is only
 * what every section needs whatever it becomes: somewhere to link to, a
 * heading, and an opening to read before the shape arrives.
 */
export interface Hobby {
  /** The section's `id`, and its anchor in the drawer. */
  readonly id: string
  /** The heading. English, like every other section title on the site. */
  readonly title: string
  /** The small line above the opening, in Japanese. */
  readonly kicker: string
  /** The opening paragraph. */
  readonly lead: string
}

/** One piece of kit in the airsoft loadout. */
export interface GearItem {
  readonly label: string
  readonly value: string
}

/**
 * The airsoft section's shape: a photograph seen through a scope, and the
 * loadout beside it.
 */
export interface Airsoft {
  /** Path under `public/`, 16:9. The circle is cut out of the middle of it. */
  readonly photo: string
  readonly alt: string
  readonly loadout: readonly GearItem[]
}

/** One bottle on the drawn shelf. */
export interface Bottle {
  readonly name: string
  /**
   * The glass colour. The shelf shades this into a body and a neck, so it
   * wants to be the mid-tone of the bottle rather than its darkest part.
   */
  readonly tone: string
  /** Shown under the shelf while this bottle is the chosen one. */
  readonly note: string
}

/**
 * The whisky section's shape: a shelf drawn in CSS rather than photographed.
 *
 * The photographs of the real shelf are 889x1024 and 975x750, too small for
 * anything the width of this page. What they hold is a list, though, so the
 * material is really data wearing a photograph — hence drawing it.
 */
export interface Shelf {
  /** Top shelf first. */
  readonly rows: readonly (readonly Bottle[])[]
}

/** A dartboard segment worth pointing at, by the id the board gives it. */
export interface DartPick {
  /** `T20`, `D16`, `S19`, `BULL` — matches `buildDartboard`. */
  readonly id: string
  readonly note: string
}

/** The darts section's shape: the board, with a few segments called out. */
export interface Darts {
  readonly picks: readonly DartPick[]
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
