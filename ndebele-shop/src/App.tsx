import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <div className="hero">

          <h1>SA Webshop</h1>

          <p>Shopping cart</p>

          <nav>
            <p>Traditional Dress</p>
            <p>Beadwork</p>
            <p>Painted Art & Decor</p>
            <p>Textiles</p>
            <p>Souvenirs</p>
            <p>Services</p>
          </nav>
       

        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
