<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import VideoStage from './components/VideoStage.vue'
import EmotionBars from './components/EmotionBars.vue'
import PrivacyPanel from './components/PrivacyPanel.vue'
import FeedbackPanel from './components/FeedbackPanel.vue'

const root = ref<HTMLElement>()
const year = new Date().getFullYear()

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
      <h1 class="brand">
        <img src="/favicon.svg" alt="" width="22" height="22" />
        Percepti<span>Mirror</span>
      </h1>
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
    <footer class="foot reveal">
      <span>
        Designed and built by
        <a href="https://github.com/eldoJr" target="_blank" rel="noopener">Eldo Macuacua</a>
      </span>
      <span class="links">
        <a href="https://github.com/eldoJr/perceptimirror" target="_blank" rel="noopener">Source</a>
        <span aria-hidden="true">·</span>
        <span>© {{ year }}</span>
      </span>
    </footer>
  </div>
</template>

<style scoped>
.app { max-width: 1040px; margin: 0 auto; padding: 24px 20px 40px; }
.top { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
.brand { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600; letter-spacing: -.01em; }
.brand img { display: block; }
.brand span { color: var(--accent); }
.tagline { color: var(--muted); font-size: 12px; }
.grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 14px; align-items: start; }
.col { display: grid; gap: 14px; }
.foot { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 28px; padding-top: 14px; border-top: 1px solid var(--border); color: var(--muted); font-size: 12px; }
.foot a { color: var(--text); text-decoration: none; }
.foot a:hover { color: var(--accent); }
.links { display: flex; gap: 8px; }
@media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>
