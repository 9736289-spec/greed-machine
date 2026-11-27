export interface GameCharacter {
  id: string
  name: string
  avatar_url: string
  starting_coins: number
  starting_bombs: number
  luck: number
  jam_rate: number
  surprise_chance: number
  description: string
}

export type GameCharactersResponse = GameCharacter[]

export interface CreateSessionRequest {
  character_id: string
  custom_name?: string
}

export interface GameState {
  session_id: string
  name: string
  character: GameCharacter
  wallet: number
  coins_in_machine: number
  jam_chance: number
  is_jammed: boolean
  is_exploded: boolean
  bombs: number
  total_donations: number
}

export interface SavedSession {
  id: string
  name: string
  characterId: string
}

export interface VerifySessionResponse {
  valid: boolean
  session_id: string
  name: string
  character_id: string
  character_name: string
  coins_in_machine: number
  is_jammed: boolean
  created_at: number
}

export interface GamePayload {
  id: string
  name: string
  type: 'javascript'
  code: string
}

export interface DonateResponse {
  success: boolean
  message: string
  wallet: number
  coins_in_machine: number
  jam_chance: number
  is_jammed: boolean
  payload: GamePayload | null
}

export interface BombResponse {
  success: boolean
  message: string
  coins_in_machine: number
  wallet: number
  bombs: number
  is_jammed: boolean
  is_exploded: boolean
}

export interface ResetRequest {
  character_id?: string
  reset_machine: boolean
}
