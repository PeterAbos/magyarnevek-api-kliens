<script setup>
import { ref, watch } from 'vue'
import { getNames } from '../api'

const emit = defineEmits(['select'])
const text = ref('')
const hints = ref([])
const msg = ref('')
let timer
let seq = 0

async function lookup(t) {
  const mine = ++seq
  try {
    const r = await getNames({ search: t, limit: 20 })
    if (mine !== seq) return
    hints.value = (r.data || []).map((x) => x.name)
    msg.value = ''
  } catch (e) {
    if (mine !== seq) return
    hints.value = []
    msg.value = e.message
  }
}

// Gépelés közben javaslatok (a percenkénti kérésszám miatt késleltetve)
watch(text, (v) => {
  clearTimeout(timer)
  const t = v.trim()
  if (t.length < 2) { hints.value = []; msg.value = ''; return }
  timer = setTimeout(() => lookup(t), 450)
})

async function submit() {
  const t = text.value.trim()
  if (!t) return
  clearTimeout(timer)
  await lookup(t)
  const exact = hints.value.find((n) => n.toLowerCase() === t.toLowerCase())
  if (exact) emit('select', exact)
  else if (hints.value.length === 1) emit('select', hints.value[0])
  else if (!hints.value.length && !msg.value) msg.value = `Nincs „${t}” kezdetű név az adatbázisban.`
}
</script>

<template>
  <section>
    <h2>Keresés névre</h2>
    <form class="inline" @submit.prevent="submit">
      <input v-model="text" type="search" placeholder="Pl. Attila" autocomplete="off" aria-label="Név" />
      <button class="primary">Keresés</button>
    </form>
    <p v-if="msg" class="error">{{ msg }}</p>
    <p v-else-if="hints.length > 1" class="muted">{{ hints.length }} egyező név, válassz:</p>
    <div class="chips">
      <button v-for="h in hints" :key="h" class="chip" @click="emit('select', h)">{{ h }}</button>
    </div>
  </section>
</template>
