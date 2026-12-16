<script setup lang="ts">
import type { NuxtError } from '#app'
import { routes } from '../routes'

const props = defineProps<{ error: NuxtError }>()
const messages = useMessages()
const localePath = useLocalePath()

const title = computed(() => props.error.status === 404
  ? messages.value.error.notFound
  : messages.value.error.unexpected)

useHead({ title })
</script>

<template>
  <SiteLayout>
    <UiPageHeader :title="title" />
    <UiPageBody>
      <p>{{ messages.error.status(error.status ?? 500) }}</p>
      <NuxtLink :to="localePath(routes.catalogue)">
        {{ messages.error.home }}
      </NuxtLink>
    </UiPageBody>
  </SiteLayout>
</template>
