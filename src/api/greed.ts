import { apiClient } from './client'

import type {
  GameCharactersResponse,
  CreateSessionRequest,
  GameState,
  VerifySessionResponse,
  DonateResponse,
  BombResponse,
  ResetRequest,
} from '@/types/game'

export const greedApi = {
  async getCharacters(): Promise<GameCharactersResponse> {
    const response = await apiClient.get<GameCharactersResponse>(
      '/api/greed/characters',
    )
    return response.data
  },

  async createSession(data: CreateSessionRequest): Promise<GameState> {
    const response = await apiClient.post<GameState>(
      '/api/greed/session/new',
      data,
    )
    return response.data
  },

  async verifySession(sessionId: string): Promise<VerifySessionResponse> {
    const response = await apiClient.get<VerifySessionResponse>(
      `/api/greed/session/${encodeURIComponent(sessionId)}/verify`,
    )
    return response.data
  },

  async getState(): Promise<GameState> {
    const response = await apiClient.get<GameState>(
      '/api/greed/state',
    )
    return response.data
  },

  async donate(): Promise<DonateResponse> {
    const response = await apiClient.post<DonateResponse>(
      '/api/greed/donate',
      {},
    )
    return response.data
  },

  async useBomb(): Promise<BombResponse> {
    const response = await apiClient.post<BombResponse>(
      '/api/greed/bomb',
    )
    return response.data
  },

  async resetGame(data: ResetRequest): Promise<GameState> {
    const response = await apiClient.post<GameState>(
      '/api/greed/reset',
      data,
    )
    return response.data
  },
}
