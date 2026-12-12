<script lang="ts" setup>
const { data: experiment, error } = await useFetch<ExperimentDetail>(`/api/experiments/${getSlug()}`)

if (error.value || !experiment.value) {
  // keep 401 so the error page sends guests to the login
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: "Versuch nicht gefunden", fatal: true })
}

useSchemaOrg([
  defineArticle({
    title: experiment.value?.name,
    description: experiment.value?.sections?.[0]?.text,
  }),
])
</script>

<template>
  <ExperimentDetail
    :experiment="experiment"
  />
</template>
