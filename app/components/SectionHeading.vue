<script setup lang="ts">
withDefaults(
  defineProps<{
    /** Referenced by the parent section's `aria-labelledby`. */
    id: string
    title: string
    /**
     * The heading level, as a tag name.
     *
     * `h2` on the index, where the hero's name is the `h1` and every section
     * sits under it. A page whose first section *is* the page — Playground —
     * passes `h1`, so the document does not open at level two with nothing
     * above it. The styling is the same either way; only the outline changes.
     */
    as?: string
  }>(),
  { as: 'h2' },
)
</script>

<template>
  <component :is="as" :id="id" class="section-title">{{ title }}</component>
</template>
