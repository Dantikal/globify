import axios from 'axios'
import { API_URL } from '../config/site'

export const isMock = !API_URL

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 15000,
  // Без VITE_API_URL запросы обслуживает mock-адаптер с теми же адресами и форматом
  ...(isMock && { adapter: (config) => import('../mocks/adapter').then((m) => m.mockAdapter(config)) }),
})
