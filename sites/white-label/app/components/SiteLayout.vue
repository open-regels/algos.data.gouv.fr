<script setup lang="ts">
import { routes } from '@datagouv/algos-web/routes'

const { siteName } = useAppConfig()
const messages = useMessages()
const localePath = useLocalePath()
const localized = useLocalizedText()
const languages = useLanguageLinks()
</script>

<template>
  <a
    class="skip-link"
    href="#content"
  >
    {{ messages.site.skipToContent }}
  </a>
  <header class="site-header">
    <NuxtLink
      class="site-name"
      :to="localePath(routes.catalogue)"
    >
      {{ localized(siteName) }}
    </NuxtLink>
    <nav
      class="site-languages"
      :aria-label="messages.site.languageNavigation"
    >
      <ul class="site-languages-list">
        <li
          v-for="language in languages"
          :key="language.locale"
        >
          <NuxtLink
            :to="language.to"
            :hreflang="language.locale"
            :lang="language.locale"
            :aria-current="language.current ? 'true' : undefined"
          >
            {{ language.label }}
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </header>
  <main
    id="content"
    tabindex="-1"
  >
    <slot />
  </main>
</template>

<style scoped>
.skip-link {
  position: absolute;
  top: var(--space-1);
  left: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border: 1px solid var(--color-border);
  background: var(--color-background);
  transform: translateY(-200%);
}

.skip-link:focus {
  transform: none;
}

.site-header {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-2);
  align-items: baseline;
  justify-content: space-between;
  padding: var(--space-2) max(var(--space-2), (100% - var(--width-page)) / 2);
  border-bottom: 1px solid var(--color-border);
}

.site-name {
  color: var(--color-text);
  font-size: var(--font-size-large);
  font-weight: 700;
  text-decoration: none;
}

.site-languages-list {
  display: flex;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--font-size-small);
}

.site-languages-list [aria-current] {
  color: var(--color-text);
  font-weight: 600;
  text-decoration: none;
}
</style>
