<script setup lang="ts">
import { recordApiPath } from '../../routes'

const route = useRoute()
const locale = useLocale()
const messages = useMessages()
const { data: detail, error } = await useFetch(recordApiPath(String(route.params.identifier)), {
  query: { locale },
})
if (error.value || !detail.value) {
  throw createError({ ...error.value, fatal: true })
}

useHead({ title: detail.value.title })
</script>

<template>
  <article v-if="detail">
    <UiDetailPage
      :title="detail.title"
      :breadcrumb="detail.breadcrumb"
      :details="detail.details"
      :badges="detail.badges"
    >
      <UiSection :title="messages.record.description">
        <p>{{ detail.description }}</p>
      </UiSection>
      <UiSection
        v-if="detail.inputs.length > 0"
        :title="messages.record.inputs"
      >
        <UiFieldList :fields="detail.inputs" />
      </UiSection>
      <UiSection
        v-if="detail.sampleInput"
        :title="messages.record.sampleInput"
      >
        <!-- the generated page holds the coloured code: the highlighter loads only when the page is rendered in the browser -->
        <LazyUiCodeBlock
          hydrate-never
          :code="detail.sampleInput"
          language="json"
          :label="messages.record.sampleInputCode"
        />
      </UiSection>
      <UiSection
        v-if="detail.outputs.length > 0"
        :title="messages.record.outputs"
      >
        <UiFieldList :fields="detail.outputs" />
      </UiSection>
      <UiSection
        v-if="detail.legalResources.length > 0"
        :title="messages.record.legalBasis"
      >
        <ul>
          <li
            v-for="(resource, index) in detail.legalResources"
            :key="index"
          >
            <a v-if="resource.href" :href="resource.href">{{ resource.label }}</a>
            <span v-else>{{ resource.label }}</span>
          </li>
        </ul>
      </UiSection>
      <UiSection
        v-if="detail.services.length > 0"
        :title="messages.record.services"
      >
        <div
          v-for="service in detail.services"
          :key="service.to"
        >
          <h3>{{ service.title }}</h3>
          <p>{{ service.intro }}</p>
          <ul v-if="service.ruleSets.length > 0">
            <li
              v-for="ruleSet in service.ruleSets"
              :key="ruleSet.to"
            >
              <NuxtLink :to="ruleSet.to">
                {{ ruleSet.label }}
              </NuxtLink>
            </li>
          </ul>
          <p>
            <NuxtLink :to="service.to">
              {{ messages.record.serviceInCatalogue }}
            </NuxtLink>
          </p>
        </div>
      </UiSection>
      <template #aside>
        <UiDefinitionList
          :title="messages.record.summary"
          :definitions="detail.summary"
        />
      </template>
    </UiDetailPage>
  </article>
</template>
