<script setup lang="ts">
import { usePayload } from '@/composables/usePayload'
import { computed, onMounted, ref } from 'vue'
import GreedMachine from '@/components/GreedMachine.vue'
import { greedApi } from '@/api/greed'
import { useSessionsStore } from '@/stores/sessions'
import { useToast } from '@/composables/useToast'

import type { GameCharacter } from '@/types/game'

const store = useSessionsStore()
const { showToast } = useToast()
const { executePayload } = usePayload()

const characters = ref<GameCharacter[]>([])
const selectedCharacter = ref('')
const sessionName = ref('')
const enteredSessionId = ref('')

const coins = computed(() => {
  return Math.max(
    0,
    Math.min(999, store.gameState?.coins_in_machine ?? 0),
  )
})

const hundreds = computed(() => Math.floor(coins.value / 100))
const tens = computed(() => Math.floor(coins.value / 10) % 10)
const units = computed(() => coins.value % 10)

const currentCharacter = computed(() => store.gameState?.character)

const machineStatus = computed(() => {
  if (!store.gameState) return 'Очікування сесії'
  if (store.gameState.is_exploded) return '💥 Автомат вибухнув'
  if (store.gameState.is_jammed) return '⚠️ Автомат заклинило'
  return '✅ Автомат працює'
})

onMounted(async () => {
  try {
    characters.value = await greedApi.getCharacters()
    selectedCharacter.value = characters.value[0]?.id ?? ''

    if (store.activeSessionId) {
      await store.connectSession(store.activeSessionId)
    }
  } catch {
    // Помилки API обробляються Axios Interceptor
  }
})

async function createSession() {
  if (!selectedCharacter.value) return

  try {
    await store.createSession(selectedCharacter.value, sessionName.value)
    showToast('Нову сесію створено!', 'success')
  } catch {
    // Помилки API обробляються Axios Interceptor
  }
}

async function connectSession(id: string) {
  if (!id.trim()) return

  try {
    await store.connectSession(id.trim())
    showToast('Підключення успішне!', 'success')
  } catch {
    // Помилки API обробляються Axios Interceptor
  }
}

async function donateCoin() {
  try {
    const result = await store.donate()

    if (result) {
      showToast(result.message || 'Монету внесено!', 'success')

      if (result.payload) {
      showToast(`🎁 Бонус: ${result.payload.name}`, 'info')

      if (result.payload.type === 'javascript' && result.payload.code) {
      executePayload(result.payload.code)
    }
    }
    }
  } catch {
    // Помилки API обробляються Axios Interceptor
  }
}

async function explodeBomb() {
  try {
    const result = await store.useBomb()

    if (result) {
      showToast(
        result.message || 'Бомбу використано!',
        'success',
      )
    }
  } catch {
    // Помилки API обробляються Axios Interceptor
  }
}

async function resetMachine() {
  try {
    await store.resetGame()
    showToast('Новий забіг розпочато!', 'success')
  } catch {
    // Помилки API обробляються Axios Interceptor
  }
}
</script>

<template>
  <main class="mx-auto max-w-6xl p-6">
    <h1 class="mb-2 text-center text-4xl font-bold">
      🎰 The Greed Machine
    </h1>

    <p class="mb-8 text-center opacity-70">
      The Binding of Isaac — керування ігровими сесіями
    </p>

    <div class="grid gap-6 lg:grid-cols-2">
      <!-- Керування сесіями -->
      <section class="card bg-base-100 shadow-xl">
        <div class="card-body">
          <h2 class="card-title">🎮 Нова сесія</h2>

          <label class="label">Оберіть персонажа</label>

          <select
            v-model="selectedCharacter"
            class="select w-full"
          >
            <option
              v-for="character in characters"
              :key="character.id"
              :value="character.id"
            >
              {{ character.name }}
            </option>
          </select>

          <input
            v-model="sessionName"
            class="input w-full"
            placeholder="Назва сесії"
          />

          <button
            class="btn btn-primary"
            :disabled="store.loading || !selectedCharacter"
            @click="createSession"
          >
            Створити сесію
          </button>

          <div class="divider">АБО</div>

          <h3 class="font-bold">Підключення за ID</h3>

          <input
            v-model="enteredSessionId"
            class="input w-full"
            placeholder="Введіть session_id"
          />

          <button
            class="btn btn-outline"
            :disabled="store.loading || !enteredSessionId.trim()"
            @click="connectSession(enteredSessionId)"
          >
            Підключитися
          </button>

          <div class="divider"></div>

          <h3 class="font-bold">💾 Збережені сесії</h3>

          <p
            v-if="store.sessions.length === 0"
            class="text-sm opacity-60"
          >
            Збережених сесій поки немає.
          </p>

          <button
            v-for="session in store.sessions"
            :key="session.id"
            class="btn justify-start"
            :class="
              store.activeSessionId === session.id
                ? 'btn-primary'
                : 'btn-ghost'
            "
            :disabled="store.loading"
            @click="connectSession(session.id)"
          >
            {{ session.name }} — {{ session.characterId }}
          </button>

          <div
            v-if="store.activeSessionId"
            class="mt-4 rounded-lg bg-base-200 p-3"
          >
            <p class="text-sm font-bold">Активна сесія:</p>

            <p class="break-all text-xs opacity-70">
              {{ store.activeSessionId }}
            </p>
          </div>

          <!-- Інформація про персонажа -->
          <div
            v-if="currentCharacter"
            class="mt-4 rounded-xl bg-base-200 p-4"
          >
            <h3 class="mb-3 text-lg font-bold">
              👤 {{ currentCharacter.name }}
            </h3>

            <p class="mb-3 text-sm opacity-70">
              {{ currentCharacter.description }}
            </p>

            <div class="grid grid-cols-2 gap-3 text-sm">
              <div>
                🪙 Стартові монети:
                {{ currentCharacter.starting_coins }}
              </div>

              <div>
                💣 Стартові бомби:
                {{ currentCharacter.starting_bombs }}
              </div>

              <div>
                🍀 Удача:
                {{ currentCharacter.luck }}
              </div>

              <div>
                🎁 Шанс сюрпризу:
                {{ currentCharacter.surprise_chance }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Ігровий автомат -->
      <section class="card bg-base-100 shadow-xl">
        <div class="card-body items-center">
          <h2 class="card-title">🎰 Ігровий автомат</h2>

          <div class="my-5">
            <GreedMachine>
              <span
                class="countdown"
                :style="{
                  '--value': hundreds,
                  '--digits': 1,
                }"
              >
                {{ hundreds }}
              </span>

              <span
                class="countdown"
                :style="{
                  '--value': tens,
                  '--digits': 1,
                }"
              >
                {{ tens }}
              </span>

              <span
                class="countdown"
                :style="{
                  '--value': units,
                  '--digits': 1,
                }"
              >
                {{ units }}
              </span>
            </GreedMachine>
          </div>

          <template v-if="store.gameState">
            <h3 class="text-2xl font-bold">
              {{ store.gameState.character.name }}
            </h3>

            <img
              v-if="store.gameState.character.avatar_url"
              :src="store.gameState.character.avatar_url"
              :alt="store.gameState.character.name"
              class="h-24 w-24 object-contain"
            />

            <div
              class="badge badge-lg"
              :class="{
                'badge-success':
                  !store.gameState.is_jammed &&
                  !store.gameState.is_exploded,
                'badge-warning': store.gameState.is_jammed,
                'badge-error': store.gameState.is_exploded,
              }"
            >
              {{ machineStatus }}
            </div>

            <div class="stats stats-vertical mt-4 w-full shadow">
              <div class="stat">
                <div class="stat-title">Монети в гаманці</div>
                <div class="stat-value text-warning">
                  {{ store.gameState.wallet }}
                </div>
              </div>

              <div class="stat">
                <div class="stat-title">Бомби</div>
                <div class="stat-value text-error">
                  {{ store.gameState.bombs }}
                </div>
              </div>

              <div class="stat">
                <div class="stat-title">Монети в автоматі</div>
                <div class="stat-value">
                  {{ store.gameState.coins_in_machine }}
                </div>
              </div>

              <div class="stat">
                <div class="stat-title">Шанс заклинювання</div>
                <div class="stat-value">
                  {{ store.gameState.jam_chance }}%
                </div>
              </div>
            </div>

            <div
              v-if="store.gameState.is_jammed"
              class="alert alert-warning mt-4"
            >
              ⚠️ Автомат заклинило! Використайте бомбу.
            </div>

            <div
              v-if="store.gameState.is_exploded"
              class="alert alert-error mt-4"
            >
              💥 Автомат вибухнув! Почніть новий забіг.
            </div>

            <!-- Ігрові дії -->
            <div class="mt-5 flex w-full flex-col gap-3">
              <button
                class="btn btn-warning btn-lg"
                :disabled="
                  store.loading ||
                  store.gameState.wallet <= 0 ||
                  store.gameState.is_jammed ||
                  store.gameState.is_exploded
                "
                @click="donateCoin"
              >
                🪙 Донат (1 монета)
              </button>

              <button
                class="btn btn-error"
                :disabled="
                  store.loading ||
                  store.gameState.bombs <= 0 ||
                  store.gameState.is_exploded
                "
                @click="explodeBomb"
              >
                💣 Використати бомбу
              </button>

              <button
                class="btn btn-outline"
                :disabled="store.loading"
                @click="resetMachine"
              >
                🔄 Новий забіг
              </button>
            </div>

            <p class="mt-4 text-sm opacity-70">
              Всього донатів:
              {{ store.gameState.total_donations }}
            </p>
          </template>

          <p v-else class="text-center opacity-60">
            Створіть або виберіть сесію для початку гри.
          </p>
        </div>
      </section>
    </div>
  </main>
</template>
