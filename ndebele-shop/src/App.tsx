import { useState } from 'react'
import './App.css'

const CATEGORIES = [
  'Traditional Dress',
  'Beadwork',
  'Painted Art & Decor',
  'Textiles',
  'Souvenirs',
  'Services',
] as const

type Category = (typeof CATEGORIES)[number]

function App() {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [cartCount] = useState(0)

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Hier kannst du später deine Suchlogik anbinden
    console.log('Suche nach:', searchQuery)
  }

  return (
    <div className="page">
      <header className="top-bar">
        <a
          href="#top"
          className="brand"
          onClick={(e) => {
            e.preventDefault()
            setActiveCategory(null)
            setSearchQuery('')
          }}
        >
          SA Webshop
        </a>

        <form className="search-box" onSubmit={handleSearchSubmit} role="search">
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
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder=""
            aria-label="Produkte suchen"
          />
        </form>

        <button
          type="button"
          className="cart-btn"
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
                  onClick={() =>
                    setActiveCategory(isActive ? null : category)
                  }
                >
                  {category}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <main className="hero">
        {/* Lege dein Bannerbild als public/hero-banner.jpg ab oder passe den Pfad an */}
        <img
          src="/hero-banner.jpg"
          alt="Südafrikanische traditionelle Kleidung und Kunst"
          className="hero-image"
        />
      </main>
    </div>
  )
}

export default App