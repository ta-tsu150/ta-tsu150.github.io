<script setup lang="ts">
import type { PlaygroundApp } from '~/types/profile'

const { app } = defineProps<{ app: PlaygroundApp }>()

/**
 * The accessible name carries the blurb; the eye reads it from the line under
 * the tile. Without this a screen reader hears a list of bare product names
 * and nothing about what any of them is.
 */
const label = computed(() => `${app.name} — ${app.blurb}`)
</script>

<template>
  <!--
    A plain `<a>`, not `<NuxtLink>`. The target is a separate application that
    happens to share this origin, so handing the path to the router would make
    it look for a page of this site called `/terraclue/` and render the 404.
  -->
  <a class="tile" :href="app.href" :aria-label="label" :style="{ '--tone': app.tone }">
    <span class="icon" :class="{ full: app.iconFit === 'full' }">
      <NuxtImg
        v-if="app.icon"
        :src="app.icon"
        alt=""
        width="192"
        height="192"
        densities="x1"
        loading="lazy"
      />
      <span v-else class="initial" aria-hidden="true">{{ app.id.charAt(0).toUpperCase() }}</span>
      <span v-if="app.wip" class="wip">WIP</span>
    </span>

    <span class="name">{{ app.name }}</span>
    <span class="blurb">{{ app.blurb }}</span>
  </a>
</template>

<style scoped>
.tile {
  display: grid;
  justify-items: center;
  gap: 2px;
  text-decoration: none;
  color: inherit;
}

/*
 * The field the glyph sits on. Near-white under either theme, because that is
 * what an app icon is — a small object with its own colours, like the
 * dartboard's green, rather than a surface of this page. A tile that followed
 * the theme would turn into a hole in the dark one.
 *
 * The tint comes from `--tone`, so one rule serves every app: the glyph keeps
 * its contrast against a field made from its own colour, and an app with no
 * glyph yet gets the same field with its initial drawn on it.
 */
.icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  /*
   * An icon has a size. The cell is allowed to be wider than this — on a
   * phone it is 164px, which is what lets the line underneath stay on one
   * line — but a 164px square stops reading as an icon and starts reading as
   * a card, so the drawing stops growing and the label keeps the width.
   */
  max-width: 120px;
  aspect-ratio: 1;
  /* Not 50%: a circle is an avatar, and the squircle is what reads as an app. */
  border-radius: 24%;
  background:
    linear-gradient(155deg,
      color-mix(in srgb, var(--tone) 16%, #fff),
      color-mix(in srgb, var(--tone) 3%, #fff));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    var(--shadow-float);
  transition:
    translate 0.18s ease,
    scale 0.12s ease,
    box-shadow 0.18s ease,
    filter 0.18s ease;
}

.icon img {
  width: 56%;
  height: 56%;
  object-fit: contain;
}

/*
 * A finished icon brings its own background, so the field underneath it is
 * removed rather than drawn behind it.
 *
 * It also brings its own corners, which are not these. Measured from the
 * alpha channel, this site's favicon rounds at 37px of 192 — 19.3%, against
 * the 24% the drawn tiles use — and side by side the difference reads as one
 * icon sitting squarer than the other. Clipping to the shared radius settles
 * it for every icon that will ever be dropped in here, whatever its author
 * chose.
 *
 * The shadow moves to `drop-shadow` so that it follows that clipped shape;
 * `box-shadow` would trace the square box and show at the corners.
 */
.icon.full {
  background: none;
  box-shadow: none;
  overflow: hidden;
  filter: drop-shadow(0 6px 16px rgba(0, 0, 0, 0.38));
}

.icon.full img {
  width: 100%;
  height: 100%;
}

.initial {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
  color: var(--tone);
}

.tile:hover .icon,
.tile:focus-visible .icon {
  translate: 0 -4px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    var(--shadow-lifted);
}

.tile:hover .icon.full,
.tile:focus-visible .icon.full {
  box-shadow: none;
  filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.5));
}

/* The press. Shorter than the lift, so it answers the finger immediately. */
.tile:active .icon {
  translate: 0;
  scale: 0.94;
}

.wip {
  position: absolute;
  top: -6px;
  right: -6px;
  padding: 2px 7px;
  border-radius: 999px;
  background: var(--accent-2);
  color: var(--on-accent);
  font-family: var(--font-display);
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.name {
  margin-top: 10px;
  font-size: 0.85rem;
  font-weight: 600;
  text-align: center;
}

.blurb {
  font-size: 0.72rem;
  line-height: 1.5;
  text-align: center;
  color: var(--text-muted);
}

/* The focus ring belongs on the tile, not on the text under it. */
.tile:focus-visible {
  outline: none;
}

.tile:focus-visible .icon {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}


@media (prefers-reduced-motion: reduce) {
  .icon {
    transition: none;
  }

  .tile:active .icon {
    scale: 1;
  }
}

/*
 * On paper the field and its shadow are a grey box around a glyph nobody can
 * press. The name and the blurb are the content; the drawing is not.
 */
@media print {
  .icon {
    display: none;
  }

  .tile {
    justify-items: start;
  }
}
</style>
