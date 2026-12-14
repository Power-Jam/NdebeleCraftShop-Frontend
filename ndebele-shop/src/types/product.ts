export { API_BASE } from '../config'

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
