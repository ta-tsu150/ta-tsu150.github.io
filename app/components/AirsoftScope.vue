<script setup lang="ts">
import { privateAirsoft } from '~/data/profile'
</script>

<template>
  <GlassCard class="scope-card">
    <!--
      The circle is a mask, not a crop.

      Cutting everything outside it away leaves a bright disc on a dark page
      with no way to tell what the rest of the picture was. Dimming it instead
      keeps the frame readable and still puts the eye in the middle, which is
      the whole point of the shape.
    -->
    <figure class="scope">
      <NuxtImg
        :src="privateAirsoft.photo"
        :alt="privateAirsoft.alt"
        width="912"
        height="513"
        densities="x1 x2"
        format="webp"
        loading="lazy"
      />
      <!-- Decoration over a picture that already has its own `alt`. -->
      <svg viewBox="0 0 160 90" preserveAspectRatio="none" aria-hidden="true">
        <g class="reticle">
          <line x1="80" y1="18" x2="80" y2="40" />
          <line x1="80" y1="50" x2="80" y2="72" />
          <line x1="33" y1="45" x2="72" y2="45" />
          <line x1="88" y1="45" x2="127" y2="45" />
          <circle cx="80" cy="45" r="1.1" />
        </g>
        <g class="ticks">
          <line x1="76" y1="52" x2="84" y2="52" />
          <line x1="77" y1="57" x2="83" y2="57" />
          <line x1="78" y1="62" x2="82" y2="62" />
        </g>
      </svg>
    </figure>

    <dl class="loadout">
      <template v-for="item in privateAirsoft.loadout" :key="item.label">
        <dt>{{ item.label }}</dt>
        <dd>{{ item.value }}</dd>
      </template>
    </dl>
  </GlassCard>
</template>

<style scoped>
.scope-card {
  display: grid;
  gap: 28px;
}

@media (min-width: 769px) {
  .scope-card {
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: 32px;
    align-items: start;
  }
}

.scope {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  background: #05050c;
}

.scope :deep(img) {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /*
   * Prefixed first. The minifier folds a prefixed/standard pair and keeps the
   * last of the two, so the standard property has to come second to survive —
   * the same trap documented on `backdrop-filter` in `main.css`.
   */
  -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 29%, rgba(0, 0, 0, 0.22) 31%);
  mask-image: radial-gradient(circle at 50% 50%, #000 29%, rgba(0, 0, 0, 0.22) 31%);
}

.scope svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.reticle,
.ticks {
  fill: none;
  stroke: rgba(228, 228, 231, 0.55);
  stroke-width: 0.35;
}

.ticks {
  stroke: rgba(228, 228, 231, 0.4);
  stroke-width: 0.3;
}

.loadout {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-content: start;
}

.loadout dt,
.loadout dd {
  padding: 9px 0;
  border-bottom: 1px dashed var(--glass-border);
  font-size: 0.88rem;
}

.loadout dt {
  font-family: var(--font-display);
  letter-spacing: 0.1em;
  color: var(--text-muted);
  padding-right: 20px;
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .scope {
    transition: none;
  }
}

@media print {
  /* The mask prints as a grey wash over the middle of the picture. */
  .scope :deep(img) {
    -webkit-mask-image: none;
    mask-image: none;
  }

  .scope svg {
    display: none;
  }
}
</style>
