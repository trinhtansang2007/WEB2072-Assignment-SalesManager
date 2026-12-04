<script setup>
defineProps({
  to: { type: String, default: "" },
});
</script>

<template>
  <router-link v-if="to" :to="to" class="brand-logo" aria-label="Sales Manager">
    <span class="brand-mark" aria-hidden="true">SM</span>
    <span class="brand-name">Sales Manager</span>
  </router-link>
  <div v-else class="brand-logo" aria-label="Sales Manager">
    <span class="brand-mark" aria-hidden="true">SM</span>
    <span class="brand-name">Sales Manager</span>
  </div>
</template>
