<script setup>
import { reactive, ref, onMounted } from 'vue'
import { getNames } from '../api'
import { usePager } from '../usePager'
import { GROUPS } from '../labels'
import ResultList from './ResultList.vue'

defineEmits(['select'])

const blank = () => ({ firstLetter: '', sex: '', certificate: '', group: '', search: '', searchIn: 'name', limit: 20 })
const f = reactive(blank())
const applied = ref({})

const pager = reactive(
  usePager((pageToken) =>
    getNames({ ...applied.value, fields: 'sex,phonetic,certificate,group', pageToken })
  )
)

function apply() { applied.value = { ...f }; pager.reset() }
function clear() { Object.assign(f, blank()); apply() }
onMounted(apply)
</script>

<template>
  <section>
    <h2>Névlista</h2>
    <form class="filters" @submit.prevent="apply">
      <label>Kezdőbetű <input v-model.trim="f.firstLetter" maxlength="3" placeholder="A, Á, …" /></label>
      <label>Nem
        <select v-model="f.sex">
          <option value="">mind</option><option value="1">férfi</option>
          <option value="2">női</option><option value="3">uniszex</option>
        </select>
      </label>
      <label>Anyakönyvezhető
        <select v-model="f.certificate">
          <option value="">mind</option><option value="true">igen</option><option value="false">nem</option>
        </select>
      </label>
      <label>Eredet-csoport
        <select v-model="f.group">
          <option value="">mind</option>
          <option v-for="g in GROUPS" :key="g" :value="g">{{ g }}</option>
        </select>
      </label>
      <label>Szűrőszöveg <input v-model.trim="f.search" /></label>
      <label>Hol keressen
        <select v-model="f.searchIn">
          <option value="name">csak a névben</option><option value="all">névben és leírásban</option>
        </select>
      </label>
      <label>Oldalméret
        <select v-model.number="f.limit"><option>5</option><option>10</option><option>20</option></select>
      </label>
      <div class="actions">
        <button class="primary">Szűrés</button>
        <button type="button" @click="clear">Szűrők törlése</button>
      </div>
    </form>
    <ResultList :pager="pager" @select="$emit('select', $event)" />
  </section>
</template>
