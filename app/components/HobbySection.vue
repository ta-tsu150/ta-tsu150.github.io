<script setup lang="ts">
import type { Hobby } from '~/types/profile'

defineProps<{ hobby: Hobby }>()
</script>

<template>
  <!--
    A shell, not a template.

    Each hobby here has a shape of its own — a scope, a drawn shelf, a
    dartboard — so the one thing this must not do is decide what the body
    looks like. It owns the section, the id the drawer anchors to, the heading
    and the opening lines, and hands the rest to the slot.

    The opening stays here rather than moving into each shape, so every
    section begins the same way however different it goes on to look, and a
    hobby with no shape yet is still a finished-looking section rather than a
    heading over nothing.
  -->
  <section :id="hobby.id" class="section" :aria-labelledby="`${hobby.id}-title`">
    <SectionHeading :id="`${hobby.id}-title`" :title="hobby.title" />

    <div class="hobby-opening">
      <p class="hobby-kicker">{{ hobby.kicker }}</p>
      <p class="hobby-lead">{{ hobby.lead }}</p>
    </div>

    <slot />
  </section>
</template>

<style scoped>
/*
 * Not in a card. The shapes below are the substance of each section, and
 * putting the opening on the same panel as a drawn shelf would read as a
 * label on it rather than as the lead into the section.
 */
.hobby-opening {
  margin-bottom: 28px;
  max-width: 62ch;
}

.hobby-kicker {
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--accent);
  margin-bottom: 10px;
}

.hobby-lead {
  color: var(--text-muted);
  line-height: 2;
}
</style>
