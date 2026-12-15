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

function ShopHome() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [cartCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadProducts() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(`${API_BASE_URL}/products`, {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }

        const data: Product[] = await response.json()
        setProducts(data)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Produkte konnten nicht geladen werden.')
        }
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
    return () => controller.abort()
  }, [])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = activeCategory
        ? product.category.toLowerCase() === activeCategory.toLowerCase()
        : true

      const q = searchQuery.trim().toLowerCase()
      const matchesSearch = q
        ? product.name.toLowerCase().includes(q) ||
          product.description.toLowerCase().includes(q) ||
          product.maker.toLowerCase().includes(q)
        : true

      return matchesCategory && matchesSearch
    })
  }, [products, activeCategory, searchQuery])

  const handleFooterCategorySelect = (category: Category) => {
    setActiveCategory(category)
    document
      .getElementById('products-heading')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="page">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        cartCount={cartCount}
      />

      <main className="main-content">
        <section className="hero">
          <img
            src="/hero-banner.jpg"
            alt="Südafrikanische traditionelle Kleidung und Kunst"
            className="hero-image"
          />
        </section>

        <section className="products-section" aria-labelledby="products-heading">
          <h2 id="products-heading" className="products-title">
            {activeCategory ?? 'Products'}
          </h2>

          {loading && <p className="status-text">Produkte werden geladen…</p>}
          {error && <p className="status-text error-text">{error}</p>}

          {!loading && !error && filteredProducts.length === 0 && (
            <p className="status-text">Keine passenden Produkte gefunden.</p>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <div className="products-grid">
              {filteredProducts.map((product) => (
                <article key={product.id} className="product-card">
                  <div className="product-image-wrap">
                    <img
                      src={`${API_BASE_URL}/products/${product.id}/image`}
                      alt={product.name}
                      className="product-image"
                      loading="lazy"
                      onError={(e) => {
                        if (product.image && e.currentTarget.src !== product.image) {
                          e.currentTarget.src = product.image
                        }
                      }}
                    />
                  </div>
                  <h3 className="product-name">{product.name}</h3>
                </article>
              ))}
            </div>
          )}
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

export default App
