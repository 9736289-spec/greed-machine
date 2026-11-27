<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { messages } = useToast()
</script>

<template>
  <div class="toast toast-top toast-end z-50">
    <div
      v-for="message in messages"
      :key="message.id"
      class="alert shadow-lg"
      :class="{
        'alert-success': message.type === 'success',
        'alert-error': message.type === 'error',
        'alert-warning': message.type === 'warning',
        'alert-info': message.type === 'info',
      }"
    >
      <span>{{ message.text }}</span>
    </div>
  </div>
</template>
