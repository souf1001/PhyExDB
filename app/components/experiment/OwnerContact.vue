<script setup lang="ts">
const { owner } = defineProps<{
  owner?: ExperimentDetail["owner"]
}>()
</script>

<template>
  <div
    v-if="owner"
    class="flex items-center gap-2 rounded-md border px-3 py-2 text-sm text-muted-foreground"
  >
    <Icon
      name="heroicons:user"
      class="w-4 h-4"
    />
    <span class="font-medium">Eigentümer:in:</span>
    <span v-if="owner.email">
      {{ owner.name }} ·
      <a
        :href="`mailto:${owner.email}`"
        class="underline"
      >{{ owner.email }}</a>
    </span>
    <span v-else>Konto gelöscht</span>
  </div>
</template>
