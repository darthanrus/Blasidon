<script setup>
import MainLayout from '../layouts/MainLayout.vue'
import SectionHeading from '../components/ui/SectionHeading.vue'
</script>

<template>
  <MainLayout>
    <section class="page-intro container">
      <SectionHeading
        eyebrow="ABOUT BLASIDON"
        title="A project with room to grow."
        description="This page is a structural placeholder. Add the real story, purpose, people, principles and milestones when those details are ready."
      />
    </section>
    <section class="container content-grid">
      <article class="content-card">
        <p class="eyebrow">01 / PURPOSE</p>
        <h3>Why it exists</h3>
        <p>Replace this text with the purpose and central idea behind Blasidon.</p>
      </article>
      <article class="content-card">
        <p class="eyebrow">02 / DIRECTION</p>
        <h3>Where it is going</h3>
        <p>Describe the long-term direction, goals and experience you want to create.</p>
      </article>
      <article class="content-card">
        <p class="eyebrow">03 / PRINCIPLES</p>
        <h3>What guides it</h3>
        <p>Add the principles and standards that will shape the project.</p>
      </article>
    </section>
  </MainLayout>
</template>
