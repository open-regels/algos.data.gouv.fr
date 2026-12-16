<script setup lang="ts">
import type { UiFilterSelection, UiFiltersProps } from '@datagouv/algos-web/shared/types/ui'
import { DsfrRadioButton, DsfrRadioButtonSet } from '@gouvminint/vue-dsfr'

defineProps<UiFiltersProps>()
const emit = defineEmits<{ clear: [] }>()
const selection = defineModel<UiFilterSelection>({ required: true })
const search = defineModel<string>('search', { default: '' })
const id = useId()
const open = ref(false)
const messages = useMessages()

function choose(name: string, value: string) {
  selection.value = { ...selection.value, [name]: value }
}
</script>

<template>
  <div
    role="group"
    :aria-label="label"
  >
    <button
      type="button"
      class="filters-toggle fr-btn fr-btn--secondary fr-btn--sm fr-mb-3w"
      :aria-expanded="open"
      :aria-controls="`${id}-filters`"
      @click="open = !open"
    >
      {{ open ? messages.filters.hide : messages.filters.show }}
      <span
        v-if="activeCount"
        class="fr-badge fr-badge--sm fr-badge--blue-cumulus fr-ml-1w"
      >
        {{ activeCount }}
        <span class="fr-sr-only">{{ messages.filters.active(activeCount) }}</span>
      </span>
    </button>
    <div
      :id="`${id}-filters`"
      :class="{ 'filters-list--closed': !open }"
    >
      <!-- no form: nothing is submitted, the list follows each character -->
      <div
        v-if="searchField"
        role="search"
      >
        <label
          class="filters-search-label fr-label"
          :for="`${id}-search`"
        >
          {{ searchField.label }}
        </label>
        <div class="fr-search-bar">
          <input
            :id="`${id}-search`"
            v-model="search"
            class="fr-input"
            type="search"
            :placeholder="searchField.placeholder"
          >
          <button
            type="button"
            class="fr-btn"
            :title="messages.filters.search"
          >
            {{ messages.filters.search }}
          </button>
        </div>
      </div>
      <div class="filters-refine">
        <p class="filters-refine-title">
          {{ messages.filters.refine }}
        </p>
        <button
          v-if="activeCount"
          type="button"
          class="fr-link fr-link--sm"
          @click="emit('clear')"
        >
          {{ messages.filters.clearAll(activeCount) }}
        </button>
      </div>
      <!-- DsfrRadioButtonSet forwards its model to its options prop only, so each button of the slot is bound here -->
      <DsfrRadioButtonSet
        v-for="filter in filters"
        :key="filter.name"
        :legend="filter.label"
        :name="`${id}-${filter.name}`"
        small
      >
        <DsfrRadioButton
          :name="`${id}-${filter.name}`"
          value=""
          :model-value="selection[filter.name] ?? ''"
          :label="filter.allLabel"
          small
          @update:model-value="choose(filter.name, '')"
        />
        <DsfrRadioButton
          v-for="option in filter.options"
          :key="option.value"
          :name="`${id}-${filter.name}`"
          :value="option.value"
          :model-value="selection[filter.name] ?? ''"
          :disabled="option.count === 0 && selection[filter.name] !== option.value"
          small
          @update:model-value="choose(filter.name, option.value)"
        >
          <!-- one element, because the DSFR lays out the children of the label in a column -->
          <template #label>
            <span class="filters-option">
              {{ option.label }}
              <span class="filters-count">{{ option.count }}</span>
            </span>
          </template>
        </DsfrRadioButton>
      </DsfrRadioButtonSet>
    </div>
  </div>
</template>

<style scoped>
.filters-toggle {
  display: none;
}

.filters-search-label {
  margin-bottom: 0.375rem;
  font-weight: 700;
}

.filters-refine {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 1.25rem 0 1.5rem;
  border-bottom: 1px solid var(--border-default-grey);
}

.filters-refine-title {
  margin: 0;
  font-weight: 700;
  font-size: 0.875rem;
  line-height: 1.5rem;
  letter-spacing: 0.025em;
  text-transform: uppercase;
}

.filters-option {
  display: flex;
  gap: 0.5rem;
  justify-content: space-between;
  width: 100%;
}

.filters-count {
  color: var(--text-mention-grey);
  font-variant-numeric: tabular-nums;
}

/* DsfrRadioButtonSet always sets the regular weight of the DSFR on its legend */
:deep(.fr-fieldset__legend) {
  font-weight: 700;
}

/* the DSFR shrinks a radio button to its label: the count goes to the end of the column */
:deep(.fr-radio-group),
:deep(.fr-radio-group .fr-label) {
  width: 100%;
  max-width: 100%;
}

/* under the lg breakpoint of the DSFR, the button shows the filters */
@media (max-width: 61.99em) {
  .filters-toggle {
    display: inline-flex;
  }

  .filters-list--closed {
    display: none;
  }
}
</style>
