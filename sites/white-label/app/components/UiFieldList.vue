<script setup lang="ts">
import type { UiFieldListProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiFieldListProps>()
const messages = useMessages()
</script>

<template>
  <ul class="field-list">
    <li
      v-for="field in fields"
      :key="field.name"
      class="field"
    >
      <p class="field-heading">
        <strong>{{ field.label ?? field.name }}</strong>
        <code v-if="field.label">{{ field.name }}</code>
        <span
          v-if="field.type"
          class="field-mention"
        >{{ field.type }}</span>
        <span
          v-if="field.required"
          class="field-mention"
        >{{ messages.fields.required }}</span>
      </p>
      <p
        v-if="field.description"
        class="field-text"
      >
        {{ field.description }}
      </p>
      <p
        v-if="field.choices.length > 0"
        class="field-heading field-text"
      >
        {{ messages.fields.choices }}
        <code
          v-for="choice in field.choices"
          :key="choice"
        >{{ choice }}</code>
      </p>
      <UiFieldList
        v-if="field.fields.length > 0"
        class="field-list--nested"
        :fields="field.fields"
      />
    </li>
  </ul>
</template>

<style scoped>
.field-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.field {
  padding: var(--space-1) 0;
}

.field + .field {
  border-top: 1px solid var(--color-border);
}

.field:first-child {
  padding-top: 0;
}

.field:last-child {
  padding-bottom: 0;
}

.field-heading {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-1);
  align-items: baseline;
  margin: 0;
}

.field-text {
  margin: 0;
  font-size: var(--font-size-small);
}

.field-mention {
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
}

.field-list--nested {
  margin-top: var(--space-1);
  padding-left: var(--space-3);
}
</style>
