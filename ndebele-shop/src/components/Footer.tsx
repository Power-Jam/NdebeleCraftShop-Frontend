// src/components/Footer.tsx
import './Footer.css'
import { CATEGORIES, type Category } from './Navbar'

interface FooterProps {
  onSelectCategory?: (category: Category) => void
}

export function Footer({ onSelectCategory }: FooterProps) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand-col">
          <h2 className="footer-brand">SA Webshop</h2>
          <p className="footer-description">
            Authentic handicrafts, traditional clothing, beadwork, and textiles from South Africa.
          </p>
        </div>

        <div className="footer-col">
          <h3 className="footer-heading">Categories</h3>
          <ul className="footer-links">
            {CATEGORIES.map((category) => (
              <li key={category}>
                {onSelectCategory ? (
                  <button
                    type="button"
                    className="footer-link-btn"
                    onClick={() => onSelectCategory(category)}
                  >
                    {category}
                  </button>
                ) : (
                  <a href="#products-heading">{category}</a>
                )}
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