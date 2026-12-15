import { useEffect, useMemo, useRef, useState } from 'react'
import { Navbar } from './components/Navbar'
import type { Category } from './types/category'
import { ADMIN_AUTH_KEY, API_BASE_URL } from './api'
import './App.css'

type InventoryProduct = {
  id: string
  name: string
  sku: string
  price: string
  stock: number | 'MTO'
  reorderThreshold: number
  image: string
}

type Order = {
  id: string
  status: string
  name: string
  image: string
  subtotal: number
  total: number
  amount: number
}

type InventoryNotification = {
  id: string
  productName: string
  time: string
}

type ApiRecord = Record<string, unknown>

function isBelowReorderThreshold(product: InventoryProduct): boolean {
  return typeof product.stock === 'number' && product.stock < product.reorderThreshold
}

function resolveImageUrl(imagePath: unknown, productId: string): string {
  const fallback = `${API_BASE_URL}/products/${productId}/image`
  if (typeof imagePath !== 'string' || !imagePath.trim()) return fallback
  const image = imagePath.trim()
  if (/^(https?:|data:|blob:)/i.test(image)) return image
  const apiOrigin = new URL(API_BASE_URL).origin
  if (image.startsWith('/api/')) return `${apiOrigin}${image}`
  if (image.startsWith('/')) return `${API_BASE_URL}${image}`
  return `${API_BASE_URL}/${image}`
}

function asRecord(value: unknown): ApiRecord | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as ApiRecord
    : undefined
}

function field(record: ApiRecord, ...names: string[]): unknown {
  for (const name of names) {
    if (record[name] !== undefined && record[name] !== null) return record[name]
  }
  return undefined
}

function numberValue(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function responseList(payload: unknown, keys: string[]): unknown[] {
  if (Array.isArray(payload)) return payload
  const record = asRecord(payload)
  if (!record) return []
  for (const key of keys) {
    if (Array.isArray(record[key])) return record[key] as unknown[]
  }
  return []
}

function normalizeProduct(value: unknown): InventoryProduct | undefined {
  const record = asRecord(value)
  if (!record) return undefined
  const id = field(record, 'id', 'product_id')
  const name = field(record, 'name', 'product_name')
  if (id === undefined || name === undefined) return undefined

  const rawStock = field(record, 'stock', 'quantity')
  const madeToOrder = field(record, 'isMadeToOrder', 'is_made_to_order') === true
  const stock = madeToOrder ? 'MTO' : numberValue(rawStock)
  const imagePath = field(record, 'image', 'imageUrl', 'image_url')

  return {
    id: String(id),
    name: String(name),
    sku: String(field(record, 'sku', 'SKU') ?? id),
    price: String(field(record, 'price') ?? 'â€”'),
    stock,
    reorderThreshold: numberValue(field(record, 'reorderThreshold', 'reorder_threshold')),
    image: resolveImageUrl(imagePath, String(id)),
  }
}

function normalizeOrder(value: unknown): Order | undefined {
  const record = asRecord(value)
  if (!record) return undefined
  const id = field(record, 'id', 'order_id')
  if (id === undefined) return undefined

  const lines = responseList(
    field(record, 'products', 'items', 'order_items', 'orderItems'),
    ['products', 'items', 'order_items', 'orderItems'],
  ).map(asRecord).filter((line): line is ApiRecord => Boolean(line))
  const firstLine = lines[0]
  const firstProduct = firstLine && asRecord(field(firstLine, 'product'))
  const itemNames = lines.map((line) => {
    const product = asRecord(field(line, 'product'))
    return String(field(line, 'product_name', 'name') ?? (product && field(product, 'name')) ?? 'Item')
  })
  const name = itemNames.length > 0
    ? [...new Set(itemNames)].join(', ')
    : String(field(record, 'product_name', 'productName', 'name') ?? 'Order')
  const amount = lines.reduce((sum, line) => sum + numberValue(field(line, 'quantity', 'amount')), 0)
  const subtotalFromLines = lines.reduce((sum, line) => {
    const explicitSubtotal = field(line, 'subtotal', 'line_total', 'lineTotal')
    return sum + (explicitSubtotal === undefined
      ? numberValue(field(line, 'price', 'unit_price', 'unitPrice')) * numberValue(field(line, 'quantity', 'amount'))
      : numberValue(explicitSubtotal))
  }, 0)
  const total = numberValue(field(record, 'total', 'order_total', 'orderTotal', 'total_amount', 'totalAmount', 'total_price', 'totalPrice'))
  const subtotal = numberValue(field(record, 'subtotal', 'subtotal_amount', 'subtotalAmount'), subtotalFromLines || total)
  const imagePath = firstLine && (field(firstLine, 'image', 'imageUrl', 'image_url', 'product_image') ?? (firstProduct && field(firstProduct, 'image', 'imageUrl', 'image_url')))
  const productId = firstLine && (field(firstLine, 'product_id', 'productId', 'id') ?? (firstProduct && field(firstProduct, 'id', 'product_id')))

  return {
    id: String(id),
    status: String(field(record, 'status', 'order_status', 'orderStatus') ?? ''),
    name,
    image: productId !== undefined ? resolveImageUrl(imagePath, String(productId)) : '/hero-banner.jpg',
    subtotal,
    total,
    amount: amount || numberValue(field(record, 'quantity', 'amount'), lines.length || 1),
  }
}

function ProductTable({ title, products, searchQuery, loading, authenticated }: {
  title: string
  products: InventoryProduct[]
  searchQuery: string
  loading: boolean
  authenticated: boolean
}) {
  const headingId = title.toLowerCase().replaceAll(' ', '-')
  const shownProducts = products.filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(searchQuery.trim().toLowerCase()))
  return (
    <section className="dashboard-section inventory-section" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <div className="table-scroll">
        <table className="inventory-table">
          <thead><tr><th>Image</th><th>Name</th><th>SKU</th><th>Price<br />(R)</th><th>Stock</th><th>Reorder<br />threshold</th></tr></thead>
          <tbody>{shownProducts.map((product) => <tr key={product.id}>
            <td className="image-cell"><img src={product.image} alt={product.name} onError={(event) => {
              const fallback = `${API_BASE_URL}/products/${product.id}/image`
              if (event.currentTarget.src !== fallback) event.currentTarget.src = fallback
              else event.currentTarget.src = '/hero-banner.jpg'
            }} /></td>
            <td className="product-cell">{product.name}</td><td>{product.sku}</td><td>{product.price}</td>
            <td className={product.stock === 'MTO' ? '' : product.stock < product.reorderThreshold ? 'stock-low' : 'stock-good'}>{product.stock}</td>
            <td>{product.reorderThreshold === 0 ? 'N/A' : product.reorderThreshold}</td>
          </tr>)}
          {loading && <tr><td colSpan={6}>Loading inventoryâ€¦</td></tr>}
          {authenticated && !loading && shownProducts.length === 0 && <tr><td colSpan={6}>No products found.</td></tr>}
          {!authenticated && <tr><td colSpan={6}>Sign in to load inventory.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function OrderTable({ title, orders, loading, authenticated, updatingOrderId, onStatusChange }: {
  title: string
  orders: Order[]
  loading: boolean
  authenticated: boolean
  updatingOrderId: string | null
  onStatusChange?: (orderId: string, status: string) => void
}) {
  const headingId = title.toLowerCase().replaceAll(' ', '-')
  return (
    <section className="dashboard-section order-section" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <div className="table-scroll">
        <table className="order-table">
          <thead><tr><th>Image</th><th>Order</th><th>ID</th><th>Subtotal<br />(R)</th><th>Status</th><th>Item<br />amount</th></tr></thead>
          <tbody>{orders.map((order) => <tr key={order.id}>
            <td className="image-cell"><img src={order.image} alt="" /></td>
            <td className="product-cell">{order.name}</td>
            <td>{order.id}</td><td>{order.subtotal.toFixed(2)}</td>
            <td>{onStatusChange && ['pending', 'completed'].includes(order.status.toLowerCase()) ? (
              <select
                aria-label={`Status for order ${order.id}`}
                value={order.status.toLowerCase()}
                disabled={updatingOrderId === order.id}
                onChange={(event) => onStatusChange(order.id, event.target.value)}
              >
                {order.status.toLowerCase() === 'pending' ? (
                  <>
                    <option value="pending">Pending</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="returned" disabled>Return (complete first)</option>
                  </>
                ) : (
                  <>
                    <option value="completed">Completed</option>
                    <option value="returned">Returned</option>
                  </>
                )}
              </select>
            ) : order.status}</td>
            <td>{order.amount}</td>
          </tr>)}
          {loading && <tr><td colSpan={6}>Loading orders...</td></tr>}
          {authenticated && !loading && orders.length === 0 && <tr><td colSpan={6}>No orders found.</td></tr>}
          {!authenticated && <tr><td colSpan={6}>Sign in to load orders.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function InventoryDashboard({ authorization }: { authorization: string }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [products, setProducts] = useState<InventoryProduct[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [statusError, setStatusError] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
  const [notifications, setNotifications] = useState<InventoryNotification[]>([])
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const previousInventory = useRef<InventoryProduct[] | null>(null)

  useEffect(() => {
    if (!authorization) return
    const controller = new AbortController()
    let requestInFlight = false

    const load = async (showLoading = false) => {
      if (requestInFlight || controller.signal.aborted) return
      requestInFlight = true
      if (showLoading) setLoading(true)
      setError('')
      try {
        const headers = { Accept: 'application/json', Authorization: authorization }
        const [productResponse, orderResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/products/`, { headers, signal: controller.signal }),
          fetch(`${API_BASE_URL}/orders/`, { headers, signal: controller.signal }),
        ])
        const failedResponse = [productResponse, orderResponse].find((response) => !response.ok)
        if (failedResponse) {
          if (failedResponse.status === 401 || failedResponse.status === 403) {
            throw new Error('Email or password was rejected. Check your admin credentials.')
          }
          throw new Error(`Could not load dashboard data (HTTP ${failedResponse.status}).`)
        }
        const [productPayload, orderPayload]: [unknown, unknown] = await Promise.all([
          productResponse.json(), orderResponse.json(),
        ])
        const nextProducts = responseList(productPayload, ['products', 'items', 'data', 'results'])
          .map(normalizeProduct)
          .filter((product): product is InventoryProduct => Boolean(product))
        const previousProducts = previousInventory.current
        if (previousProducts) {
          const previousById = new Map(previousProducts.map((product) => [product.id, product]))
          const newlyLowStock = nextProducts.filter((product) => {
            const previous = previousById.get(product.id)
            return previous !== undefined && !isBelowReorderThreshold(previous) && isBelowReorderThreshold(product)
          })
          if (newlyLowStock.length > 0) {
            const detectedAt = new Date()
            setNotifications((current) => [
              ...newlyLowStock.map((product, index) => ({
                id: `${product.id}-${detectedAt.getTime()}-${index}`,
                productName: product.name,
                time: detectedAt.toLocaleTimeString(),
              })),
              ...current,
            ].slice(0, 30))
          }
        }
        previousInventory.current = nextProducts
        setProducts(nextProducts)
        setOrders(responseList(orderPayload, ['orders', 'items', 'data', 'results']).map(normalizeOrder).filter((order): order is Order => Boolean(order)))
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError((err as Error).message || 'Could not load dashboard data.')
        }
      } finally {
        requestInFlight = false
        if (showLoading && !controller.signal.aborted) setLoading(false)
      }
    }

    void load(true)
    const pollInterval = window.setInterval(() => void load(), 30_000)
    return () => {
      controller.abort()
      window.clearInterval(pollInterval)
    }
  }, [authorization])

  const lowStock = useMemo(() => products
    .filter(isBelowReorderThreshold)
    .sort((left, right) => Number(right.stock) - Number(left.stock)), [products])
  const currentInventory = useMemo(() => products.filter((product) => !isBelowReorderThreshold(product)), [products])
  const pendingOrders = orders.filter((order) => order.status.toLowerCase() === 'pending')
  const orderHistory = orders.filter((order) => order.status.toLowerCase() !== 'pending')

  const handleOrderStatusChange = async (orderId: string, status: string) => {
    if (!authorization) return
    setUpdatingOrderId(orderId)
    setStatusError('')
    try {
      const response = await fetch(`${API_BASE_URL}/orders/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: authorization,
        },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) throw new Error(`Could not update order status (HTTP ${response.status}).`)
      setOrders((currentOrders) => currentOrders.map((order) => order.id === orderId ? { ...order, status } : order))
    } catch (err) {
      setStatusError((err as Error).message || 'Could not update order status.')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  return (
    <div className="page inventory-page">
      <Navbar
        
        categories={[]}searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        rightContent={<div className="dashboard-actions" aria-label="Dashboard actions">
        <button
          type="button"
          aria-label={`Notifications${notifications.length ? `, ${notifications.length} new` : ''}`}
          aria-expanded={notificationsOpen}
          className="bell-action"
          onClick={() => setNotificationsOpen((open) => !open)}
        >
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 23h20l-2-3V13a8 8 0 0 0-16 0v7z"/><path d="M13 27a3 3 0 0 0 6 0"/></svg>
          {notifications.length > 0 && <span className="notification-badge">{notifications.length}</span>}
        </button>
        {notificationsOpen && (
          <section className="notifications-panel" aria-label="Notifications">
            <header className="notifications-header">
              <h2>Notifications</h2>
              {notifications.length > 0 && <button type="button" onClick={() => setNotifications([])}>Clear all</button>}
            </header>
            {notifications.length === 0 ? (
              <p className="notifications-empty">No inventory notifications.</p>
            ) : (
              <ul>
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <span><strong>{notification.productName}</strong> moved to low stock.</span>
                    <time>{notification.time}</time>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
        <a
          href="/"
          className="dashboard-logout-link"
          onClick={(event) => {
            event.preventDefault()
            sessionStorage.removeItem(ADMIN_AUTH_KEY)
            window.location.assign('/')
          }}
        >Log out</a>
        </div>}
      />
      <main className="inventory-dashboard">
        {error && <p className="dashboard-error" role="alert">{error}</p>}
        <div className="dashboard-column">
          <ProductTable title="Current inventory" products={currentInventory} searchQuery={searchQuery} loading={loading} authenticated />
          <ProductTable title="Low stock list" products={lowStock} searchQuery={searchQuery} loading={loading} authenticated />
        </div>
        <div className="dashboard-column">
          <OrderTable
            title="Order overview"
            orders={pendingOrders}
            loading={loading}
            authenticated
            updatingOrderId={updatingOrderId}
            onStatusChange={handleOrderStatusChange}
          />
          <OrderTable
            title="Order history"
            orders={orderHistory}
            loading={loading}
            authenticated
            updatingOrderId={updatingOrderId}
            onStatusChange={handleOrderStatusChange}
          />
        </div>
        {statusError && <p className="dashboard-error" role="alert">{statusError}</p>}
      </main>
    </div>
  )
}

export default InventoryDashboard


