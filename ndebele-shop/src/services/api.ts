import { API_BASE } from '../config'
import type { Product } from '../types/product'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init)
  if (!response.ok) {
    const details: unknown = await response.json().catch(() => null)
    const detail = typeof details === 'object' && details !== null && 'detail' in details
      ? (details as { detail?: unknown }).detail
      : null
    const message = Array.isArray(detail)
      ? detail.map((issue) => typeof issue === 'object' && issue !== null && 'msg' in issue ? String(issue.msg) : '').filter(Boolean).join(' ')
      : typeof detail === 'string' ? detail : `Request failed (HTTP ${response.status}).`
    throw new Error(message)
  }
  return response.json() as Promise<T>
}

export const productImageUrl = (id: number) => `${API_BASE}/products/${id}/image`
export const getProducts = (signal?: AbortSignal) => request<Product[]>('/products', { signal })
export const getCategories = (signal?: AbortSignal) => request<string[]>('/products/categories', { signal })
export const getProduct = (id: number, signal?: AbortSignal) => request<Product>(`/products/${id}`, { signal })
export const createOrder = (order: unknown) => request<{ id?: number }>('/orders/', jsonPost(order))
export const createCeremonialOrder = (order: unknown) => request<unknown>('/ceremonial-orders/', jsonPost(order))

function jsonPost(body: unknown): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
}
