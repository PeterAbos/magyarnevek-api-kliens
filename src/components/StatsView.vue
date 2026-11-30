<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { getStats } from '../api'
import { SEX } from '../labels'

const props = defineProps({ preset: { type: String, default: '' } })

const f = reactive({ name: '', year: '', compare: '', sex: '', limit: 20 })
const rows = ref([])
const usedCompare = ref(false)
const loading = ref(false)
const loaded = ref(false)
const error = ref('')

async function run() {
  loading.value = true
  error.value = ''
  try {
    const r = await getStats({
      name: f.name.replace(/\s*,\s*/g, ',').trim(),
      year: f.year.trim(), compare: f.compare.replace(/\s/g, ''), sex: f.sex, limit: f.limit
    })
    rows.value = r.data || []
    usedCompare.value = Boolean(f.compare.trim())
    loaded.value = true
  } catch (e) {
    error.value = e.message
    rows.value = []
  } finally {
    loading.value = false
  }
}

// A névlapról érkező név automatikusan kitöltődik és lekérdezésre kerül
watch(() => props.preset, (n) => { if (n) { f.name = n; f.year = ''; f.compare = ''; run() } })

const maxFirst = computed(() => Math.max(1, ...rows.value.map((r) => r.first || 0)))

// Összehasonlító nézet: sorok = nevek, oszlopok = évek
const pivot = computed(() => {
  const years = [...new Set(rows.value.map((r) => r.year))].sort()
  const map = new Map()
  for (const r of rows.value) {
    const k = `${r.name}|${r.sex}`
    if (!map.has(k)) map.set(k, { name: r.name, sex: r.sex, byYear: {} })
    map.get(k).byYear[r.year] = r
  }
  return { years, rows: [...map.values()] }
})
</script>

<template>
  <section>
    <h2>Névstatisztika</h2>
    <p class="muted">Hivatalos anyakönyvi adatok: hányszor adták az adott nevet első és második névként.</p>
    <form class="filters" @submit.prevent="run">
      <label>Név vagy nevek <input v-model="f.name" placeholder="Anna, Péter" /></label>
      <label>Év vagy időszak <input v-model="f.year" placeholder="2020 vagy 1995-1999" /></label>
      <label>Évek összehasonlítása <input v-model="f.compare" placeholder="2020,2021" /></label>
      <label>Nem
        <select v-model="f.sex">
          <option value="">mind</option><option value="1">férfi</option>
          <option value="2">női</option><option value="3">uniszex</option>
        </select>
      </label>
      <label>Max. találat <input v-model.number="f.limit" type="number" min="1" max="20" /></label>
      <div class="actions"><button class="primary" :disabled="loading">Lekérdezés</button></div>
    </form>

    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="loaded && !rows.length" class="muted">Nincs találat.</p>

    <div v-if="rows.length" class="scroll" :class="{ dim: loading }">
      <table v-if="usedCompare">
        <thead>
          <tr><th>Név</th><th v-for="y in pivot.years" :key="y">{{ y }}<small> első / második</small></th></tr>
        </thead>
        <tbody>
          <tr v-for="r in pivot.rows" :key="r.name + r.sex">
            <th>{{ r.name }} <small>{{ SEX[r.sex] }}</small></th>
            <td v-for="y in pivot.years" :key="y">
              {{ r.byYear[y] ? `${r.byYear[y].first} / ${r.byYear[y].middle}` : '–' }}
            </td>
          </tr>
        </tbody>
      </table>

      <table v-else>
        <thead><tr><th>Név</th><th>Nem</th><th>Év</th><th>Első név</th><th>Második név</th></tr></thead>
        <tbody>
          <tr v-for="r in rows" :key="r.name + r.year + r.sex">
            <th>{{ r.name }}</th>
            <td>{{ SEX[r.sex] }}</td>
            <td>{{ r.year }}</td>
            <td>
              <span class="bar" :style="{ width: (r.first / maxFirst) * 100 + 'px' }"></span>{{ r.first }}
            </td>
            <td>{{ r.middle }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
