<script setup lang="ts">
import { privateDarts } from '~/data/profile'
import { BOARD_VIEWBOX, buildDartboard } from '~/utils/dartboard'

const { segments, labels, rim } = buildDartboard()

/**
 * Which segment ids a pick covers.
 *
 * The two single bands of a number share a score, so the board gives them
 * `S20-in` and `S20-out` to keep the ids unique. A pick naming `S20` means
 * both of them.
 */
const pickedIds = computed(() => new Set(
  segments
    .filter(({ id }) => privateDarts.picks.some((p) => id === p.id || id.startsWith(`${p.id}-`)))
    .map(({ id }) => id),
))
</script>

<template>
  <GlassCard class="board-card">
    <!--
      The board is a diagram, not a control: pressing a segment is not how
      anyone would expect to read a note about it, and twenty-one small wedges
      would be twenty-one tab stops for a keyboard. The call-outs beside it are
      the readable version, and the board marks where they are.
    -->
    <svg class="board" :viewBox="BOARD_VIEWBOX" role="img" aria-label="ダーツボードの図。狙う場所を示している">
      <circle class="rim" :r="rim" />
      <path
        v-for="segment in segments"
        :key="segment.id"
        :class="[segment.tone, { picked: pickedIds.has(segment.id) }]"
        :d="segment.d"
      />
      <text v-for="label in labels" :key="label.value" :x="label.x" :y="label.y">
        {{ label.value }}
      </text>
      <circle class="ring-b" r="15.9" />
      <circle class="ring-a" r="6.35" />
    </svg>

    <dl class="picks">
      <template v-for="pick in privateDarts.picks" :key="pick.id">
        <dt>{{ pick.id }}</dt>
        <dd>{{ pick.note }}</dd>
      </template>
    </dl>
  </GlassCard>
</template>

<style scoped>
.board-card {
  display: grid;
  gap: 28px;
  align-items: center;
}

@media (min-width: 769px) {
  .board-card {
    grid-template-columns: minmax(0, 340px) minmax(0, 1fr);
    gap: 36px;
  }
}

.board {
  display: block;
  width: 100%;
  max-width: 340px;
  height: auto;
  margin: 0 auto;
}

/*
 * A board's own colours, not the page's. They are the same under either
 * theme because the object is — an indigo dartboard would be a chart.
 */
.rim {
  fill: #0d0d14;
  stroke: rgba(255, 255, 255, 0.08);
}

.single-a { fill: #141414; }
.single-b { fill: #e8dcc0; }
.ring-a { fill: #b4342c; }
.ring-b { fill: #2f7a46; }

/* Outlined rather than recoloured, so the segment still reads as itself. */
.picked {
  stroke: var(--accent-2);
  stroke-width: 2.6;
  paint-order: stroke;
}

.board text {
  font-family: var(--font-display);
  font-size: 11px;
  fill: var(--text-muted);
  text-anchor: middle;
  dominant-baseline: central;
}

.picks {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-content: start;
}

.picks dt,
.picks dd {
  padding: 9px 0;
  border-bottom: 1px dashed var(--glass-border);
  font-size: 0.88rem;
}

.picks dt {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1rem;
  color: var(--accent-2);
  padding-right: 20px;
  white-space: nowrap;
}

.picks dd {
  color: var(--text-muted);
  line-height: 1.9;
}
</style>
