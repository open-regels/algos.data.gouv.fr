<script setup lang="ts">
import type { UiListCriteria } from '../../shared/types/ui'

const locale = useLocale()
const messages = useMessages()

const { data: catalogue, error } = await useFetch('/api/records', {
  query: { locale },
})
if (error.value || !catalogue.value) {
  throw createError({ ...error.value, fatal: true })
}

useHead({ title: catalogue.value.title })

const route = useRoute()
const router = useRouter()
const allFilters = computed(() => catalogue.value?.filters ?? [])
const sorts = computed(() => catalogue.value?.sorts ?? [])
const allCards = computed(() => catalogue.value?.cards ?? [])

const criteria = ref<UiListCriteria>(readCriteria({}, allFilters.value, sorts.value))
const cards = computed(() => selectCards(allCards.value, criteria.value))
const filters = computed(() => countOptions(allFilters.value, allCards.value, criteria.value))
const active = computed(() => activeFilters(criteria.value, allFilters.value, messages.value.catalogue.searchTag))

// the generated page has no query: the address is read once the page is mounted, then follows the criteria
onMounted(() => {
  criteria.value = readCriteria(route.query, allFilters.value, sorts.value)
  watch(criteria, (value) => {
    router.replace({
      query: writeQuery(route.query, value, allFilters.value, sorts.value),
      hash: route.hash,
    })
  }, { deep: true })
})

function clearAll() {
  criteria.value = { ...criteria.value, selection: {}, search: '' }
}
</script>

<template>
  <UiListPage
    v-if="catalogue"
    :title="catalogue.title"
    :lead="catalogue.lead"
  >
    <template
      v-if="filters.length > 0"
      #aside
    >
      <UiFilters
        v-model="criteria.selection"
        v-model:search="criteria.search"
        :label="messages.catalogue.filters"
        :filters="filters"
        :search-field="messages.catalogue.search"
        :active-count="active.length"
        @clear="clearAll"
      />
    </template>
    <UiListToolbar
      v-model:sort="criteria.sort"
      :count="cards.length"
      :count-label="messages.catalogue.count(cards.length)"
      :sort-label="messages.catalogue.sortLabel"
      :sorts="sorts"
      :active="active"
      @remove="name => criteria = clearFilter(criteria, name)"
    />
    <UiCardList
      :cards="cards"
      :empty="messages.catalogue.empty"
    />
  </UiListPage>
</template>
