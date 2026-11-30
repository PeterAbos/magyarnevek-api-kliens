<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { getFullName } from '../api'
import { SEX } from '../labels'

const props = defineProps({ name: { type: String, required: true } })
const emit = defineEmits(['close', 'stats'])

const loading = ref(true)
const info = ref({})
const days = ref({})
const forms = ref({})
let seq = 0

// Egy Promise.allSettled elem -> { value } | { empty } | { error }
const unwrap = (r) =>
  r.status === 'fulfilled' ? { value: r.value }
  : r.reason?.status === 404 ? { empty: true }
  : { error: r.reason?.message || 'Ismeretlen hiba' }

async function load() {
  const mine = ++seq
  loading.value = true
  const [a, b, c] = await getFullName(props.name)
  if (mine !== seq) return
  info.value = unwrap(a)
  days.value = unwrap(b)
  forms.value = unwrap(c)
  loading.value = false
}
watch(() => props.name, load, { immediate: true })

const onKey = (e) => e.key === 'Escape' && emit('close')
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

const FORM_LABELS = { latin: 'Latin', cyrillic: 'Cirill', greek: 'Görög' }
</script>

<template>
  <div class="overlay" @click.self="emit('close')">
    <article class="sheet" role="dialog" aria-modal="true" :aria-label="name">
      <button class="close" aria-label="Bezárás" @click="emit('close')">×</button>
      <h2 class="big">{{ name }}</h2>
      <p v-if="loading" class="muted">Betöltés…</p>

      <template v-else>
        <section>
          <h3>Adatok</h3>
          <p v-if="info.error" class="error">{{ info.error }}</p>
          <p v-else-if="info.empty" class="muted">Nincs adat.</p>
          <template v-else>
            <div class="tags">
              <span v-if="info.value.sex" class="tag">{{ SEX[info.value.sex] }}</span>
              <span class="tag" :class="{ warn: info.value.certificate === false }">
                {{ info.value.certificate ? 'anyakönyvezhető' : 'nem anyakönyvezhető' }}
              </span>
              <span v-if="info.value.group !== undefined" class="tag">csoport: {{ info.value.group }}</span>
            </div>
            <p v-if="info.value.phonetic" class="ph">Kiejtés: {{ info.value.phonetic }}</p>
            <p v-if="info.value.description">{{ info.value.description }}</p>
            <p v-if="info.value.descriptionEnglish" class="muted" lang="en">{{ info.value.descriptionEnglish }}</p>
          </template>
        </section>

        <section>
          <h3>Névnapok</h3>
          <p v-if="days.error" class="error">{{ days.error }}</p>
          <p v-else-if="days.empty || !days.value.dates?.length" class="muted">Nincs adat.</p>
          <ul v-else class="chips">
            <li v-for="d in days.value.dates" :key="d.iso" class="chip" :class="{ main: d.main }">
              {{ d.hu }}<small v-if="d.main"> fő névnap</small>
            </li>
          </ul>
        </section>

        <section>
          <h3>Történelmi névformák</h3>
          <p v-if="forms.error" class="error">{{ forms.error }}</p>
          <p v-else-if="forms.empty" class="muted">Nincs adat.</p>
          <dl v-else class="forms">
            <template v-for="(label, key) in FORM_LABELS" :key="key">
              <dt>{{ label }}</dt>
              <dd>{{ forms.value.forms?.[key]?.join(', ') || '–' }}</dd>
            </template>
          </dl>
        </section>

        <button @click="emit('stats', name)">Népszerűségi statisztika</button>
      </template>
    </article>
  </div>
</template>
