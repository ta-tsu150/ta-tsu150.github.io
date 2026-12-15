<script setup lang="ts">
/*
 * The shelf of side projects.
 *
 * Deliberately not part of Works. A Works entry is client work with the
 * client filed off, so it has no name you can look up and no link you can
 * press; these have both, and standing them in the same row would make the
 * missing links there look like an omission rather than the rule they are.
 *
 * Unlike `/private` this one is linked — from the drawer, under the divider —
 * so `crawlLinks` would find it on its own. It is listed in
 * `nitro.prerender.routes` anyway, because the day the drawer entry is
 * reworded is not the day this page should stop being generated.
 */
useScrollReveal()

useHead({
  title: 'Playground | 市野 達也',
  meta: [
    {
      name: 'description',
      content: '市野達也が個人で作ったブラウザアプリの一覧。アイコンを押すとそのまま遊べます。',
    },
  ],
})
</script>

<template>
  <div>
    <section id="playground" class="section" aria-labelledby="playground-title">
      <SectionHeading id="playground-title" as="h1" title="Playground" />

      <p class="lead reveal">
        仕事とは関係なく、思いついたときに作っているものです。アイコンを押すとそのまま開きます。
      </p>

      <PlaygroundGrid />
    </section>
  </div>
</template>

<style scoped>
/*
 * The index's sections all start below the fold, where the hero has already
 * cleared the navbar. This page's first section is the top of the page and
 * has to clear it itself — the same correction `/private` makes.
 */
#playground {
  padding-top: calc(var(--navbar-height) + 60px);
}

/*
 * The heading's own 48px gap is sized for a section opening straight onto its
 * content. A line of explanation goes in that gap rather than after it.
 */
/*
 * No `max-width`: nothing else on this site constrains its body text either,
 * and `ch` in particular would have been wrong here — it is the width of a
 * Latin `0`, so the 44ch that reads as a comfortable measure in English had
 * folded this sentence at twenty-odd Japanese characters.
 */
.lead {
  margin: -24px 0 40px;
  color: var(--text-muted);
  line-height: 1.9;
}
</style>
