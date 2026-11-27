import { defineStore } from 'pinia'
import { ref } from 'vue'
import { greedApi } from '@/api/greed'

import type { GameState, SavedSession } from '@/types/game'

const SESSIONS_KEY = 'greed_saved_sessions'
const ACTIVE_KEY = 'greed_active_session'

function loadSavedSessions(): SavedSession[] {
  try {
    const saved = localStorage.getItem(SESSIONS_KEY)
    return saved ? (JSON.parse(saved) as SavedSession[]) : []
  } catch {
    return []
  }
}

export const useSessionsStore = defineStore('sessions', () => {
  const sessions = ref<SavedSession[]>(loadSavedSessions())

  const activeSessionId = ref<string | null>(
    localStorage.getItem(ACTIVE_KEY),
  )

  const gameState = ref<GameState | null>(null)
  const loading = ref(false)

  function saveSessions() {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.value))
  }

  function activateSession(sessionId: string) {
    activeSessionId.value = sessionId
    localStorage.setItem(ACTIVE_KEY, sessionId)
  }

  function rememberSession(state: GameState) {
    const session: SavedSession = {
      id: state.session_id,
      name: state.name,
      characterId: state.character.id,
    }

    const index = sessions.value.findIndex(
      (item) => item.id === session.id,
    )

    if (index === -1) {
      sessions.value.push(session)
    } else {
      sessions.value[index] = session
    }

    saveSessions()
  }

  async function createSession(
    characterId: string,
    customName: string,
  ) {
    loading.value = true

    try {
      const state = await greedApi.createSession({
        character_id: characterId,
        custom_name: customName,
      })

      rememberSession(state)
      activateSession(state.session_id)
      gameState.value = state

      return state
    } finally {
      loading.value = false
    }
  }

  async function connectSession(sessionId: string) {
    loading.value = true

    try {
      const verified = await greedApi.verifySession(sessionId)

      if (!verified.valid) {
        throw new Error('Сесію не знайдено')
      }

      activateSession(verified.session_id)

      const state = await greedApi.getState()

      gameState.value = state
      rememberSession(state)

      return state
    } finally {
      loading.value = false
    }
  }

  async function refreshState() {
    if (!activeSessionId.value) return

    loading.value = true

    try {
      gameState.value = await greedApi.getState()
      return gameState.value
    } finally {
      loading.value = false
    }
  }

  // Донат монети
  async function donate() {
    if (!activeSessionId.value || !gameState.value) return

    loading.value = true

    try {
      const result = await greedApi.donate()

      await refreshState()

      return result
    } catch (error) {
      // Навіть після помилки 409 стан автомата міг змінитися
      try {
        await refreshState()
      } catch {
        // Основну помилку обробить Axios Interceptor
      }

      throw error
    } finally {
      loading.value = false
    }
  }

  // Використання бомби
  async function useBomb() {
    if (!activeSessionId.value || !gameState.value) return

    loading.value = true

    try {
      const result = await greedApi.useBomb()

      await refreshState()

      return result
    } finally {
      loading.value = false
    }
  }

  // Початок нового забігу
  async function resetGame() {
    if (!activeSessionId.value || !gameState.value) return

    loading.value = true

    try {
      const state = await greedApi.resetGame({
        character_id: gameState.value.character.id,
        reset_machine: true,
      })

      gameState.value = state
      rememberSession(state)

      return state
    } finally {
      loading.value = false
    }
  }

  return {
    sessions,
    activeSessionId,
    gameState,
    loading,
    createSession,
    connectSession,
    refreshState,
    donate,
    useBomb,
    resetGame,
  }
})
