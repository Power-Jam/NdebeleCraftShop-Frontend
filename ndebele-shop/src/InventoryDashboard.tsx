import { useState } from 'react'
import { Navbar, type Category } from './components/Navbar'
import './App.css'

type InventoryProduct = {
  name: string
  sku: string
  price: number
  stock: number | 'MTO'
  reorder: number | 'N/A'
  image: string
}

type Order = {
  name: string
  sku: string
  subtotal: number
  total: number
  amount: number
  image: string
}

const inventory: InventoryProduct[] = [
  { name: 'Ijogolo apron', sku: 'TD01', price: 180, stock: 8, reorder: 5, image: '/hero-banner.jpg' },
  { name: "Isiphephethu girls' apron", sku: 'TD02', price: 180, stock: 'MTO', reorder: 'N/A', image: '/hero-banner.jpg' },
  { name: 'Nguba beaded blanket', sku: 'TD03', price: 180, stock: 3, reorder: 6, image: '/hero-banner.jpg' },
]

const order: Order = {
  name: 'Ijogolo apron', sku: 'TD01', subtotal: 180, total: 240, amount: 3, image: '/hero-banner.jpg',
}

function ProductTable({ title, products }: { title: string; products: InventoryProduct[] }) {
  const headingId = title.toLowerCase().replaceAll(' ', '-')
  return (
    <section className="dashboard-section inventory-section" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <div className="table-scroll">
        <table className="inventory-table">
          <thead><tr><th>Image</th><th>Name</th><th>SKU</th><th>Price<br />(R)</th><th>Stock</th><th>Reorder<br />threshold</th></tr></thead>
          <tbody>{products.map((product) => <tr key={product.sku}>
            <td className="image-cell"><img src={product.image} alt="" /></td>
            <td className="product-cell">{product.name}</td><td>{product.sku}</td><td>{product.price}</td>
            <td className={product.stock === 'MTO' ? '' : Number(product.stock) < Number(product.reorder) ? 'stock-low' : 'stock-good'}>{product.stock}</td>
            <td>{product.reorder}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>
  )
}

function OrderTable({ title }: { title: string }) {
  const headingId = title.toLowerCase().replaceAll(' ', '-')
  return (
    <section className="dashboard-section order-section" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <div className="table-scroll">
        <table className="order-table">
          <thead><tr><th>Image</th><th>Name</th><th>ID</th><th>Subtotal<br />(R)</th><th>Order total<br />(R)</th><th>Item<br />amount</th></tr></thead>
          <tbody><tr><td className="image-cell"><img src={order.image} alt="" /></td><td className="product-cell">{order.name}</td><td>{order.sku}</td><td>{order.subtotal}</td><td>{order.total}</td><td>{order.amount}</td></tr></tbody>
        </table>
      </div>
    </section>
  )
}

function InventoryDashboard() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const visibleInventory = inventory.filter((item) => `${item.name} ${item.sku}`.toLowerCase().includes(searchQuery.trim().toLowerCase()))

  return (
    <div className="page inventory-page">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} activeCategory={activeCategory} onSelectCategory={setActiveCategory} />
      <div className="dashboard-actions" aria-label="Account and notifications">
        <a href="/" className="dashboard-home-link">Shop home</a>
        <button type="button" aria-label="Account" className="round-action"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="10" r="5"/><path d="M7 27v-3a9 9 0 0 1 18 0v3"/></svg></button>
        <button type="button" aria-label="Notifications" className="bell-action"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 23h20l-2-3V13a8 8 0 0 0-16 0v7z"/><path d="M13 27a3 3 0 0 0 6 0"/></svg></button>
      </div>
      <main className="inventory-dashboard">
        <ProductTable title="Current inventory" products={visibleInventory} />
        <OrderTable title="Order overview" />
        <ProductTable title="Low stock list" products={visibleInventory.filter((product) => typeof product.stock !== 'number' || product.stock <= 8)} />
        <OrderTable title="Order history" />
      </main>
    </div>
  )
}

export default InventoryDashboard
