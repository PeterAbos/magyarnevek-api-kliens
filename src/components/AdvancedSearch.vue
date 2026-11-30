<script setup>
import { reactive, ref } from 'vue'
import { searchNames, cleanParams } from '../api'
import { usePager } from '../usePager'
import { GROUPS } from '../labels'
import ResultList from './ResultList.vue'

defineEmits(['select'])

const blank = () => ({
  q: '', sex: '', certificate: '', group: '', nameStart: '', nameEnd: '', descContains: '',
  vhLow: false, vhMixed: false, vhHigh: false,
  containVowels: '', containVowelsOnly: false, containConsonants: '', containConsonantsOnly: false,
  syllableMin: '', syllableMax: '', namedayFrom: '', namedayTo: ''
})
const f = reactive(blank())
const applied = ref({})
const hint = ref('')

const t = (v) => (v ? 'true' : '')
const noSpace = (s) => s.replace(/\s/g, '')
// <input type="date"> értékéből ("2026-03-15") hónap-nap ("3-15")
const md = (v) => (v ? `${+v.split('-')[1]}-${+v.split('-')[2]}` : '')

const pager = reactive(
  usePager((pageToken) =>
    searchNames({ ...applied.value, fields: 'sex,phonetic,certificate,group', pageToken })
  )
)

function submit() {
  const p = cleanParams({
    q: f.q.trim(), sex: f.sex, certificate: f.certificate, group: f.group,
    nameStart: f.nameStart.trim(), nameEnd: f.nameEnd.trim(), descContains: f.descContains.trim(),
    vhLow: t(f.vhLow), vhMixed: t(f.vhMixed), vhHigh: t(f.vhHigh),
    containVowels: noSpace(f.containVowels), containVowelsOnly: t(f.containVowelsOnly),
    containConsonants: noSpace(f.containConsonants), containConsonantsOnly: t(f.containConsonantsOnly),
    syllableMin: f.syllableMin, syllableMax: f.syllableMax,
    namedayFrom: md(f.namedayFrom), namedayTo: md(f.namedayTo)
  })
  if (!Object.keys(p).length) { hint.value = 'Adj meg legalább egy szűrőt.'; return }
  hint.value = ''
  p.limit = 20
  applied.value = p
  pager.reset()
}
function clear() { Object.assign(f, blank()); hint.value = '' }
</script>

<template>
  <section>
    <h2>Összetett keresés</h2>
    <p class="muted">A szűrők együtt érvényesülnek (ÉS kapcsolat). Legalább egyet meg kell adni.</p>
    <form class="filters" @submit.prevent="submit">
      <label>Szöveg a névben vagy leírásban <input v-model="f.q" /></label>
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
        <select v-model="f.group"><option value="">mind</option><option v-for="g in GROUPS" :key="g" :value="g">{{ g }}</option></select>
      </label>
      <label>Név eleje <input v-model="f.nameStart" /></label>
      <label>Név vége <input v-model="f.nameEnd" /></label>
      <label>A leírás tartalmazza <input v-model="f.descContains" /></label>
      <label>Szótagszám legalább <input v-model="f.syllableMin" type="number" min="1" /></label>
      <label>Szótagszám legfeljebb <input v-model="f.syllableMax" type="number" min="1" /></label>
      <label>Névnap ettől <input v-model="f.namedayFrom" type="date" /></label>
      <label>Névnap eddig <input v-model="f.namedayTo" type="date" /></label>
      <label>Magánhangzók, amiket tartalmaz <input v-model="f.containVowels" placeholder="a,e" /></label>
      <label class="check"><input v-model="f.containVowelsOnly" type="checkbox" /> csak ezeket a magánhangzókat</label>
      <label>Mássalhangzók, amiket tartalmaz <input v-model="f.containConsonants" placeholder="r,cs,ty" /></label>
      <label class="check"><input v-model="f.containConsonantsOnly" type="checkbox" /> csak ezeket a mássalhangzókat</label>
      <fieldset>
        <legend>Magánhangzó-harmónia</legend>
        <label class="check"><input v-model="f.vhLow" type="checkbox" /> mély</label>
        <label class="check"><input v-model="f.vhMixed" type="checkbox" /> vegyes</label>
        <label class="check"><input v-model="f.vhHigh" type="checkbox" /> magas</label>
      </fieldset>
      <div class="actions">
        <button class="primary">Keresés</button>
        <button type="button" @click="clear">Szűrők törlése</button>
      </div>
    </form>
    <p v-if="hint" class="error">{{ hint }}</p>
    <ResultList :pager="pager" @select="$emit('select', $event)" />
  </section>
</template>
