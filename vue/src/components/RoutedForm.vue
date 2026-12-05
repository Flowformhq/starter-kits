<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import FormRenderer from './FormRenderer.vue'
import type { FlowFormClient } from '../lib/flowform'

defineProps<{ client: FlowFormClient }>()

const route = useRoute()
const router = useRouter()
</script>

<template>
  <FormRenderer
    :client="client"
    :form-uuid="String(route.params.uuid)"
    show-back
    @back="router.push('/')"
  />
</template>
