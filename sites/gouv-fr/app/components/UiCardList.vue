<script setup lang="ts">
import type { UiCardListProps, UiIcon, UiLabel } from '@datagouv/algos-web/shared/types/ui'
import { DsfrCallout } from '@gouvminint/vue-dsfr'

defineProps<UiCardListProps>()

const ICON_CLASSES: Record<UiIcon, string> = {
  'briefcase': 'fr-icon-briefcase-line',
  'calendar': 'fr-icon-calendar-line',
  'code': 'fr-icon-code-s-slash-line',
  'euro': 'fr-icon-money-euro-circle-line',
  'exchange': 'fr-icon-arrow-left-right-line',
  'first-aid': 'fr-icon-first-aid-kit-line',
  'government': 'fr-icon-government-line',
  'heart': 'fr-icon-heart-line',
  'home': 'fr-icon-home-4-line',
  'leaf': 'fr-icon-leaf-line',
  'palette': 'fr-icon-palette-line',
  'scales': 'fr-icon-scales-3-line',
}

function toLabel(tag: string | UiLabel): UiLabel {
  return typeof tag === 'string'
    ? { label: tag }
    : tag
}
</script>

<template>
  <DsfrCallout
    v-if="cards.length === 0 && empty"
    :title="empty.title"
    :content="empty.text"
    title-tag="p"
    accent="brown-caramel"
  />
  <ul
    v-else
    class="card-list fr-raw-list"
  >
    <li
      v-for="card in cards"
      :key="card.to"
    >
      <article class="card fr-enlarge-link">
        <div class="card-main fr-p-5v fr-p-md-3w">
          <h2 class="fr-h6 fr-mb-1-5v">
            <NuxtLink :to="card.to">
              {{ card.title }}
            </NuxtLink>
          </h2>
          <p class="card-description fr-text--sm fr-mb-0">
            {{ card.description }}
          </p>
          <p
            v-if="card.detail || card.tags?.length"
            class="card-start fr-text--xs fr-mb-3v"
          >
            <span
              v-if="card.detail"
              class="card-detail"
            >{{ card.detail }}</span>
            <template
              v-for="(tag, index) in card.tags?.map(toLabel)"
              :key="index"
            >
              <span
                v-if="card.detail || index > 0"
                class="card-separator"
                aria-hidden="true"
              >·</span>
              <span class="card-tag">
                <span
                  v-if="tag.icon"
                  class="fr-icon--xs"
                  :class="ICON_CLASSES[tag.icon]"
                  aria-hidden="true"
                />
                {{ tag.label }}
              </span>
            </template>
          </p>
          <ul
            v-if="card.features?.length"
            class="card-features fr-raw-list fr-text--xs fr-mt-3v fr-mb-0"
          >
            <li
              v-for="feature in card.features"
              :key="feature.label"
            >
              <span
                v-if="feature.icon"
                class="fr-icon--sm"
                :class="ICON_CLASSES[feature.icon]"
                aria-hidden="true"
              />
              {{ feature.label }}
            </li>
          </ul>
        </div>
        <div
          v-if="card.badges?.length || card.note"
          class="card-rail fr-p-5v fr-p-md-3w"
        >
          <ul
            v-if="card.badges?.length"
            class="card-badges fr-raw-list"
          >
            <li
              v-for="(badge, index) in card.badges"
              :key="index"
            >
              <SiteBadge v-bind="badge" />
            </li>
          </ul>
          <p
            v-if="card.note"
            class="card-note fr-text--xs fr-mb-0"
          >
            {{ card.note }}
          </p>
        </div>
      </article>
    </li>
  </ul>
</template>

<style scoped>
.card-list > li + li {
  margin-top: 1.25rem;
}

.card {
  display: flex;
  /* lighter than the default border of the DSFR */
  border: 1px solid var(--grey-925-125);
  background: var(--background-default-grey);
}

.card:hover {
  background: var(--background-default-grey-hover);
}

.card-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

/* the title comes first for screen readers, the detail and the tags show above it */
.card-start {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  align-items: center;
  order: -1;
}

.card-detail {
  color: var(--text-default-grey);
  font-weight: 700;
  letter-spacing: 0.025em;
  text-transform: uppercase;
}

.card-separator {
  color: var(--border-default-grey);
  font-size: 1rem;
}

/* a grey between the default text and the mentions of the DSFR: the detail, the tags and the note read as three levels */
.card-tag {
  display: inline-flex;
  gap: 0.25rem;
  align-items: center;
  color: color-mix(in srgb, var(--text-default-grey), var(--text-mention-grey));
}

.card-description {
  display: -webkit-box;
  overflow: hidden;
  max-width: 42rem;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

.card-features {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1rem;
}

.card-features > li {
  display: inline-flex;
  gap: 0.375rem;
  align-items: center;
}

.card-rail {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 0.75rem;
  width: 15rem;
  border-left: 1px solid var(--grey-925-125);
  background: color-mix(in srgb, var(--background-alt-grey) 60%, transparent);
}

.card-badges {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-start;
}

.card-note {
  margin-top: auto;
  color: var(--text-mention-grey);
}

/* under the md breakpoint of the DSFR, the rail goes under the main column */
@media (max-width: 47.99em) {
  .card {
    flex-direction: column;
  }

  .card-rail {
    width: auto;
    border-top: 1px solid var(--grey-925-125);
    border-left: 0;
  }

  .card-badges {
    flex-flow: row wrap;
  }
}
</style>
