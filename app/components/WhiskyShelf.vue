<script setup lang="ts">
import type { Bottle } from '~/types/profile'
import { privateShelf } from '~/data/profile'

/*
 * Chosen by pressing, not by hovering.
 *
 * A name that only appears under the cursor is a name a touch screen never
 * shows, and this is a row of small targets — exactly the case where hover is
 * the wrong verb. Pressing a bottle names it below the shelf, where there is
 * room for the note as well.
 */
/*
 * `shallowRef`, not `ref`. A deep ref hands back a reactive proxy of whatever
 * is put in it, while the template iterates the raw imported data — so
 * `chosen.value === bottle` compares a proxy with its own target and is never
 * true. Measured: pressing a bottle named it but left `aria-pressed` false
 * and pressing it again never cleared it. Nothing here needs the bottles to
 * be reactive; they never change.
 */
const chosen = shallowRef<Bottle | null>(null)

function choose(bottle: Bottle): void {
  chosen.value = chosen.value === bottle ? null : bottle
}

/** A little variation, so a row does not read as the same bottle repeated. */
function heightOf(index: number): string {
  return `${52 + ((index * 7) % 19)}px`
}
</script>

<template>
  <GlassCard class="shelf-card">
    <div class="shelf">
      <div v-for="(row, r) in privateShelf.rows" :key="r" class="shelf-row">
        <button
          v-for="(bottle, i) in row"
          :key="bottle.name"
          class="bottle"
          type="button"
          :style="{ '--tone': bottle.tone }"
          :aria-pressed="chosen === bottle"
          @click="choose(bottle)"
        >
          <span class="sr-only">{{ bottle.name }}</span>
          <span class="neck" aria-hidden="true" />
          <span class="body" :style="{ height: heightOf(i) }" aria-hidden="true" />
        </button>
      </div>
    </div>

    <!--
      Always in the DOM, so a screen reader announces the change rather than
      the arrival of the region itself — the same reason the contact form's
      status line is never conditionally rendered.
    -->
    <p class="chosen" role="status" aria-live="polite">
      <template v-if="chosen">
        <b>{{ chosen.name }}</b>{{ chosen.note }}
      </template>
      <template v-else>
        瓶を選ぶと、ここに銘柄と感想が出ます。
      </template>
    </p>
  </GlassCard>
</template>

<style scoped>
.shelf-card {
  display: grid;
  gap: 20px;
}

/*
 * The cabinet. Wood rather than theme colours on purpose: this is a drawn
 * object, and an indigo shelf would read as a chart of bottles instead of a
 * shelf of them.
 */
.shelf {
  padding: 6px;
  border: 1px solid rgba(120, 85, 50, 0.4);
  border-radius: 8px;
  background: linear-gradient(180deg, rgba(60, 40, 25, 0.5), rgba(35, 22, 14, 0.6));
}

.shelf-row {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 96px;
  padding: 0 12px 7px;
  border-bottom: 7px solid rgba(92, 64, 38, 0.85);
  /* The shadow the shelf above casts onto the one below. */
  box-shadow: inset 0 -12px 18px -12px rgba(0, 0, 0, 0.9);
}

.shelf-row:last-child {
  border-bottom: 0;
}

.bottle {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 30px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  transition: translate 0.18s ease;
}

.bottle:hover,
.bottle:focus-visible,
.bottle[aria-pressed='true'] {
  translate: 0 -5px;
}

.neck {
  width: 9px;
  height: 20px;
  border-radius: 2px 2px 0 0;
  background: var(--tone);
}

/*
 * One colour becomes a bottle: darker at both edges for the curve of the
 * glass, and a bright band just off centre for the light down one side.
 */
.body {
  position: relative;
  width: 100%;
  border-radius: 3px;
  background: linear-gradient(100deg,
    color-mix(in srgb, var(--tone) 70%, #000) 0%,
    var(--tone) 38%,
    color-mix(in srgb, var(--tone) 55%, #fff) 52%,
    var(--tone) 66%,
    color-mix(in srgb, var(--tone) 65%, #000) 100%);
  box-shadow: inset 0 -6px 10px -6px rgba(0, 0, 0, 0.8);
}

/* The paper label. */
.body::after {
  content: '';
  position: absolute;
  bottom: 22%;
  left: 3px;
  right: 3px;
  height: 26%;
  border-radius: 1px;
  background: rgba(240, 232, 214, 0.82);
}

.bottle[aria-pressed='true'] .body::after {
  background: var(--accent);
}

.chosen {
  min-height: 1.9em;
  font-size: 0.9rem;
  line-height: 1.9;
  color: var(--text-muted);
}

.chosen b {
  font-family: var(--font-display);
  letter-spacing: 0.04em;
  color: var(--text);
  margin-right: 12px;
}

@media (prefers-reduced-motion: reduce) {
  .bottle {
    transition: none;
  }
}

/*
 * On paper the drawing is worthless — a row of unnamed silhouettes — but the
 * names are not. The glass is dropped and the `.sr-only` name, which is the
 * only real content in each button, is brought back as plain text.
 */
@media print {
  .shelf {
    border: 0;
    background: none;
    padding: 0;
  }

  .shelf-row {
    display: block;
    min-height: 0;
    padding: 0;
    border-bottom: 0;
    box-shadow: none;
  }

  .neck,
  .body {
    display: none;
  }

  .bottle {
    display: inline;
    width: auto;
  }

  .bottle .sr-only {
    position: static;
    width: auto;
    height: auto;
    clip-path: none;
    white-space: normal;
  }

  .bottle .sr-only::after {
    content: ' / ';
  }
}
</style>
