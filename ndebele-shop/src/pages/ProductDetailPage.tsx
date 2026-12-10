import { useEffect, useState } from 'react'
import { Navbar, type Category } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { API_BASE, type Product } from '../types/product'
import './ProductDetailPage.css'

interface ProductDetailPageProps {
  productId: number
  cartCount: number
  onAddToCart: (product: Product) => void
  onOpenCommission?: (product: Product) => void
  onNavigateHome: () => void
  onCartClick?: () => void
}

export function ProductDetailPage({
  cartCount,
  onAddToCart,
  onOpenCommission,
  productId,
  onNavigateHome,
  onCartClick,
}: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetch(`${API_BASE}/products/${productId}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then((data: Product) => {
        setProduct(data)
        setActiveCategory(data.category as Category)
      })
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          setError('Could not load product details.')
        }
      })
      .finally(() => setLoading(false))

    return () => controller.abort()
  }, [productId])

  const handleAdd = () => {
    if (!product || product.stock <= 0) return
    onAddToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className="page">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={onNavigateHome}
        activeCategory={activeCategory}
        onSelectCategory={onNavigateHome}
        cartCount={cartCount}
        onBrandClick={onNavigateHome}
        onCartClick={onCartClick}
      />

      <main className="detail-main">
        {loading && <p>Loading product…</p>}
        {error && <p className="error-text">{error}</p>}

        {!loading && !error && product && (
          <>
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <a href="/" onClick={(event) => { event.preventDefault(); onNavigateHome() }}>Home</a>
              <span>/</span>
              <a href="/" onClick={(event) => { event.preventDefault(); onNavigateHome() }}>
                {product.category}
              </a>
              <span>/</span>
              <span>{product.name}</span>
            </nav>

            <div className="detail-grid">
              <div className="detail-image-box">
                <img
                  src={`${API_BASE}/products/${product.id}/image`}
                  alt={product.name}
                  className="detail-image"
                />
              </div>

              <div className="detail-info">
                <h1 className="detail-title">{product.name}</h1>

                <div className="detail-meta">
                  <span className="detail-price">{product.price}</span>
                  <span className="detail-stock">
                    {product.isMadeToOrder ? 'Made to order' : product.stock > 0 ? `${product.stock} in stock` : 'Currently unavailable'}
                  </span>
                </div>

                <p className="detail-description">{product.description}</p>
                <p className="detail-maker">Handmade by: {product.maker}</p>

                {product.isCeremonialItem ? (
                  <div className="ceremonial-box">
                    <button
                      type="button"
                      className="commission-btn"
                      onClick={() => onOpenCommission?.(product)}
                    >
                      Request a commission
                    </button>

                    <div className="elder-warning">
                      <span className="warning-circle" aria-hidden="true">!</span>
                      <span>
                        This is a ceremonial item and requires elder approval.
                      </span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="add-cart-btn"
                    onClick={handleAdd}
                    disabled={product.stock <= 0 && !product.isMadeToOrder}
                  >
                    <span className="plus-sign">+</span>
                    <span>
                      {product.stock <= 0 && !product.isMadeToOrder
                        ? 'Out of stock'
                        : added
                          ? 'Added!'
                          : 'Add to Shopping Cart'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      <Footer
        onSelectCategory={onNavigateHome}
      />
    </div>
  )
}
