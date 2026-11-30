<script setup>
import { ref } from 'vue'
import { isConfigured } from './api'
import NameSearch from './components/NameSearch.vue'
import NameList from './components/NameList.vue'
import AdvancedSearch from './components/AdvancedSearch.vue'
import StatsView from './components/StatsView.vue'
import NameDetail from './components/NameDetail.vue'

const tabs = [
  { id: 'search', label: 'Névkereső' },
  { id: 'list', label: 'Névlista' },
  { id: 'advanced', label: 'Összetett keresés' },
  { id: 'stats', label: 'Statisztika' }
]
const tab = ref('search')
const selected = ref(null)
const statsName = ref('')

function openStats(name) {
  statsName.value = name
  selected.value = null
  tab.value = 'stats'
}
</script>

<template>
  <header class="top">
    <h1>Magyar keresztnevek</h1>
    <nav>
      <button v-for="t in tabs" :key="t.id" :class="{ on: tab === t.id }" @click="tab = t.id">
        {{ t.label }}
      </button>
    </nav>
  </header>

  <p v-if="!isConfigured" class="banner">
    Hiányzik az API-azonosító. Hozd létre a <code>.env</code> fájlt a <code>.env.example</code> alapján,
    írd be a <code>VITE_API_CLIENT_ID</code> és <code>VITE_API_KEY</code> értékét, majd indítsd újra a fejlesztői szervert.
  </p>

  <main>
    <NameSearch v-show="tab === 'search'" @select="selected = $event" />
    <NameList v-show="tab === 'list'" @select="selected = $event" />
    <AdvancedSearch v-show="tab === 'advanced'" @select="selected = $event" />
    <StatsView v-show="tab === 'stats'" :preset="statsName" />
  </main>

  <NameDetail v-if="selected" :name="selected" @close="selected = null" @stats="openStats" />
</template>
