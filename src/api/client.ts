import axios from 'axios'
import { useSessionsStore } from '@/stores/sessions'

export const apiClient = axios.create({
  baseURL: 'https://wurger-palantir.duckdns.org/demo-api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

apiClient.interceptors.request.use((config) => {
  const sessionsStore = useSessionsStore()
  const sessionId = sessionsStore.activeSessionId

  if (sessionId) {
    config.headers.set('X-Session-ID', sessionId)
  } else {
    config.headers.delete('X-Session-ID')
  }

  return config
})

import { useToast } from '@/composables/useToast'

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const { showToast } = useToast()

    if (axios.isAxiosError(error)) {
      const status = error.response?.status

      if (status === 404) {
        showToast('Сесію або ресурс не знайдено', 'warning')
      } else if (status === 409) {
        showToast('Автомат заклинило! Використайте бомбу.', 'warning')
      } else if (status === 422) {
        showToast('Перевірте правильність введених даних', 'error')
      } else if (!error.response) {
        showToast('Немає з’єднання із сервером', 'error')
      } else {
        showToast('Помилка сервера. Спробуйте ще раз.', 'error')
      }
    } else {
      showToast('Сталася невідома помилка', 'error')
    }

    return Promise.reject(error)
  },
)
