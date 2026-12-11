import type { ComputedRef, MaybeRefOrGetter } from 'vue'

/** Distance above a section's top at which it becomes the active one (px). */
const DEFAULT_OFFSET = 120

/**
 * Tracks which in-page section is currently under the navbar, so the matching
 * nav link can be highlighted.
 *
 * Returns an empty string until mounted, which keeps the prerendered HTML and
 * the first client render in agreement.
 *
 * The id list may be a ref or a getter, because the navbar that calls this
 * outlives a client-side route change: it follows the index's sections on the
 * index and `/private`'s on `/private`, and the elements behind the ids are
 * swapped out underneath it without this component ever unmounting. Resolving
 * the list once at mount left the drawer highlighting nothing after the first
 * navigation.
 */
export function useActiveSection(
  sectionIds: MaybeRefOrGetter<readonly string[]>,
  offset: number = DEFAULT_OFFSET,
): ComputedRef<string> {
  const activeId = ref('')

  let handleScroll: (() => void) | null = null

  function stop(): void {
    if (handleScroll) window.removeEventListener('scroll', handleScroll)
    handleScroll = null
  }

  /**
   * Binds to whatever sections are on the page now.
   *
   * Runs after the DOM has caught up with the route, not with it: the ids
   * change as soon as the route does, while the sections they name arrive
   * with the next render.
   */
  async function bind(ids: readonly string[]): Promise<void> {
    stop()
    activeId.value = ''
    await nextTick()

    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (sections.length === 0) return

    const last = sections[sections.length - 1]

    handleScroll = () => {
      /*
       * The last section can be shorter than the window, and then its top
       * never reaches the threshold however far down the page you are: on
       * `/private` the page stops at 3255 while Darts begins at 3472, so it
       * could never be the active one. Being at the bottom means being in the
       * last section, whatever the arithmetic says.
       */
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        activeId.value = last?.id ?? ''
        return
      }

      const threshold = window.scrollY + offset
      let current = sections[0]?.id ?? ''
      for (const section of sections) {
        if (section.offsetTop <= threshold) current = section.id
      }
      activeId.value = current
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
  }

  onMounted(() => {
    watch(() => toValue(sectionIds), bind, { immediate: true })
  })

  onBeforeUnmount(stop)

  return computed(() => activeId.value)
}
