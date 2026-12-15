const configuredApiBase = import.meta.env.VITE_API_BASE_URL?.trim()

export const API_BASE = (configuredApiBase || 'http://192.168.98.230:8000/api').replace(/\/$/, '')
