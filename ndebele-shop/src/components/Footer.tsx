// src/components/Footer.tsx
import './Footer.css'
import type { Category } from '../types/category'

interface FooterProps {
  categories: Category[]
  onSelectCategory: (category: Category) => void
}

export function Footer({ categories, onSelectCategory }: FooterProps) {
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
