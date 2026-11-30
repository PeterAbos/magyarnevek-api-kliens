<script setup>
import { SEX } from '../labels'
defineProps({ pager: { type: Object, required: true } })
defineEmits(['select'])
</script>

<template>
  <p v-if="pager.error" class="error">{{ pager.error }}</p>
  <p v-else-if="pager.loaded && !pager.items.length" class="muted">Nincs találat a megadott szűrőkkel.</p>

  <ul class="rows" :class="{ dim: pager.loading }">
    <li v-for="n in pager.items" :key="n.name">
      <button @click="$emit('select', n.name)">
        <span class="nm">{{ n.name }}</span>
        <span class="ph">{{ n.phonetic }}</span>
        <span class="tags">
          <span v-if="n.sex" class="tag">{{ SEX[n.sex] }}</span>
          <span v-if="n.certificate === false" class="tag warn">nem anyakönyvezhető</span>
          <span v-if="n.group !== undefined && n.group !== null" class="tag">csoport: {{ n.group }}</span>
        </span>
      </button>
    </li>
  </ul>

  <div v-if="pager.loaded" class="pager">
    <button :disabled="pager.loading || pager.page === 0" @click="pager.prev()">Előző oldal</button>
    <span>{{ pager.page + 1 }}. oldal</span>
    <button :disabled="pager.loading || !pager.nextToken" @click="pager.next()">Következő oldal</button>
  </div>
</template>
