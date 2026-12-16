<script setup lang="ts">
import type { UiBreadcrumbProps } from '@datagouv/algos-web/shared/types/ui'
import { DsfrBreadcrumb } from '@gouvminint/vue-dsfr'

const props = defineProps<UiBreadcrumbProps>()
const messages = useMessages()

const links = computed(() => [
  ...props.links.map(link => ({ text: link.label, to: link.to })),
  { text: props.current },
])
</script>

<template>
  <DsfrBreadcrumb
    :links="links"
    :navigation-label="messages.site.breadcrumb"
    :show-breadcrumb-label="messages.site.showBreadcrumb"
  />
</template>
