<script setup lang="ts">
/*
 * The hidden room. Nothing links here — not the drawer, not the footer, not
 * the index — so it is reached by typing the address and nothing else.
 *
 * Two consequences worth knowing before editing this file:
 *
 *   - `crawlLinks` cannot find a page nothing links to, so `/private` is
 *     listed by hand in `nitro.prerender.routes`. Remove it there and this
 *     page stops being generated at all.
 *   - unlinked is not unlisted. A search engine indexes whatever it is handed,
 *     and a URL travels the moment it is shared, so `noindex` below is what
 *     actually keeps it out of results.
 */
import { privateHobby } from '~/data/profile'

useScrollReveal()

useHead({
  title: 'Private | 市野 達也',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})
</script>

<template>
  <div>
    <section id="private" class="section" aria-labelledby="private-title">
      <SectionHeading id="private-title" title="Private" />

      <PrivateGallery />
    </section>

    <!--
      Slideshow, introduction, manual, then one section per hobby.

      The two introductions come first because they say what the room is; the
      hobbies are what is in it. Order lives in `PRIVATE_SECTION_IDS` as well,
      which the drawer and the navbar's active-section tracking both read, so
      a change here has to be made there too.
    -->
    <section id="intro" class="section" aria-labelledby="intro-title">
      <SectionHeading id="intro-title" title="Introduction" />
      <PrivateIntro />
    </section>

    <section id="manual" class="section" aria-labelledby="manual-title">
      <SectionHeading id="manual-title" title="Manual" />
      <PrivateManual />
    </section>

    <!--
      Written out rather than looped, because each one has a different body.
      `privateHobbies` keeps the order for the drawer and the navbar; this has
      to match it, the same way `index.vue` matches `SECTION_IDS`.
    -->
    <HobbySection :hobby="privateHobby.airsoft">
      <AirsoftScope />
    </HobbySection>

    <HobbySection :hobby="privateHobby.whisky">
      <WhiskyShelf />
    </HobbySection>

    <HobbySection :hobby="privateHobby.darts">
      <DartsBoard />
    </HobbySection>
  </div>
</template>

<style scoped>
/*
 * On the index every section starts below the fold, where the hero has
 * already cleared the navbar. Here the first one is the top of the page and
 * has to clear it itself.
 *
 * The `min-height: 100svh` that used to be here is gone with it: it was
 * holding the window open while this page was a heading and one short card,
 * and the slideshow and the introduction now fill it on their own.
 */
#private {
  padding-top: calc(var(--navbar-height) + 60px);
}

/*
 * The introduction is the same subject as the slideshow above it, so it keeps
 * the heading's own spacing instead of a second full section gap, which would
 * read as a change of subject.
 */
#intro {
  padding-top: 0;
}
</style>
