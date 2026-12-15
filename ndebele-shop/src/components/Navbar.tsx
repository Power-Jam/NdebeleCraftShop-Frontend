// src/components/Navbar.tsx
import React from 'react'
import './Navbar.css'

export const CATEGORIES = [
  'Traditional Dress',
  'Beadwork',
  'Painted Art & Decor',
  'Textiles',
  'Souvenirs',
  'Services',
] as const

export type Category = (typeof CATEGORIES)[number]

interface NavbarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  onSearchSubmit?: (e: React.FormEvent) => void
  activeCategory: Category | null
  onSelectCategory: (category: Category | null) => void
  cartCount?: number
  onCartClick?: () => void
  onBrandClick?: () => void
  rightContent?: React.ReactNode
}

export function Navbar({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  activeCategory,
  onSelectCategory,
  cartCount = 0,
  onCartClick,
  onBrandClick,
  rightContent,
}: NavbarProps) {
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSearchSubmit?.(e)
  }

  const handleBrand = (e: React.MouseEvent) => {
    e.preventDefault()
    onSelectCategory(null)
    onSearchChange('')
    onBrandClick?.()
  }

  return (
    <div className="navbar-wrapper">
      <header className="top-bar">
        <a href="#top" className="brand" onClick={handleBrand}>
          SA Webshop
        </a>

        <form className="search-box" onSubmit={handleFormSubmit} role="search">
          <svg
            className="search-icon"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            className="search-input"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder=""
            aria-label="Produkte suchen"
          />
        </form>

        <button
          type="button"
          className="cart-btn"
          onClick={onCartClick}
          aria-label={`Shopping cart (${cartCount} items)`}
        >
          <svg
            viewBox="0 0 24 24"
            width="26"
            height="26"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="9" cy="21" r="1.5" />
            <circle cx="20" cy="21" r="1.5" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </button>
        {rightContent}
      </header>

      <nav className="category-nav" aria-label="Kategorien">
        <ul>
          {CATEGORIES.map((category) => {
            const isActive = activeCategory === category
            return (
              <li key={category}>
                <button
                  type="button"
                  className={`category-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectCategory(isActive ? null : category)}
                >
                  {category}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
