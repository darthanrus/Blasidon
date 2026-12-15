<script setup>
import MainLayout from '../layouts/MainLayout.vue'
</script>

<template>
  <MainLayout>
    <section class="page-intro container not-found">
      <p class="eyebrow">404 / NOT FOUND</p>
      <h1>This page does not exist.</h1>
      <RouterLink class="button button-primary" to="/">Return home</RouterLink>
    </section>
  </MainLayout>
</template>
