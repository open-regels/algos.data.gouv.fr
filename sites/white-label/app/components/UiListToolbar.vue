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
      class="toolbar-status"
    >
      <strong>{{ count }}</strong> {{ countLabel }}
    </p>
    <!-- always there, so that the first tag does not change how the line wraps -->
    <div class="toolbar-active">
      <ul
        v-if="active.length > 0"
        class="toolbar-tags"
      >
        <li
          v-for="filter in active"
          :key="filter.name"
        >
          <button
            type="button"
            class="toolbar-tag"
            :aria-label="messages.filters.remove(filter.label)"
            @click="emit('remove', filter.name)"
          >
            {{ filter.label }} ×
          </button>
        </li>
      </ul>
    </div>
    <div class="toolbar-sort">
      <label
        class="toolbar-sort-label"
        :for="`${id}-sort`"
      >
        {{ sortLabel }}
      </label>
      <select
        :id="`${id}-sort`"
        v-model="sort"
        class="toolbar-select"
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
  gap: var(--space-1) var(--space-2);
  align-items: baseline;
  margin-bottom: var(--space-2);

  --toolbar-tag-height: 1.75rem;
}

.toolbar-status {
  margin: 0;
}

.toolbar-sort {
  display: flex;
  gap: var(--space-1);
  align-items: baseline;
  margin-left: auto;
}

.toolbar-sort-label {
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
}

.toolbar-select {
  padding: 0.25rem var(--space-1);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  color: inherit;
  font: inherit;
}

/* on the line of the count, so that the list does not move when a tag appears */
.toolbar-active {
  flex: 1 1 12rem;
  align-self: center;
  min-width: 0;
  min-height: var(--toolbar-tag-height);
}

.toolbar-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.toolbar-tag {
  height: var(--toolbar-tag-height);
  padding: 0 var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: 1rem;
  background: var(--color-background-alt);
  color: inherit;
  font: inherit;
  font-size: var(--font-size-small);
  cursor: pointer;
}
</style>
