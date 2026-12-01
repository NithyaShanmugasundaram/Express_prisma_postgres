import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCartItemCount } from './features/cart/cartSlice'
import {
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
  const {
    data: products = [],
    error,
    isLoading,
    isError,
    refetch,
  } = useGetProductsQuery()

  console.log({ products, error, isLoading, isError })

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
          <p className="state-message">No products are available yet.</p>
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
  const { data, error, isLoading, refetch } = useGetCurrentUserQuery()
console.log("checkout",{ data, error, isLoading })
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

  return (
    <section className="cart-page">
      <h1>Checkout</h1>
      <p>Signed in as {data.user.firstName} {data.user.lastName}.</p>
      <p>Order placement is not available yet.</p>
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
           