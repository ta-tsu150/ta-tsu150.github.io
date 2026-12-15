<script setup lang="ts">
import { playgroundApps } from '~/data/profile'
</script>

<template>
  <!--
    A list, because that is what it is. The home-screen look is the tiles'
    doing; it does not have to cost a screen reader the count it would
    otherwise announce.
  -->
  <ul class="grid">
    <!--
      Each tile is its own reveal target, a step behind the one before it, so
      a filling grid arrives as a row rather than as one block. With a single
      app the stagger is simply zero.
    -->
    <li
      v-for="(app, i) in playgroundApps"
      :key="app.id"
      class="reveal"
      :style="{ '--reveal-index': i }"
    >
      <AppTile :app="app" />
    </li>
  </ul>
</template>

<style scoped>
/*
 * `auto-fill` with a maximum, not a plain `1fr`. An icon has a size — the
 * whole point of the metaphor is that it stays the size of an icon — and
 * stretching one tile across a 960px column would give a single app a
 * 900px-wide button. The row fills from the left and stops.
 */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 132px));
  justify-content: start;
  gap: 32px 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/*
 * Two across a phone, not the three or four a real home screen uses.
 *
 * Measured at 375px: three columns leave each tile about 99px, and the line
 * under it — ten Japanese characters at 0.72rem, about 115px — broke with a
 * single character orphaned on the second line. A home screen can be four
 * across because its labels are one word; these carry a description, and the
 * description is the part a visitor actually needs.
 */
@media (max-width: 420px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 28px 16px;
  }
}
</style>
