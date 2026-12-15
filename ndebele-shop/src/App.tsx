import { useEffect, useMemo, useState } from 'react'
import { Navbar, type Category } from './components/Navbar'
import { Footer } from './components/Footer'
import InventoryDashboard from './InventoryDashboard'
import InventoryLoginPage from './InventoryLoginPage'
import { ADMIN_AUTH_KEY, API_BASE_URL } from './api'
import './App.css'

interface Product {
  id: number
  name: string
  price: string
  image: string
  stock: number
  reorderThreshold: number
  category: string
  maker: string
  description: string
}
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Navbar } from './components/Navbar'
import type { Category } from './types/category'
import { Footer } from './components/Footer'
import type { Product } from './types/product'
import { createCeremonialOrder, createOrder, getCategories, getProducts, productImageUrl } from './services/api'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { AIDashboardPage } from './pages/AIDashboardPage'
import './App.css'

export type { Product } from './types/product'
type CartLine = { product: Product; quantity: number }
const SOUTH_AFRICAN_PROVINCES = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape'] as const

function ShopHome() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [categoriesError, setCategoriesError] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [cart, setCart] = useState<CartLine[]>([])
  const [view, setView] = useState<'shop' | 'cart' | 'checkout' | 'success' | 'commission'>('shop')
  const [commissionProduct, setCommissionProduct] = useState<Product | null>(null)
  const [orderError, setOrderError] = useState('')
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false)
  const [commissionError, setCommissionError] = useState('')
  const [isSubmittingCommission, setIsSubmittingCommission] = useState(false)
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null)
  const [productId, setProductId] = useState<number | null>(() => {
    const match = window.location.pathname.match(/^\/products\/(\d+)\/?$/)
    return match ? Number(match[1]) : null
  })
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0)

  useEffect(() => {
    const handlePopState = () => {
      const match = window.location.pathname.match(/^\/products\/(\d+)\/?$/)
      setProductId(match ? Number(match[1]) : null)
      setView('shop')
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    getCategories(controller.signal)
      .then((data) => {
        if (!Array.isArray(data) || data.some((category) => typeof category !== 'string')) {
          throw new Error('The categories endpoint returned an invalid response.')
        }
        const uniqueCategories = [...new Set(data.map((category) => category.trim()).filter(Boolean))]
        setCategories(uniqueCategories)
        setCategoriesError('')
      })
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          setCategoriesError('Categories could not be loaded. Please check the API connection.')
        }
      })
    return () => controller.abort()
  }, [])

  const openProduct = (id: number) => {
    window.history.pushState({}, '', `/products/${id}`)
    setProductId(id)
    setView('shop')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const returnToProducts = () => {
    if (window.location.pathname !== '/') window.history.pushState({}, '', '/')
    setProductId(null)
    setView('shop')
  }

  useEffect(() => {
    const controller = new AbortController()
    async function loadProducts() {
      try {
        setLoading(true)
        setError(null)
        setProducts(await getProducts(controller.signal))
      } catch (err) {
        if ((err as Error).name !== 'AbortError') setError('Products could not be loaded. Please check the API connection.')
      } finally { setLoading(false) }
    }
    loadProducts()
    return () => controller.abort()
  }, [])

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id)
      if (existing) return current.map((line) => line.product.id === product.id ? { ...line, quantity: Math.min(line.quantity + 1, product.stock) } : line)
      return [...current, { product, quantity: 1 }]
    })
    if (productId !== null) {
      window.history.replaceState({}, '', '/')
      setProductId(null)
    }
    setView('cart')
  }
  const submitCommission = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!commissionProduct) return
    const form = new FormData(event.currentTarget)
    const requestedQuantity = Number(form.get('quantity'))
    if (!Number.isInteger(requestedQuantity) || requestedQuantity < 1) return

    const commissionOrder = {
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      reason: String(form.get('reason') ?? '').trim(),
      product_id: commissionProduct.id,
      quantity: requestedQuantity,
    }

    try {
      setIsSubmittingCommission(true)
      setCommissionError('')
      await createCeremonialOrder(commissionOrder)

    setCart((current) => current.some((line) => line.product.id === commissionProduct.id)
      ? current.map((line) => line.product.id === commissionProduct.id ? { ...line, quantity: requestedQuantity } : line)
      : [...current, { product: commissionProduct, quantity: requestedQuantity }])
    if (productId !== null) {
      window.history.replaceState({}, '', '/')
      setProductId(null)
    }
    setView('cart')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setCommissionError((err as Error).message || 'Could not connect to the ceremonial orders service. Please try again.')
    } finally {
      setIsSubmittingCommission(false)
    }
  }
  const submitOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const readyItems = cart.filter((line) => !line.product.isCeremonialItem)
    if (readyItems.length === 0) {
      setOrderError('There are no purchasable products in your cart.')
      return
    }

    const form = new FormData(event.currentTarget)
    const order = {
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      address_line1: String(form.get('address_line1') ?? '').trim(),
      address_line2: String(form.get('address_line2') ?? '').trim(),
      suburb: String(form.get('suburb') ?? '').trim(),
      city: String(form.get('city') ?? '').trim(),
      province: String(form.get('province') ?? ''),
      postal_code: String(form.get('postal_code') ?? '').trim(),
      country: 'ZA',
      products: readyItems.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
    }

    try {
      setIsSubmittingOrder(true)
      setOrderError('')
      const createdOrder = await createOrder(order)
      setCreatedOrderId(createdOrder.id ?? null)
      setCart((current) => current.filter((line) => line.product.isCeremonialItem))
      setView('success')
      window.scrollTo(0, 0)
    } catch (err) {
      setOrderError((err as Error).message || 'Could not connect to the order service. Please try again.')
    } finally {
      setIsSubmittingOrder(false)
    }
  }
  const changeQuantity = (id: number, quantity: number) => setCart((current) => current.map((line) => line.product.id === id ? { ...line, quantity: Math.max(1, Math.min(quantity, line.product.stock || quantity)) } : line))
  const removeLine = (id: number) => setCart((current) => current.filter((line) => line.product.id !== id))
  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = !activeCategory || product.category.toLowerCase() === activeCategory.toLowerCase()
    const q = searchQuery.trim().toLowerCase()
    const matchesSearch = !q || [product.name, product.description, product.maker, product.category].some((field) => field?.toLowerCase().includes(q))
    return matchesCategory && matchesSearch
  }), [products, activeCategory, searchQuery])

  const handleFooterCategorySelect = (category: Category) => {
    setActiveCategory(category)
    returnToProducts()
    document.getElementById('products-heading')?.scrollIntoView({ behavior: 'smooth' })
  }
  const formatPrice = (price: string, quantity = 1) => {
    const amount = Number(String(price).replace(/[^\d.,]/g, '').replace(',', '.'))
    return Number.isFinite(amount) ? `R ${new Intl.NumberFormat('en-ZA', { minimumFractionDigits: 2 }).format(amount * quantity)}` : price
  }

  if (/^\/dashboard\/?$/.test(window.location.pathname)) return <AIDashboardPage />
  if (productId !== null && view === 'shop') return <ProductDetailPage categories={categories} productId={productId} cartCount={cartCount} onAddToCart={addToCart} onOpenCommission={(product) => { setCommissionProduct(product); setView('commission') }} onNavigateHome={returnToProducts} onSelectCategory={(category) => { setActiveCategory(category); returnToProducts() }} onSearchSubmit={(query) => { setSearchQuery(query); setActiveCategory(null); returnToProducts() }} onCartClick={() => setView('cart')} />

  return <div className="page">
    <Navbar categories={categories} searchQuery={searchQuery} onSearchChange={setSearchQuery} activeCategory={activeCategory} onSelectCategory={(category) => { setActiveCategory(category); setView('shop') }} cartCount={cartCount} onCartClick={() => setView('cart')} onBrandClick={returnToProducts} />
    <main className="main-content">
      {view === 'shop' && <>
        {!searchQuery.trim() && !activeCategory && <section className="hero">
          <img src="/hero-banner.jpg" alt="Traditional art and crafts from South Africa" className="hero-image" />
          <div className="hero-copy"><span className="eyebrow">HANDMADE IN SOUTH AFRICA</span><h1>Stories made by hand.</h1><p>Discover handmade art, textiles, and jewellery directly from local makers.</p><button className="hero-cta" onClick={() => document.getElementById('products-heading')?.scrollIntoView({ behavior: 'smooth' })}>Explore the collection <span>→</span></button></div>
        </section>}
        <section className="products-section" aria-labelledby="products-heading">
          <div className="section-heading"><div><span className="eyebrow">OUR COLLECTION</span><h2 id="products-heading" className="products-title">{activeCategory ?? (searchQuery ? 'Search results' : 'One-of-a-kind finds')}</h2></div><span className="result-count">{filteredProducts.length} products</span></div>
          {categoriesError && <p className="status-text error-text" role="alert">{categoriesError}</p>}
          {loading && <p className="status-text">Loading products…</p>}{error && <p className="status-text error-text">{error}</p>}
          {!loading && !error && filteredProducts.length === 0 && <p className="status-text">No matching products found.</p>}
          {!loading && !error && filteredProducts.length > 0 && <div className="products-grid">{filteredProducts.map((product) => <article key={product.id} className="product-card" role="link" tabIndex={0} onClick={() => openProduct(product.id)} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProduct(product.id) } }} aria-label={`${product.name} – Open product details`}>
            <div className="product-image-wrap"><img src={productImageUrl(product.id)} alt={product.name} className="product-image" loading="lazy" onError={(e) => { if (product.image && e.currentTarget.src !== product.image) e.currentTarget.src = product.image }} />{product.isMadeToOrder && <span className="made-badge">Made to order</span>}<span className="card-arrow" aria-hidden="true">↗</span></div>
            <div className="product-card-meta"><div><span className="product-category">{product.category}</span><h3 className="product-name">{product.name}</h3></div><strong className="product-price">{formatPrice(product.price)}</strong></div><span className="maker-label">Handmade by {product.maker}</span>
          </article>)}</div>}
        </section>
      </main>

      <Footer onSelectCategory={handleFooterCategorySelect} />
      <a className="inventory-entry-link" href="/inventory/login">Inventory dashboard</a>
    </div>
  )
}

function InventoryRoute() {
  const authorization = sessionStorage.getItem(ADMIN_AUTH_KEY)

  useEffect(() => {
    if (!authorization) window.location.replace('/inventory/login')
  }, [authorization])

  return authorization ? <InventoryDashboard authorization={authorization} /> : <main className="inventory-route-loading">Redirecting to sign in…</main>
}

function App() {
  const path = window.location.pathname.replace(/\/$/, '')
  if (path === '/inventory/login') return <InventoryLoginPage />
  if (path === '/inventory') return <InventoryRoute />
  return <ShopHome />
}

      </>}
      {view === 'cart' && <section className="flow-section">
        <button className="text-back" onClick={returnToProducts}>← Continue shopping</button>
        <span className="eyebrow">YOUR SELECTION</span><h1>Your shopping cart</h1>
        {cart.length === 0 ? <div className="empty-state"><p>Your shopping cart is empty.</p><button className="primary-action" onClick={returnToProducts}>Explore products</button></div> : <div className="cart-layout">
          <div className="cart-lines">
            {cart.some((line) => !line.product.isCeremonialItem) && <h2 className="cart-group-title">Ready to purchase</h2>}
            {cart.filter((line) => !line.product.isCeremonialItem).map(({ product, quantity }) => <article className="cart-line" key={product.id}><img src={productImageUrl(product.id)} alt=""/><div className="cart-line-info"><strong>{product.name}</strong><span>{formatPrice(product.price)}</span><button className="remove-link" onClick={() => removeLine(product.id)}>Remove</button></div><label className="quantity-control">Quantity <input aria-label={`Quantity for ${product.name}`} type="number" min="1" max={product.stock || 99} value={quantity} onChange={(e) => changeQuantity(product.id, Number(e.target.value))}/></label><strong>{formatPrice(product.price, quantity)}</strong></article>)}
            {cart.some((line) => line.product.isCeremonialItem) && <><hr className="cart-group-divider"/><h2 className="cart-group-title pending-title">Thank you for your request</h2><p className="pending-intro">We'll get back to you as soon as possible by email.</p></>}
            {cart.filter((line) => line.product.isCeremonialItem).map(({ product, quantity }) => <article className="cart-line cart-line-ceremonial" key={product.id}><img src={productImageUrl(product.id)} alt=""/><div className="cart-line-info"><strong>{product.name}</strong><span>{formatPrice(product.price)}</span><span className="ceremonial-note">Ceremonial item · elder approval required</span><button className="remove-link" onClick={() => removeLine(product.id)}>Remove</button></div><label className="quantity-control">Quantity <input aria-label={`Quantity for ${product.name}`} type="number" min="1" max={product.stock || 99} value={quantity} disabled onChange={(e) => changeQuantity(product.id, Number(e.target.value))}/></label><strong>{formatPrice(product.price, quantity)}</strong></article>)}
          </div>
          <aside className="order-summary"><h2>Order summary</h2><p><span>Subtotal</span><strong>{cart.filter((line) => !line.product.isCeremonialItem).reduce((sum, line) => sum + (Number(String(line.product.price).replace(/[^\d.,]/g, '').replace(',', '.')) || 0) * line.quantity, 0).toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' })}</strong></p><small>Shipping costs will be confirmed in the next step.</small>{cart.some((line) => !line.product.isCeremonialItem) ? <button className="primary-action" onClick={() => setView('checkout')}>Proceed to checkout</button> : <small>Your commission request will be reviewed before payment.</small>}</aside>
        </div>}
      </section>}
      {view === 'checkout' && <section className="flow-section"><button className="text-back" onClick={() => setView('cart')}>← Back to cart</button><span className="eyebrow">ALMOST THERE</span><h1>Delivery details</h1><form className="checkout-form" onSubmit={submitOrder}><label>Full name<input name="name" required maxLength={200} autoComplete="name"/></label><label>Email address<input name="email" required type="email" maxLength={254} autoComplete="email"/></label><label>Street address<input name="address_line1" required maxLength={200} autoComplete="address-line1"/></label><label>Address line 2 (optional)<input name="address_line2" maxLength={200} autoComplete="address-line2"/></label><label>Suburb (optional)<input name="suburb" maxLength={100}/></label><div className="form-row"><label>City<input name="city" required maxLength={100} autoComplete="address-level2"/></label><label>Province<select name="province" required defaultValue=""><option value="" disabled>Select a province</option>{SOUTH_AFRICAN_PROVINCES.map((province) => <option key={province} value={province}>{province}</option>)}</select></label></div><label>Postal code<input name="postal_code" required pattern="[0-9]{4}" inputMode="numeric" autoComplete="postal-code" title="Enter a 4-digit South African postal code"/></label><div className="checkout-total"><span>Total</span><strong>{cart.filter((line) => !line.product.isCeremonialItem).reduce((sum, line) => sum + (Number(String(line.product.price).replace(/[^\d.,]/g, '').replace(',', '.')) || 0) * line.quantity, 0).toLocaleString('en-ZA', { style: 'currency', currency: 'ZAR' })}</strong></div><p className="checkout-note">Your details and purchasable items will be sent to the shop to create this order.</p>{orderError && <p className="status-text error-text" role="alert">{orderError}</p>}<button className="primary-action" type="submit" disabled={isSubmittingOrder}>{isSubmittingOrder ? 'Submitting order…' : 'Submit order'}</button></form></section>}
      {view === 'success' && <section className="flow-section success-state"><span className="success-mark">✓</span><span className="eyebrow">THANK YOU</span><h1>Order created successfully.</h1><p>{createdOrderId !== null ? `Your order number is ${createdOrderId}.` : 'Your order has been received by the shop.'}</p><button className="primary-action" onClick={returnToProducts}>Back to the shop</button></section>}
      {view === 'commission' && <section className="flow-section"><button className="text-back" onClick={() => setView('shop')}>← Back</button><span className="eyebrow">MADE JUST FOR YOU</span><h1>Commission request</h1><p className="flow-intro">{commissionProduct ? `Tell us what you have in mind for “${commissionProduct.name}”.` : 'Tell us about the piece you would like made.'}</p><form className="checkout-form" onSubmit={submitCommission}><label>Your name<input name="name" required maxLength={200} autoComplete="name"/></label><label>Email address<input name="email" required type="email" maxLength={254} autoComplete="email"/></label><label>Quantity requested<input name="quantity" type="number" min="1" step="1" defaultValue="1" required/></label><label>What is your reason for getting a ceremonial item?<textarea name="reason" required maxLength={4000} rows={5}/></label>{commissionError && <p className="status-text error-text" role="alert">{commissionError}</p>}<button className="primary-action" type="submit" disabled={isSubmittingCommission}>{isSubmittingCommission ? 'Sending request…' : 'Send request'}</button></form></section>}
    </main>
    <Footer categories={categories} onSelectCategory={handleFooterCategorySelect}/>
  </div>
}
export default App
