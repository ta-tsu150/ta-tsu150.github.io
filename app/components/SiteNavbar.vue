<script setup lang="ts">
import { PRIVATE_SECTION_IDS, profile, SECTION_IDS } from '~/data/profile'

/*
 * Which page's sections to follow. This component outlives a client-side
 * route change, so the list has to be reactive — hard-coding the index's ids
 * left the drawer highlighting nothing once `/private` grew sections.
 */
const IDS_BY_ROUTE: Readonly<Record<string, readonly string[]>> = {
  '/': SECTION_IDS,
  '/private': PRIVATE_SECTION_IDS,
}

const route = useRoute()

const activeId = useActiveSection(() => IDS_BY_ROUTE[routeKey(route.path)] ?? [])
const isDrawerOpen = ref(false)

/*
 * `#hero` only exists on the index. Everywhere else the brand is the way
 * back to it, which is what a reader expects of it anyway.
 */
const brandHref = computed(() => (routeKey(route.path) === '/' ? '#hero' : '/'))

/**
 * Handed to the drawer so its focus trap can treat this button as part of the
 * dialog loop — it doubles as the close control and lives outside the panel.
 */
const toggle = ref<HTMLButtonElement | null>(null)
</script>

<template>
  <!--
    A banner, not a `<nav>`. It holds the drawer's toggle, the brand link and
    the theme switch — no list of destinations — and having a second unlabelled
    navigation landmark next to the drawer's own gave a screen reader two
    identical entries to choose between. The drawer keeps the only `<nav>`.
  -->
  <header class="navbar glass">
    <button
      ref="toggle"
      type="button"
      class="nav-toggle"
      :aria-expanded="isDrawerOpen"
      aria-controls="nav-drawer"
      :aria-label="isDrawerOpen ? 'メニューを閉じる' : 'メニューを開く'"
      @click="isDrawerOpen = !isDrawerOpen"
    >
      <NavToggleIcon :open="isDrawerOpen" />
    </button>

    <a :href="brandHref" class="nav-brand">{{ profile.handle }}</a>

    <ThemeToggle class="nav-theme" />
  </header>

  <NavDrawer v-model="isDrawerOpen" :active-id="activeId" :toggle-el="toggle" />
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  /*
   * Above the drawer (150) on purpose: the toggle morphs into the drawer's back
   * control, so it has to stay visible and clickable while the panel is open.
   * The panel slides out from underneath — see NavDrawer's `top`.
   */
  z-index: 200;
  height: var(--navbar-height);
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--glass-border);
  box-sizing: border-box;
}

.nav-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: color 0.2s, background 0.2s;
}

.nav-toggle[aria-expanded='true'] {
  color: var(--text);
}

.nav-toggle:hover {
  color: var(--text);
  background: var(--surface-hover);
}

/* Pushed to the far edge — the row is otherwise all left-aligned. */
.nav-theme {
  margin-left: auto;
}

.nav-brand {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--accent);
  letter-spacing: -0.02em;
  text-decoration: none;
}
</style>
