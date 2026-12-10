export const API_BASE = 'http://192.168.98.230:8000/api'

export interface Product {
  id: number
  name: string
  price: string
  image: string
  stock: number
  reorderThreshold: number
  category: string
  maker: string
  description: string
  isCeremonialItem: boolean
  isMadeToOrder?: boolean
}
