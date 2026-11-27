import { ref } from 'vue'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastMessage {
  id: number
  text: string
  type: ToastType
}

const messages = ref<ToastMessage[]>([])
let nextId = 0

export function useToast() {
  function showToast(text: string, type: ToastType = 'info') {
    const id = ++nextId
    messages.value.push({ id, text, type })

    setTimeout(() => {
      messages.value = messages.value.filter((message) => message.id !== id)
    }, 4000)
  }

  return { messages, showToast }
}
