import { useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'

function CartPage() {
  const items = useSelector((state) => state.cart.items)
  const [checkoutMessage, setCheckoutMessage] = useState('')
  const subtotal = items.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0,
  )

  if (items.length === 0) {
    return (
      <section className="cart-page cart-empty">
        <div>
          <h1>Your cart</h1>
          <p>Your cart is empty.</p>
          <Link className="back-link" to="/">
            Browse products
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="cart-page">
      <h1>Your cart</h1>
      <div className="cart-items">
        {items.map((item) => (
          <article className="cart-item" key={item.id}>
            <div className="cart-item-image">
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name} />
              ) : (
                <span className="image-placeholder">No image</span>
              )}
            </div>
            <div className="cart-item-info">
              <h2>{item.name}</h2>
              <p>Quantity: {item.quantity}</p>
            </div>
            <p className="cart-item-price">
              {(Number(item.price) * item.quantity).toFixed(2)}
            </p>
          </article>
        ))}
      </div>

      <div className="cart-summary">
        <div className="cart-subtotal">
          <span>Subtotal</span>
          <strong>{subtotal.toFixed(2)}</strong>
        </div>
        <button
          className="checkout-button"
          onClick={() => setCheckoutMessage('Checkout is not available yet.')}
          type="button"
        >
          Checkout
        </button>
        {checkoutMessage && (
          <p className="checkout-message" role="status">
            {checkoutMessage}
          </p>
        )}
      </div>
    </section>
  )
}

export default CartPage
