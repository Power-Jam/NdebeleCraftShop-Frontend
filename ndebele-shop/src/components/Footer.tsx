// src/components/Footer.tsx
import './Footer.css'
import type { Category } from '../types/category'

interface FooterProps {
  categories: Category[]
  onSelectCategory: (category: Category) => void
  onSellClick?: () => void
}

// URL of the AI dashboard page (routed in App.tsx)
const AI_Dashboard_Page = '/dashboard'

export function Footer({
  categories,
  onSelectCategory,
  onSellClick,
}: FooterProps) {
  const currentYear = new Date().getFullYear()

  const handleSellClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onSellClick) {
      event.preventDefault()
      onSellClick()
    }
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-col">
          <h2 className="footer-brand">Ndebele Craft Shop</h2>
          <p className="footer-description">
            Authentic handicrafts, traditional clothing, beadwork, and textiles from South Africa.
          </p>
          <a
            href={AI_Dashboard_Page}
            className="footer-sell-btn"
            onClick={handleSellClick}
            aria-label="Selling Forecast"
          >
            Selling Forecast
          </a>
          <a href="/inventory/login" className="footer-sell-btn inventory-entry-link">Inventory dashboard</a>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">Categories</h3>
          <ul className="footer-links">
            {categories.map((category) => (
              <li key={category}>
                <button
                  type="button"
                  className="footer-link-btn"
                  onClick={() => onSelectCategory(category)}
                >
                  {category}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">Shop & Support</h3>
          <ul className="footer-links">
            <li>
              <a href="#shipping">Shipping & Delivery</a>
            </li>
            <li>
              <a href="#makers">Our Makers</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
            <li>
              <a href="#privacy">Privacy Policy</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {currentYear} Ndebele Craft Shop. All rights reserved.</span>
      </div>
    </footer>
  )
}

