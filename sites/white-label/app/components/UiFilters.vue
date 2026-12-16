<script setup lang="ts">
import type { UiFilterSelection, UiFiltersProps } from '@datagouv/algos-web/shared/types/ui'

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
      class="filters-toggle"
      :aria-expanded="open"
      :aria-controls="`${id}-filters`"
      @click="open = !open"
    >
      {{ open ? messages.filters.hide : messages.filters.show }}
      <span v-if="activeCount">
        ({{ activeCount }}<span class="visually-hidden"> {{ messages.filters.active(activeCount) }}</span>)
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
        class="filters-search"
      >
        <label
          class="filters-search-label"
          :for="`${id}-search`"
        >
          {{ searchField.label }}
        </label>
        <input
          :id="`${id}-search`"
          v-model="search"
          class="filters-search-input"
          type="search"
          :placeholder="searchField.placeholder"
        >
      </div>
      <div class="filters-refine">
        <p class="filters-refine-title">
          {{ messages.filters.refine }}
        </p>
        <button
          v-if="activeCount"
          type="button"
          class="filters-clear"
          @click="emit('clear')"
        >
          {{ messages.filters.clearAll(activeCount) }}
        </button>
      </div>
      <fieldset
        v-for="filter in filters"
        :key="filter.name"
        class="filter"
      >
        <legend class="filter-legend">
          {{ filter.label }}
        </legend>
        <label class="filter-option">
          <input
            type="radio"
            :name="`${id}-${filter.name}`"
            value=""
            :checked="(selection[filter.name] ?? '') === ''"
            @click="choose(filter.name, '')"
          >
          {{ filter.allLabel }}
        </label>
        <label
          v-for="option in filter.options"
          :key="option.value"
          class="filter-option"
        >
          <input
            type="radio"
            :name="`${id}-${filter.name}`"
            :value="option.value"
            :checked="selection[filter.name] === option.value"
            :disabled="option.count === 0 && selection[filter.name] !== option.value"
            @click="choose(filter.name, option.value)"
          >
          <span class="filter-label">
            {{ option.label }}
            <span class="filter-count">{{ option.count }}</span>
          </span>
        </label>
      </fieldset>
    </div>
  </div>
</template>

<style scoped>
.filters-toggle {
  display: none;
  margin-bottom: var(--space-2);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: inherit;
  font: inherit;
}

.filters-search-label {
  display: block;
  margin-bottom: 0.375rem;
  font-weight: 600;
}

.filters-search-input {
  width: 100%;
  padding: var(--space-1);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: inherit;
  font: inherit;
}

.filters-refine {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: var(--space-2) 0;
  border-bottom: 1px solid var(--color-border);
}

.filters-refine-title {
  margin: 0;
  font-weight: 600;
  font-size: var(--font-size-small);
  letter-spacing: 0.025em;
  text-transform: uppercase;
}

.filters-clear {
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-link);
  font: inherit;
  font-size: var(--font-size-small);
  text-decoration: underline;
  cursor: pointer;
}

.filter {
  margin: 0 0 var(--space-3);
  padding: 0;
  border: 0;
}

.filter-legend {
  margin-bottom: var(--space-1);
  padding: 0;
  font-weight: 600;
}

.filter-option {
  display: flex;
  gap: var(--space-1);
  align-items: baseline;
  padding: 0.125rem 0;
  font-size: var(--font-size-small);
}

.filter-option:has(:disabled) {
  color: var(--color-text-muted);
}

.filter-label {
  display: flex;
  flex: 1;
  gap: var(--space-1);
  justify-content: space-between;
}

.filter-count {
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

@media (max-width: 59.99rem) {
  .filters-toggle {
    display: inline-block;
  }

  .filters-list--closed {
    display: none;
  }
}
</style>
