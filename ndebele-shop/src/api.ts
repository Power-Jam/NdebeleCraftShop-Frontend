export const API_BASE_URL = 'http://192.168.98.230:8000/api'
export const ADMIN_AUTH_KEY = 'ndebele-admin-authorization'

export function toBasicAuth(email: string, password: string): string {
  const bytes = new TextEncoder().encode(`${email}:${password}`)
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')
  return `Basic ${btoa(binary)}`
}
