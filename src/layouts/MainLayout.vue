<script setup>
import SiteHeader from '../components/navigation/SiteHeader.vue'
import SiteFooter from '../components/navigation/SiteFooter.vue'
</script>

<template>
  <div class="site-shell">
    <SiteHeader />
    <main class="main-content">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
