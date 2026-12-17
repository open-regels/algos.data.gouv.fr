import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  extends: ['@datagouv/algos-web'],
  // an absolute path: a site that extends this one, such as cprmv-nl, would resolve ~ to its own folder
  css: [
    fileURLToPath(new URL('app/assets/main.css', import.meta.url)),
  ],
})
