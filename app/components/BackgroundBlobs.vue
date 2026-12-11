<script setup lang="ts">
import { PRIVATE_SECTION_IDS } from '~/data/profile'

/** Purely decorative animated gradient blobs behind the page content. */
const blobs = ref<HTMLElement | null>(null)

usePointerParallax(blobs)

/*
 * On `/private` the blobs take the colour of whatever section is being read.
 *
 * The id goes out as an attribute and the stylesheet decides what it means.
 * The colours have to differ between the themes — the dark theme's muted
 * earth tones read as a grey wash on near-white paper, with no hue left in
 * them — and a value that changes with the theme belongs with the theme.
 * Sections the stylesheet has no rule for keep the site's own palette.
 *
 * Tracked with the same `useActiveSection` the navbar uses, so the background
 * and the drawer's highlight can never disagree about where the reader is.
 *
 * It is handed every section on the page, not just the three with a colour:
 * the composable falls back to the first id it was given when the reader is
 * above all of them, which is right for a list that starts at the top of the
 * page and wrong for a subset. Passing only the coloured ones put the first
 * hobby's green behind the slideshow, the introduction and the manual.
 */
const route = useRoute()
const sectionIds = computed(() => (routeKey(route.path) === '/private' ? PRIVATE_SECTION_IDS : []))
const activeId = useActiveSection(sectionIds)
</script>

<template>
  <div ref="blobs" class="blobs" :data-hue="activeId" aria-hidden="true">
    <div class="bg-blob blob-1" />
    <div class="bg-blob blob-2" />
    <div class="bg-blob blob-3" />
  </div>
</template>

<style scoped>
/*
 * `--pointer-x` / `--pointer-y` are written by `usePointerParallax`, and are
 * zero until it runs — on a touch screen, with reduced motion asked for, or
 * with no JavaScript at all, nothing below changes anything.
 *
 * The offset goes on `translate` rather than into `transform`, because the
 * keyframes below own `transform` outright. The two are separate properties
 * and compose: `translate` is applied first, then `transform`, so the drift
 * keeps running underneath while this leans the whole thing towards the
 * pointer. Folding both into one property would mean rewriting every keyframe
 * to carry a variable, and the pointer offset would then be scaled by whatever
 * the keyframe's `scale()` happened to be at that moment.
 *
 * `--depth` makes the three move by different amounts, which is what reads as
 * depth rather than as the background sliding in one piece. The largest blob
 * moves most.
 *
 * The easing back is a CSS transition, so there is no frame loop here: the
 * composable writes a target and the compositor interpolates. 600ms is long
 * enough that the blobs lag well behind the cursor, which is the difference
 * between a background that leans and one that follows.
 */
/*
 * The defaults, and the only place the colours transition.
 *
 * Declared here rather than on each blob because a registered custom property
 * animates on the element whose declaration changes: one transition on the
 * container carries all three, and the blobs inherit the interpolated value
 * every frame.
 *
 * Deliberately not switched off under `prefers-reduced-motion`. That setting
 * is about movement, and a colour easing from one hue to another over a
 * second does not move anything — snapping between them would be the harsher
 * of the two. The `.bg-blob` rule below still drops its own motion.
 */
.blobs {
  --blob-a: var(--accent);
  --blob-b: var(--accent-3);
  --blob-c: var(--accent-2);
  transition: --blob-a 1.1s ease, --blob-b 1.1s ease, --blob-c 1.1s ease;
}

/*
 * Which section ids have a colour is decided here and nowhere else. An id
 * with no rule simply keeps the defaults above, so `/private` opens in the
 * site's own palette and only takes a subject's colour once the reader is
 * inside one of those sections.
 */
.blobs[data-hue='airsoft'] {
  --blob-a: var(--hue-airsoft-a);
  --blob-b: var(--hue-airsoft-b);
  --blob-c: var(--hue-airsoft-c);
}

.blobs[data-hue='whisky'] {
  --blob-a: var(--hue-whisky-a);
  --blob-b: var(--hue-whisky-b);
  --blob-c: var(--hue-whisky-c);
}

.blobs[data-hue='darts'] {
  --blob-a: var(--hue-darts-a);
  --blob-b: var(--hue-darts-b);
  --blob-c: var(--hue-darts-c);
}

.bg-blob {
  position: fixed;
  border-radius: 50%;
  filter: blur(120px);
  opacity: var(--blob-opacity);
  z-index: 0;
  pointer-events: none;

  --depth: 1;
  translate:
    calc(var(--pointer-x, 0px) * var(--depth))
    calc(var(--pointer-y, 0px) * var(--depth));
  transition: translate 600ms cubic-bezier(0.22, 1, 0.36, 1);
}

@media (prefers-reduced-motion: reduce) {
  .bg-blob {
    transition: none;
  }
}

/*
 * These were already drifting before — 80px over 10 seconds, about 8px/s — and
 * still read as a still image. Under a 120px blur there is no edge to judge
 * movement against, so slow motion has to be *steady* to register at all, and
 * the old version was the opposite of steady: `ease-in-out` across a
 * there-and-back path spends most of its time near the two endpoints, so the
 * blobs sat almost motionless for the bulk of every cycle.
 *
 * Three changes, none of which make it faster in a way that would distract:
 *
 *   - a closed loop rather than a there-and-back, so nothing ever comes to rest
 *   - `linear`, so the speed is the same at every moment instead of stalling
 *   - a longer path: 15-19px/s, roughly double, still slower than a slow scroll
 *
 * The four-point paths are polygons, so the direction changes at each corner.
 * At this blur radius that is not visible — there is no edge to see a kink in.
 *
 * 26s / 31s / 37s share no factor beyond the 2 in 26, so the three cycles only
 * realign after about 8 hours. Nothing on screen repeats on a noticeable period.
 *
 * Cost: measured at 3x device pixels against a no-animation baseline, and also
 * with translate and scale separated to see which one pays for the blur. No
 * variant was distinguishable from the baseline or from each other — the blurred
 * texture is rasterised once and the compositor moves it. That was on software
 * rasterisation though, so it is evidence the work is compositor-side, not a
 * promise about any particular GPU.
 */
.blob-1 {
  --depth: 1;
  width: 500px;
  height: 500px;
  background: var(--blob-a);
  top: -100px;
  right: -100px;
  animation: float-1 26s linear infinite;
}

.blob-2 {
  --depth: 0.66;
  width: 400px;
  height: 400px;
  background: var(--blob-b);
  bottom: 10%;
  left: -80px;
  animation: float-2 31s linear infinite;
}

.blob-3 {
  --depth: 0.42;
  width: 350px;
  height: 350px;
  background: var(--blob-c);
  top: 50%;
  right: 20%;
  animation: float-3 37s linear infinite;
}

/*
 * Every path swings the blob further into the viewport than its resting place,
 * never further out — so no corner is ever left unlit at any point in the cycle.
 *
 * The scale factors are deliberately out of step with each other: two grow, one
 * shrinks, so the three never swell together and the overall brightness stays
 * roughly level.
 */
@keyframes float-1 {
  0% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(-110px, 70px) scale(1.08);
  }
  50% {
    transform: translate(-160px, 160px) scale(1.12);
  }
  75% {
    transform: translate(-50px, 120px) scale(1.04);
  }
  100% {
    transform: translate(0, 0) scale(1);
  }
}

@keyframes float-2 {
  0% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(110px, -80px) scale(1.06);
  }
  50% {
    transform: translate(180px, -150px) scale(1.14);
  }
  75% {
    transform: translate(70px, -170px) scale(1.08);
  }
  100% {
    transform: translate(0, 0) scale(1);
  }
}

@keyframes float-3 {
  0% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(-120px, 90px) scale(0.94);
  }
  50% {
    transform: translate(-190px, -30px) scale(0.9);
  }
  75% {
    transform: translate(-60px, -110px) scale(0.96);
  }
  100% {
    transform: translate(0, 0) scale(1);
  }
}
</style>
