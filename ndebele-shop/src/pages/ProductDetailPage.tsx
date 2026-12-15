import { useEffect, useState } from 'react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import type { Category } from '../types/category'
import type { Product } from '../types/product'
import { getProduct, productImageUrl } from '../services/api'
import './ProductDetailPage.css'

interface ProductDetailPageProps {
  categories: Category[]
  productId: number
  cartCount: number
  onAddToCart: (product: Product) => void
  onOpenCommission?: (product: Product) => void
  onNavigateHome: () => void
  onSelectCategory: (category: Category | null) => void
  onSearchSubmit: (query: string) => void
  onCartClick?: () => void
}

export function ProductDetailPage({
  categories,
  cartCount,
  onAddToCart,
  onOpenCommission,
  productId,
  onNavigateHome,
  onSelectCategory,
  onSearchSubmit,
  onCartClick,
}: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loadError, setLoadError] = useState<{ productId: number; message: string } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getProduct(productId, controller.signal)
      .then((data) => {
        setProduct(data)
        setActiveCategory(data.category as Category)
      })
      .catch((err) => {
        if ((err as Error).name !== 'AbortError') {
          setLoadError({ productId, message: 'Could not load product details.' })
        }
      })
    return () => controller.abort()
  }, [productId])

  const handleAdd = () => {
    if (!product || (product.stock <= 0 && !product.isMadeToOrder)) return
    onAddToCart(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className="page">
      <Navbar
        categories={categories}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => onSearchSubmit(searchQuery)}
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        cartCount={cartCount}
        onBrandClick={onNavigateHome}
        onCartClick={onCartClick}
      />

      <main className="detail-main">
        {product?.id !== productId && loadError?.productId !== productId && <p>Loading product…</p>}
        {loadError?.productId === productId && <p className="error-text">{loadError.message}</p>}

        {product?.id === productId && (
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
                  src={productImageUrl(product.id)}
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

      <Footer categories={categories} onSelectCategory={onSelectCategory} />
    </div>
  )
}
