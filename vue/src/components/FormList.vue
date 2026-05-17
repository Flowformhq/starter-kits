<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import type { FlowFormClient, Form } from '../lib/flowform'

const props = defineProps<{
  client: FlowFormClient
}>()

const forms = ref<Form[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    const res = await props.client.getForms()
    forms.value = res.data
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Failed to load forms'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <h1 class="text-2xl font-bold text-gray-900">Available Forms</h1>

    <div v-if="loading" class="flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
    </div>

    <div v-else-if="error" class="rounded-md bg-red-50 p-4">
      <p class="text-sm text-red-700">{{ error }}</p>
      <p class="mt-1 text-xs text-red-500">Make sure VITE_FLOWFORM_URL is set correctly in your .env file.</p>
    </div>

    <div v-else-if="forms.length === 0" class="text-center py-12 text-gray-500">
      No active forms found.
    </div>

    <div v-else class="grid gap-4">
      <RouterLink
        v-for="form in forms"
        :key="form.uuid"
        :to="`/forms/${form.uuid}`"
        class="block rounded-lg border border-gray-200 bg-white p-6 shadow-sm hover:border-indigo-300 hover:shadow-md transition"
      >
        <h2 class="text-lg font-semibold text-gray-900">{{ form.name }}</h2>
        <p v-if="form.description" class="mt-1 text-sm text-gray-600">{{ form.description }}</p>
        <p class="mt-2 text-xs text-gray-400">Created {{ new Date(form.created_at).toLocaleDateString() }}</p>
      </RouterLink>
    </div>
  </div>
</template>
