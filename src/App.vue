<script setup lang="ts">
import { RouterView } from 'vue-router'
import ToastNotifications from '@/components/ToastNotifications.vue'
</script>

<template>
  <div data-theme="dark" class="min-h-screen bg-base-200 text-base-content">
    <RouterView />
    <ToastNotifications />
  </div>
</template>
