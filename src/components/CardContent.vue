<script setup>
import { cardBody } from '../lib/core.js'
defineProps({ card: Object })
</script>

<!-- cardBody() escape toàn bộ chữ của người dùng -->
<template>
  <div class="cb">
    <div v-html="cardBody(card.body)"></div>
    <p v-if="card.trap" class="trap"><b>Bẫy:</b> {{ card.trap }}</p>
  </div>
  <ul v-if="card.keywords.length" class="kw" aria-label="Từ khoá"><li v-for="k in card.keywords" :key="k">{{ k }}</li></ul>
</template>
