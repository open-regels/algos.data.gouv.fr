<script setup lang="ts">
import type { UiListToolbarProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiListToolbarProps>()
const emit = defineEmits<{ remove: [name: string] }>()
const sort = defineModel<string>('sort', { required: true })
const id = useId()
const messages = useMessages()
</script>

<template>
  <div class="toolbar">
    <p
      role="status"
      class="fr-mb-0"
    >
      <strong class="toolbar-count">{{ count }}</strong> {{ countLabel }}
    </p>
    <!-- always there, so that the first tag does not change how the line wraps -->
    <div class="toolbar-active">
      <ul
        v-if="active.length > 0"
        class="toolbar-tags fr-raw-list"
      >
        <li
          v-for="filter in active"
          :key="filter.name"
        >
          <button
            type="button"
            class="fr-tag fr-tag--dismiss fr-tag--sm"
            :aria-label="messages.filters.remove(filter.label)"
            @click="emit('remove', filter.name)"
          >
            {{ filter.label }}
          </button>
        </li>
      </ul>
    </div>
    <div class="toolbar-sort">
      <label
        class="toolbar-sort-label fr-label fr-text--sm"
        :for="`${id}-sort`"
      >
        {{ sortLabel }}
      </label>
      <select
        :id="`${id}-sort`"
        v-model="sort"
        class="toolbar-select fr-select"
      >
        <option
          v-for="option in sorts"
          :key="option.value"
          :value="option.value"
        >
          {{ option.label }}
        </option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: baseline;
  margin-bottom: 2rem;
}

.toolbar-count {
  font-size: 1.125rem;
}

.toolbar-sort {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  margin-left: auto;
}

.toolbar-sort-label {
  margin: 0;
  color: var(--text-mention-grey);
}

/* the DSFR gives a select the full width and a margin under its label */
.toolbar-select {
  width: auto;
  margin-top: 0;
}

/* on the line of the count, so that the list does not move when a tag appears */
.toolbar-active {
  flex: 1 1 12rem;
  align-self: center;
  min-width: 0;
  /* the height of a tag */
  min-height: 1.5rem;
}

.toolbar-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

/* a tag alone in its line box would add the space under its baseline */
.toolbar-tags > li {
  display: flex;
}
</style>
