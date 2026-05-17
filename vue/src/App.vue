<script setup lang="ts">
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <nav class="border-b border-gray-200 bg-white">
      <div class="mx-auto max-w-4xl px-4 py-3 flex items-center gap-2">
        <span class="text-lg font-bold text-indigo-600">FlowForm</span>
        <span class="text-sm text-gray-400">Vue Starter</span>
      </div>
    </nav>
    <main class="mx-auto max-w-4xl px-4 py-8">
      <router-view />
    </main>
  </div>
</template>
