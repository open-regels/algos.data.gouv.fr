<script setup lang="ts">
import type { UiFieldListProps } from '@datagouv/algos-web/shared/types/ui'

defineProps<UiFieldListProps>()
const messages = useMessages()
</script>

<template>
  <ul class="field-list fr-raw-list">
    <li
      v-for="field in fields"
      :key="field.name"
      class="field"
    >
      <p class="field-heading fr-mb-0">
        <span class="fr-text--bold">{{ field.label ?? field.name }}</span>
        <code
          v-if="field.label"
          class="fr-text--sm fr-mb-0"
        >{{ field.name }}</code>
        <span
          v-if="field.type"
          class="field-mention fr-text--sm fr-mb-0"
        >{{ field.type }}</span>
        <span
          v-if="field.required"
          class="field-mention fr-text--sm fr-mb-0"
        >{{ messages.fields.required }}</span>
      </p>
      <p
        v-if="field.description"
        class="fr-text--sm fr-mb-0"
      >
        {{ field.description }}
      </p>
      <p
        v-if="field.choices.length > 0"
        class="field-choices fr-text--sm fr-mb-0"
      >
        {{ messages.fields.choices }}
        <code
          v-for="choice in field.choices"
          :key="choice"
        >{{ choice }}</code>
      </p>
      <UiFieldList
        v-if="field.fields.length > 0"
        class="fr-mt-3v fr-pl-3w"
        :fields="field.fields"
      />
    </li>
  </ul>
</template>

<style scoped>
.field {
  padding: 0.75rem 0;
}

.field + .field {
  border-top: 1px solid var(--border-default-grey);
}

.field:first-child {
  padding-top: 0;
}

.field:last-child {
  padding-bottom: 0;
}

.field-heading,
.field-choices {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.75rem;
  align-items: baseline;
}

.field-mention {
  color: var(--text-mention-grey);
}
</style>
