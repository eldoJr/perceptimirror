<script setup lang="ts">
defineProps<{ label: string; hint?: string; disabled?: boolean }>()
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <label class="row" :class="{ off: disabled }">
    <span class="text">
      <span class="label">{{ label }}</span>
      <span v-if="hint" class="hint">{{ hint }}</span>
    </span>
    <input v-model="model" type="checkbox" role="switch" :disabled="disabled" />
  </label>
</template>

<style scoped>
.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 7px 0; cursor: pointer; }
.row + .row { border-top: 1px solid var(--border); }
.row.off { opacity: .5; cursor: not-allowed; }
.text { display: flex; flex-direction: column; }
.hint { color: var(--muted); font-size: 11.5px; }
input { appearance: none; flex: none; width: 28px; height: 16px; border-radius: 999px; background: var(--border-strong); position: relative; cursor: inherit; transition: background .15s; margin: 0; }
input::after { content: ''; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: #fff; transition: transform .15s; }
input:checked { background: var(--accent); }
input:checked::after { transform: translateX(12px); background: var(--accent-ink); }
</style>
