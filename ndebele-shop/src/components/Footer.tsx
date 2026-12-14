// src/components/Footer.tsx
import './Footer.css'
import type { Category } from '../types/category'

interface FooterProps {
  categories: Category[]
  onSelectCategory: (category: Category) => void
  // Optionaler Callback, falls später ein Router (z. B. React Router / navigate) angebunden wird
  onSellClick?: () => void
}

// TODO: Zielpfad ergänzen, sobald die "Sell Your Own Products"-Seite fertig ist (z. B. '/sell' oder '/become-a-seller')
const SELL_PAGE_HREF = '#sell-your-products'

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
          <h2 className="footer-brand">SA Webshop</h2>
          <p className="footer-description">
            Authentic handicrafts, traditional clothing, beadwork, and textiles from South Africa.
          </p>
          <a
            href={SELL_PAGE_HREF}
            className="footer-sell-btn"
            onClick={handleSellClick}
            aria-label="Sell Your Own Products"
          >
            Sell Your Own Products
          </a>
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
        <span>© {currentYear} SA Webshop. All rights reserved.</span>
      </div>
    </footer>
  )
}
