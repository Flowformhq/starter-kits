<script setup lang="ts">
import type { Field, FieldState } from '../lib/flowform'

defineProps<{
  field: Field
  modelValue: string
  fieldState?: FieldState
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}

function onCheck(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked ? '1' : '0')
}
</script>

<template>
  <div v-if="!fieldState || fieldState.is_visible" class="space-y-1">
    <!-- Heading display -->
    <h3 v-if="field.field_type.component === 'heading-display'" class="text-lg font-semibold text-gray-900">
      {{ field.label }}
    </h3>

    <!-- Paragraph display -->
    <p v-else-if="field.field_type.component === 'paragraph-display'" class="text-gray-600">
      {{ field.description ?? field.label }}
    </p>

    <!-- Textarea -->
    <div v-else-if="field.field_type.component === 'textarea-input'">
      <label :for="field.code" class="block text-sm font-medium text-gray-700">
        {{ field.label }}
        <span v-if="fieldState?.is_required ?? field.is_required" class="text-red-500">*</span>
      </label>
      <textarea
        :id="field.code"
        :value="modelValue"
        :placeholder="field.placeholder ?? ''"
        :required="fieldState?.is_required ?? field.is_required"
        class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        @input="onInput"
      />
    </div>

    <!-- Select -->
    <div v-else-if="field.field_type.component === 'select-input'">
      <label :for="field.code" class="block text-sm font-medium text-gray-700">
        {{ field.label }}
        <span v-if="fieldState?.is_required ?? field.is_required" class="text-red-500">*</span>
      </label>
      <select
        :id="field.code"
        :value="modelValue"
        :required="fieldState?.is_required ?? field.is_required"
        class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        @change="onInput"
      >
        <option value="">Select...</option>
        <option
          v-for="opt in field.options"
          :key="opt.value"
          :value="opt.value"
        >
          {{ opt.label }}
        </option>
      </select>
    </div>

    <!-- Checkbox -->
    <div v-else-if="field.field_type.component === 'checkbox-input'" class="flex items-center gap-2">
      <input
        :id="field.code"
        type="checkbox"
        :checked="modelValue === '1'"
        class="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
        @change="onCheck"
      />
      <label :for="field.code" class="text-sm text-gray-700">
        {{ field.label }}
        <span v-if="fieldState?.is_required ?? field.is_required" class="text-red-500">*</span>
      </label>
    </div>

    <!-- Radio -->
    <div v-else-if="field.field_type.component === 'radio-input'">
      <label class="block text-sm font-medium text-gray-700">
        {{ field.label }}
        <span v-if="fieldState?.is_required ?? field.is_required" class="text-red-500">*</span>
      </label>
      <div class="mt-1 space-y-2">
        <div v-for="opt in field.options" :key="opt.value" class="flex items-center gap-2">
          <input
            :id="`${field.code}_${opt.value}`"
            type="radio"
            :name="field.code"
            :value="opt.value"
            :checked="modelValue === opt.value"
            class="h-4 w-4 border-gray-300 text-indigo-600 focus:ring-indigo-500"
            @change="emit('update:modelValue', opt.value)"
          />
          <label :for="`${field.code}_${opt.value}`" class="text-sm text-gray-700">{{ opt.label }}</label>
        </div>
      </div>
    </div>

    <!-- Date / Email / Number / File / Text (default) -->
    <div v-else>
      <label :for="field.code" class="block text-sm font-medium text-gray-700">
        {{ field.label }}
        <span v-if="fieldState?.is_required ?? field.is_required" class="text-red-500">*</span>
      </label>
      <input
        :id="field.code"
        :type="field.field_type.component === 'date-input' ? 'date'
          : field.field_type.component === 'email-input' ? 'email'
          : field.field_type.component === 'number-input' ? 'number'
          : field.field_type.component === 'file-input' ? 'file'
          : 'text'"
        :value="modelValue"
        :placeholder="field.placeholder ?? ''"
        :required="fieldState?.is_required ?? field.is_required"
        class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
        @input="onInput"
      />
    </div>

    <p v-if="field.description && field.field_type.component !== 'paragraph-display'" class="text-xs text-gray-500">
      {{ field.description }}
    </p>
  </div>
</template>
