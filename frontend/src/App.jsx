import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useState } from 'react'
import { clearCart, selectCartItemCount } from './features/cart/cartSlice'
import {
  useCreateOrderMutation,
  useGetCurrentUserQuery,
  useGetProductsQuery,
} from './services/productsApi'
import CartPage from './pages/CartPage'
import LoginPage from './pages/LoginPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import SignUpPage from './pages/SignUpPage'
import './App.css'

function ProductCard({ product }) {
  const price = Number(product.price)

  return (
    <Link className="product-card-link" to={`/products/${product.id}`}>
      <article className="product-card">
        <div className="product-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} loading="lazy" />
          ) : (
            <span className="image-placeholder">Image coming soon</span>
          )}
        </div>
        <div className="product-info">
          <h2>{product.name}</h2>
          <p className="product-price">
            {Number.isFinite(price) ? price.toFixed(2) : product.price}
          </p>
        </div>
      </article>
    </Link>
  )
}

function ProductListPage() {
  const [searchText, setSearchText] = useState('')
  const [submittedSearch, setSubmittedSearch] = useState('')
  const {
    data: products = [],
    error,
    isLoading,
    isError,
    refetch,
  } = useGetProductsQuery(submittedSearch)

  console.log({ products, error, isLoading, isError })

  function handleSearch(event) {
    event.preventDefault()
    setSubmittedSearch(searchText.trim())
  }

  function clearSearch() {
    setSearchText('')
    setSubmittedSearch('')
  }

  return (
    <>
      <section className="intro">
        <p className="eyebrow">THE EVERYDAY EDIT</p>
        <h1>Find your next favorite.</h1>
        <p className="intro-copy">
          A considered collection of useful things, made for everyday living.
        </p>
      </section>

      <section className="catalog" aria-labelledby="catalog-title">
        <div className="catalog-heading">
          <h2 id="catalog-title">Our products</h2>
          <span>{products.length} items</span>
        </div>

        <form className="product-search" onSubmit={handleSearch} role="search">
          <label htmlFor="product-search-input">Search products</label>
          <input
            id="product-search-input"
            maxLength={100}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by name or description"
            type="search"
            value={searchText}
          />
          <button type="submit">Search</button>
          {searchText && (
            <button className="product-search-clear" onClick={clearSearch} type="button">
              Clear
            </button>
          )}
        </form>

        {isLoading && (
          <p className="state-message" role="status">
            Loading products…
          </p>
        )}

        {isError && (
          <div className="state-message error-state" role="alert">
            <p>{error?.data?.error || 'Could not load products.'}</p>
            <button className="retry-button" onClick={refetch} type="button">
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && products.length === 0 && (
          <p className="state-message">
            {submittedSearch
              ? `No products found for "${submittedSearch}".`
              : 'No products are available yet.'}
          </p>
        )}

        {!isError && products.length > 0 && (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  )
}

function CheckoutRoute() {
  const location = useLocation()
  const dispatch = useDispatch()
  const items = useSelector((state) => state.cart.items)
  const { data, error, isLoading, refetch } = useGetCurrentUserQuery()
  const [createOrder, { isLoading: isPlacingOrder }] = useCreateOrderMutation()
  const [placedOrder, setPlacedOrder] = useState(null)
  const [orderError, setOrderError] = useState('')
  const subtotal = items.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0,
  )

  async function handlePlaceOrder() {
    setOrderError('')
    try {
      const result = await createOrder({
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      }).unwrap()
      setPlacedOrder(result.order)
      dispatch(clearCart())
    } catch (requestError) {
      setOrderError(
        requestError?.data?.error || 'Could not place your order. Please try again.',
      )
    }
  }

  if (isLoading) {
    return <p className="state-message" role="status">Checking your account…</p>
  }

  if (error?.status === 401) {
    const nextPath = `${location.pathname}${location.search}`
    return (
      <Navigate
        to={`/signup?next=${encodeURIComponent(nextPath)}`}
        replace
      />
    )
  }

  if (error) {
    return (
      <div className="state-message error-state" role="alert">
        <p>Could not verify your account. Please try again.</p>
        <button className="retry-button" onClick={refetch} type="button">
          Retry
        </button>
      </div>
    )
  }

  if (!data?.user) {
    return (
      <p className="state-message error-state" role="alert">
        Could not verify your account.
      </p>
    )
  }

  if (placedOrder) {
    return (
      <section className="cart-page">
        <h1>Order placed</h1>
        <p>Order number: {placedOrder.id}</p>
        <p>Status: {placedOrder.status}</p>
        <div className="cart-items">
          {placedOrder.items.map((item) => (
            <article className="cart-item" key={item.id}>
              <div className="cart-item-image">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.productName} />
                ) : (
                  <span className="image-placeholder">No image</span>
                )}
              </div>
              <div className="cart-item-info">
                <h2>{item.productName}</h2>
                <p>
                  Quantity: {item.quantity} · {Number(item.unitPrice).toFixed(2)} each
                </p>
              </div>
              <p className="cart-item-price">
                {(Number(item.unitPrice) * item.quantity).toFixed(2)}
              </p>
            </article>
          ))}
        </div>
        <div className="cart-summary">
          <div className="cart-subtotal">
            <span>Order total</span>
            <strong>{Number(placedOrder.subtotal).toFixed(2)}</strong>
          </div>
        </div>
        <p>No payment was collected; payment processing is not set up yet.</p>
        <Link className="back-link" to="/">Continue shopping</Link>
      </section>
    )
  }

  if (items.length === 0) {
    return (
      <section className="cart-page cart-empty">
        <div>
          <h1>Checkout</h1>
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
      <h1>Checkout</h1>
      <p>Signed in as {data.user.firstName} {data.user.lastName}.</p>
      <h2>Order details</h2>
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
              <p>
                Quantity: {item.quantity} · {Number(item.price).toFixed(2)} each
              </p>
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
      </div>
      {orderError && (
        <p className="auth-error" role="alert">
          {orderError}
        </p>
      )}
      <p>No payment is collected in this checkout demo.</p>
      <button
        className="checkout-button"
        disabled={isPlacingOrder}
        onClick={handlePlaceOrder}
        type="button"
      >
        {isPlacingOrder ? 'Placing order…' : 'Place order'}
      </button>
      <Link className="back-link" to="/cart">Edit cart</Link>
    </section>
  )
}

function App() {
  const cartItemCount = useSelector(selectCartItemCount)

  return (
    <div className="storefront">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Everyday home">
          everyday<span>.</span>
        </Link>
        <span className="header-note">Thoughtful things for daily life</span>
        <Link className="cart-count" to="/cart" aria-live="polite">
          Cart ({cartItemCount})
        </Link>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<ProductListPage />} />
          <Route path="/products/:id" element={<ProductDetailsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/checkout" element={<CheckoutRoute />} />
          <Route
            path="*"
            element={
              <section className="state-message">
                <h1>Page not found</h1>
                <Link to="/">Return to products</Link>
              </section>
            }
          />
        </Routes>
      </main>

      <footer className="site-footer">
        <span>everyday.</span>
        <span>Made for the little moments.</span>
      </footer>
    </div>
  )
}

export default App
           