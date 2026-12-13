<script setup lang="ts">
import { useSession } from '../stores/session'
import ToggleRow from './ToggleRow.vue'
const s = useSession()
</script>

<template>
  <section class="panel" aria-label="Privacy">
    <h2>Privacy</h2>
    <ToggleRow v-model="s.blurPreview" label="Blur preview" hint="Hide your face on screen. Analysis still runs." />
    <ToggleRow v-model="s.feedbackOptIn" label="Allow feedback" hint="Lets you save corrections to this browser." />
    <ToggleRow v-model="s.saveCrops" :disabled="!s.feedbackOptIn" label="Include face crop" hint="Adds a 64×64 grayscale crop to each saved correction." />
    <p class="note">
      This reads facial expressions, not feelings. A smile can hide sadness and a neutral face can hide joy. Treat results as a rough
      guess about how a face looks, never as a measure of how someone feels.
    </p>
  </section>
</template>

<style scoped>
.note { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border); color: var(--muted); font-size: 11.5px; }
</style>
