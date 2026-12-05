<script setup lang="ts">
import { useFlowForm } from '../composables/useFlowForm'
import FieldRenderer from './FieldRenderer.vue'
import type { FlowFormClient } from '../lib/flowform'

const props = defineProps<{
  client: FlowFormClient
  formUuid: string
  /** Show a "Back to forms" button after completion; listen for the `back` event. */
  showBack?: boolean
}>()

const emit = defineEmits<{ back: [] }>()

const {
  schema,
  currentStep,
  progress,
  fieldStates,
  values,
  loading,
  error,
  completed,
  setValue,
  nextStep,
  prevStep,
  submitForm,
} = useFlowForm(props.client, props.formUuid)

function isLastStep(): boolean {
  if (!schema.value || !currentStep.value) return false
  return currentStep.value.step_number === schema.value.steps.length
}
</script>

<template>
  <div v-if="loading" class="flex items-center justify-center py-12">
    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
  </div>

  <div v-else-if="error" class="rounded-md bg-red-50 p-4">
    <p class="text-sm text-red-700">{{ error }}</p>
  </div>

  <div v-else-if="completed" class="text-center py-12">
    <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
      <svg class="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    </div>
    <h2 class="mt-4 text-xl font-semibold text-gray-900">Form submitted!</h2>
    <p class="mt-2 text-gray-600">Thank you for your response.</p>
    <button
      v-if="showBack"
      class="mt-6 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      @click="emit('back')"
    >
      Back to forms
    </button>
  </div>

  <div v-else-if="schema && currentStep" class="max-w-2xl mx-auto space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-gray-900">{{ schema.name }}</h1>
      <p v-if="schema.description" class="mt-1 text-gray-600">{{ schema.description }}</p>
    </div>

    <div class="flex items-center gap-2 text-sm text-gray-500">
      <span>Step {{ currentStep.step_number }} of {{ schema.steps.length }}</span>
      <div class="flex-1 h-2 rounded-full bg-gray-200">
        <div
          class="h-2 rounded-full bg-indigo-600 transition-all"
          :style="{ width: `${progress}%` }"
        />
      </div>
      <span>{{ Math.round(progress) }}%</span>
    </div>

    <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm space-y-4">
      <div>
        <h2 class="text-lg font-semibold text-gray-900">{{ currentStep.title }}</h2>
        <p v-if="currentStep.description" class="text-sm text-gray-600">{{ currentStep.description }}</p>
      </div>

      <FieldRenderer
        v-for="field in currentStep.fields"
        :key="field.id"
        :field="field"
        :model-value="values[field.code] ?? ''"
        :field-state="fieldStates[field.code]"
        @update:model-value="(v: string) => setValue(field.code, v)"
      />

      <div class="flex justify-between pt-4 border-t border-gray-100">
        <button
          v-if="currentStep.step_number > 1"
          class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          @click="prevStep"
        >
          Previous
        </button>
        <div v-else />

        <button
          v-if="isLastStep()"
          class="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          @click="submitForm"
        >
          Submit
        </button>
        <button
          v-else
          class="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          @click="nextStep"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>
