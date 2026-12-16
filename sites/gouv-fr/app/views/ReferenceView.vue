<script setup lang="ts">
import { gatheredProperties } from '@datagouv/algos-web/catalogue/gather'
import { catalogueBreadcrumb } from '@datagouv/algos-web/catalogue/record'
import { REFERENCE_MESSAGES } from '../../i18n/reference'
import { routeTitles } from '../../routes'

const locale = useLocale()
const title = computed(() => routeTitles.reference[locale.value])
const texts = computed(() => REFERENCE_MESSAGES[locale.value])
const properties = computed(() => gatheredProperties(locale.value))
const breadcrumb = computed(() => catalogueBreadcrumb(title.value, locale.value))

useHead({ title })
</script>

<template>
  <UiPageHeader
    :title="title"
    :lead="texts.lead"
    :breadcrumb="breadcrumb"
  />
  <UiPageBody>
    <section>
      <h2>{{ texts.why.title }}</h2>
      <ul class="fr-mb-0">
        <li
          v-for="reason in texts.why.reasons"
          :key="reason.term"
        >
          <strong>{{ reason.term }}</strong> : {{ reason.text }}
        </li>
      </ul>
    </section>
    <section class="fr-mt-8w">
      <h2>{{ texts.how.title }}</h2>
      <ol class="fr-mb-0">
        <li>
          {{ texts.how.gather }}
        </li>
        <li>
          {{ texts.how.add.before }}<a href="https://github.com/datagouv/algos.data.gouv.fr/">{{ texts.how.add.link }}</a>{{ texts.how.add.after }}
        </li>
        <li>
          {{ texts.how.review }}
        </li>
      </ol>
    </section>
    <section class="fr-mt-8w">
      <h2>{{ texts.information.title }}</h2>
      <h3>{{ texts.information.required }}</h3>
      <div class="fr-table fr-table--bordered fr-table--no-caption">
        <table>
          <caption>
            {{ texts.information.requiredCaption }}
          </caption>
          <thead>
            <tr>
              <th scope="col">
                {{ texts.information.columns.property }}
              </th>
              <th scope="col">
                {{ texts.information.columns.description }}
              </th>
              <th scope="col">
                {{ texts.information.columns.format }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="property in properties.required"
              :key="property.property"
            >
              <th scope="row">
                {{ property.property }}
              </th>
              <td>{{ property.description }}</td>
              <td v-if="property.formatValues">
                {{ property.format }} :
                <ul class="fr-tags-group fr-mb-0">
                  <li
                    v-for="value in property.formatValues"
                    :key="value"
                  >
                    <p class="fr-tag fr-tag--sm">
                      {{ value }}
                    </p>
                  </li>
                </ul>
              </td>
              <td v-else>
                {{ property.format }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h3 class="fr-mt-4w">
        {{ texts.information.optional }}
      </h3>
      <div class="fr-table fr-table--bordered fr-table--no-caption">
        <table>
          <caption>
            {{ texts.information.optionalCaption }}
          </caption>
          <thead>
            <tr>
              <th scope="col">
                {{ texts.information.columns.property }}
              </th>
              <th scope="col">
                {{ texts.information.columns.description }}
              </th>
              <th scope="col">
                {{ texts.information.columns.format }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="property in properties.optional"
              :key="property.property"
            >
              <th scope="row">
                {{ property.property }}
              </th>
              <td>{{ property.description }}</td>
              <td v-if="property.formatValues">
                {{ property.format }} :
                <ul class="fr-tags-group fr-mb-0">
                  <li
                    v-for="value in property.formatValues"
                    :key="value"
                  >
                    <p class="fr-tag fr-tag--sm">
                      {{ value }}
                    </p>
                  </li>
                </ul>
              </td>
              <td v-else>
                {{ property.format }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <div class="fr-callout">
      <p class="fr-callout__title fr-h4">
        {{ texts.question.title }}
      </p>
      <p class="fr-callout__text fr-mb-0">
        {{ texts.question.text }}<a
          href="https://github.com/datagouv/algos.data.gouv.fr"
          target="_blank"
          rel="noopener noreferrer"
        >{{ texts.question.link }}</a>.
      </p>
    </div>
  </UiPageBody>
</template>
