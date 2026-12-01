<script setup lang="ts">
import type { Hobby } from '~/types/profile'

defineProps<{ hobby: Hobby }>()
</script>

<template>
  <!--
    A shell, not a template.

    Every hobby here is meant to end up with a shape of its own — a drawn
    shelf, a dartboard, a scope — so the one thing this must not do is decide
    what the inside looks like. It owns the section element, the id that the
    drawer anchors to and the heading, and hands the rest over.

    The default slot content is the plain card, which is what a section looks
    like before its shape exists. Passing anything replaces it outright rather
    than adding to it, so specialising one is a matter of filling the slot, not
    of unpicking this.
  -->
  <section :id="hobby.id" class="section" :aria-labelledby="`${hobby.id}-title`">
    <SectionHeading :id="`${hobby.id}-title`" :title="hobby.title" />

    <slot :hobby="hobby">
      <GlassCard class="hobby">
        <p class="hobby-kicker">{{ hobby.kicker }}</p>
        <p class="hobby-lead">{{ hobby.lead }}</p>
      </GlassCard>
    </slot>
  </section>
</template>

<style scoped>
.hobby-kicker {
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--accent);
  margin-bottom: 12px;
}

.hobby-lead {
  color: var(--text-muted);
  line-height: 2;
}
</style>
