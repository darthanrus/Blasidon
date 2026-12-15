<script setup>
import { ref } from 'vue'
import MainLayout from '../layouts/MainLayout.vue'
import SectionHeading from '../components/ui/SectionHeading.vue'

const interactionCount = ref(0)
</script>

<template>
  <MainLayout>
    <section class="hero container">
      <p class="eyebrow">THE BLASIDON PROJECT</p>
      <h1>A foundation for<br /><span>what comes next.</span></h1>
      <p class="hero-copy">
        Blasidon is ready to take shape. This starter gives the project a clean,
        modular foundation for new pages, features and experiences.
      </p>
      <div class="hero-actions">
        <RouterLink class="button button-primary" to="/about">Explore the project</RouterLink>
        <a class="button button-secondary" href="#starter">View starter interaction</a>
      </div>
    </section>

    <section id="starter" class="container starter-section">
      <SectionHeading
        eyebrow="FOUNDATION CHECK"
        title="The application is running."
        description="A small sample interaction confirms that Vue is mounted and reactive."
      />
      <div class="demo-panel">
        <div>
          <p class="demo-label">INTERACTION COUNTER</p>
          <strong class="demo-number" aria-live="polite">{{ interactionCount }}</strong>
        </div>
        <div class="demo-actions">
          <button class="button button-secondary" @click="interactionCount--">Decrease</button>
          <button class="button button-primary" @click="interactionCount++">Increase</button>
          <button class="button button-quiet" @click="interactionCount = 0">Reset</button>
        </div>
      </div>
    </section>
  </MainLayout>
</template>
