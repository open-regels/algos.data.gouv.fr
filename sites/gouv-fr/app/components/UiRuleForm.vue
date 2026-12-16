<script setup lang="ts">
import type { CalculationResult } from '@datagouv/algos-web/calculation/results'
import type { CalculationErrorKind, CallContract } from '@datagouv/algos-web/calculation/service'
import type { JsonSchema } from '@jsonforms/core'
import { presentResults } from '@datagouv/algos-web/calculation/results'
import { CalculationError, executeRule, fetchCallContract } from '@datagouv/algos-web/calculation/service'
import { toLocale } from '@datagouv/algos-web/i18n/locales'
import { messagesOf } from '@datagouv/algos-web/i18n/messages'
import { DsfrAlert, DsfrButton } from '@gouvminint/vue-dsfr'
import { JsonForms } from '@jsonforms/vue'
import { createAjv2020, dsfrI18n, dsfrRenderers } from '@shallowred/formulaires-vue-dsfr'
import { computed, onMounted, ref } from 'vue'

const props = defineProps<{
  // identifier of the record, which is also the identifier of the rule in the calculation service
  rule: string
  service: string
  // the language of the form, as a locale of the site (fr, nl); the element runs outside the site, so it does not read the address of the page
  locale?: string
}>()

const messages = computed(() => messagesOf(toLocale(props.locale)))

const contract = ref<CallContract | null>(null)
const unavailable = ref(false)

onMounted(async () => {
  try {
    contract.value = await fetchCallContract(props.service, props.rule)
  }
  catch {
    unavailable.value = true
  }
})

const ajv = createAjv2020()
const answers = ref<Record<string, unknown>>({})
const invalid = ref(false)
const validationMode = ref<'ValidateAndHide' | 'ValidateAndShow'>('ValidateAndHide')

function onChange(event: { data: Record<string, unknown>, errors?: unknown[] }) {
  answers.value = event.data
  invalid.value = (event.errors?.length ?? 0) > 0
}

const results = ref<CalculationResult[] | null>(null)
const executionError = ref<string | null>(null)
const pending = ref(false)

async function execute() {
  validationMode.value = 'ValidateAndShow'
  if (invalid.value || !contract.value) {
    return
  }
  pending.value = true
  executionError.value = null
  try {
    const output = await executeRule(props.service, props.rule, answers.value)
    results.value = presentResults(contract.value.outputSchema, output, toLocale(props.locale))
  }
  catch (error) {
    results.value = null
    const kind: CalculationErrorKind = error instanceof CalculationError
      ? error.kind
      : 'unavailable'
    executionError.value = messages.value.calculation.errors[kind]
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <DsfrAlert
      v-if="unavailable"
      type="error"
      :title="messages.calculation.unavailableTitle"
      :description="messages.calculation.errors.unavailable"
    />
    <form
      v-else-if="contract"
      novalidate
      @submit.prevent="execute"
    >
      <JsonForms
        :data="answers"
        :schema="contract.inputSchema as JsonSchema"
        :renderers="dsfrRenderers"
        :ajv="ajv"
        :i18n="dsfrI18n"
        :validation-mode="validationMode"
        @change="onChange"
      />
      <div class="fr-mt-4w">
        <DsfrButton
          type="submit"
          :label="messages.calculation.submit"
          :disabled="pending"
        />
      </div>
    </form>
    <!-- a live region present before the result, so that screen readers announce it -->
    <div role="status">
      <div
        v-if="results"
        class="fr-callout fr-mt-4w"
      >
        <h3 class="fr-callout__title">
          {{ messages.calculation.result }}
        </h3>
        <dl class="fr-callout__text">
          <template
            v-for="result in results"
            :key="result.label"
          >
            <dt>{{ result.label }}</dt>
            <dd class="fr-text--bold fr-ml-0 fr-mb-2w">
              {{ result.value }}
            </dd>
          </template>
        </dl>
      </div>
    </div>
    <DsfrAlert
      v-if="executionError"
      alert
      class="fr-mt-4w"
      type="error"
      :title="messages.calculation.failedTitle"
      :description="executionError"
    />
  </div>
</template>
