<script setup lang="ts">
import { privateManual } from '~/data/profile'
</script>

<template>
  <!--
    The format is the joke, so the markup is the real thing rather than a
    picture of it: a description list for the spec table, a list for the
    warnings. It reads as a manual to a screen reader for the same reason it
    reads as one on screen.
  -->
  <GlassCard class="manual">
    <div class="manual-head">
      <p class="manual-model">{{ privateManual.model }}</p>
      <p class="manual-rev">{{ privateManual.revision }} / 取扱説明書</p>
    </div>

    <dl class="manual-spec">
      <template v-for="entry in privateManual.spec" :key="entry.term">
        <dt>{{ entry.term }}</dt>
        <dd>{{ entry.value }}</dd>
      </template>
    </dl>

    <section class="manual-warn" aria-labelledby="manual-warn-title">
      <h3 id="manual-warn-title">使用上の注意</h3>
      <ul>
        <li v-for="warning in privateManual.warnings" :key="warning">
          {{ warning }}
        </li>
      </ul>
    </section>
  </GlassCard>
</template>

<style scoped>
/*
 * The display face does the work here. Space Grotesk has no Japanese glyphs,
 * so a mixed line falls through to the body stack character by character —
 * which is exactly the effect wanted: the Latin reads as a product label and
 * the Japanese stays plain.
 */
.manual {
  font-family: var(--font-display);
}

.manual-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--glass-border);
  margin-bottom: 20px;
}

.manual-model {
  font-size: 1.15rem;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.manual-rev {
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.manual-spec {
  display: grid;
  /* The terms are short and the values are not, so the column is sized to the
     longest term rather than given a share of the width. */
  grid-template-columns: auto minmax(0, 1fr);
}

.manual-spec dt,
.manual-spec dd {
  padding: 9px 0;
  border-bottom: 1px dashed var(--glass-border);
  font-size: 0.9rem;
}

.manual-spec dt {
  padding-right: 28px;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  white-space: nowrap;
}

/* Back to the body face: these are sentences, not labels. */
.manual-spec dd {
  font-family: var(--font);
}

.manual-warn {
  margin-top: 22px;
  padding: 14px 16px;
  border: 1px solid var(--accent-soft-border);
  border-radius: 10px;
  background: var(--accent-soft);
  font-family: var(--font);
}

.manual-warn h3 {
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: 8px;
}

.manual-warn ul {
  display: flex;
  flex-direction: column;
  gap: 4px;
  /* The markers sit inside the tinted box rather than outside it. */
  padding-left: 18px;
}

.manual-warn li {
  font-size: 0.88rem;
  line-height: 1.9;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .manual-spec {
    /* Two columns at this width leave the values four or five characters
       wide, so the term goes above its value instead. */
    grid-template-columns: minmax(0, 1fr);
  }

  .manual-spec dt {
    padding: 12px 0 0;
    border-bottom: 0;
    font-size: 0.74rem;
  }

  .manual-spec dd {
    padding-top: 2px;
  }
}
</style>
