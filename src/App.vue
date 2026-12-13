<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import VideoStage from './components/VideoStage.vue'
import EmotionBars from './components/EmotionBars.vue'
import PrivacyPanel from './components/PrivacyPanel.vue'
import FeedbackPanel from './components/FeedbackPanel.vue'

const root = ref<HTMLElement>()

onMounted(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })
  tl.from('.brand', { opacity: 0, y: -6, duration: 0.5 })
    .from('.reveal', { opacity: 0, y: 12, duration: 0.55, stagger: 0.08 }, '-=0.25')
})
</script>

<template>
  <div ref="root" class="app">
    <header class="top">
      <h1 class="brand">Percepti<span>Mirror</span></h1>
      <p class="tagline">On-device expression analysis. Video never leaves this tab.</p>
    </header>
    <main class="grid">
      <div class="col reveal"><VideoStage /></div>
      <div class="col">
        <div class="reveal"><EmotionBars /></div>
        <div class="reveal"><FeedbackPanel /></div>
        <div class="reveal"><PrivacyPanel /></div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.app { max-width: 1040px; margin: 0 auto; padding: 24px 20px 40px; }
.top { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
.brand { font-size: 15px; font-weight: 600; letter-spacing: -.01em; }
.brand span { color: var(--accent); }
.tagline { color: var(--muted); font-size: 12px; }
.grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 14px; align-items: start; }
.col { display: grid; gap: 14px; }
@media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>
