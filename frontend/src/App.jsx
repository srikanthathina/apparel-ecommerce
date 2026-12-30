import { useEffect, useLayoutEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router-dom';
import { api } from './api';

const FALLBACK_PRODUCT_IMAGE = '/img/products/products f1-img.jpg';

function CartGlyph() {
  return (
    <svg className="cart-symbol" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 1.9-1.4L21 8H6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="20" r="1.4" fill="currentColor" />
      <circle cx="18" cy="20" r="1.4" fill="currentColor" />
    </svg>
  );
}

function normalizeCartItem(item) {
  const product = item.product && typeof item.product === 'object' ? item.product : {};
  return {
    id: String(product._id || item.product || item.id),
    cartItemId: item._id,
    name: product.name || item.name || 'Product',
    price: Number(product.price ?? item.price ?? 0),
    image: product.images?.[0]?.url || item.image || '/img/products/products f1-img.jpg',
    quantity: Number(item.quantity) || 1,
  };
}

function formatPrice(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

function estimatedDeliveryDate() {
  const date = new Date();
  date.setDate(date.getDate() + 3 + Math.floor(Math.random() * 5));
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

const INDIAN_STATES_AND_UTS = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];

function Header({ cartCount }) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ecommerce_user')); } catch { return null; }
  });

  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
  }, [open]);

  useEffect(() => {
    const refresh = () => {
      try { setUser(JSON.parse(localStorage.getItem('ecommerce_user'))); } catch { setUser(null); }
    };
    window.addEventListener('ecommerce-auth-changed', refresh);
    return () => window.removeEventListener('ecommerce-auth-changed', refresh);
  }, []);

  return (
    <section id="header">
      <Link to="/" aria-label="Home">
        <img decoding="async" src="/img/logo-img.png" className="logo" alt="Store logo" />
      </Link>
      <div>
        <ul id="navbar" className={open ? 'active' : ''}>
          <li><NavLink to="/" end className={({ isActive }) => isActive ? 'active' : undefined}>Home</NavLink></li>
          <li><NavLink to="/shop" className={({ isActive }) => isActive ? 'active' : undefined}>Shop</NavLink></li>
          <li><NavLink to="/blog" className={({ isActive }) => isActive ? 'active' : undefined}>Blog</NavLink></li>
          <li><NavLink to="/about" className={({ isActive }) => isActive ? 'active' : undefined}>About</NavLink></li>
          <li><NavLink to="/contact" className={({ isActive }) => isActive ? 'active' : undefined}>Contact</NavLink></li>
          <li><NavLink to="/orders" className={({ isActive }) => isActive ? 'active' : undefined}>Orders</NavLink></li>
          <li><NavLink to="/wishlist" className={({ isActive }) => isActive ? 'active' : undefined}>Wishlist</NavLink></li>
          <li id="lg-bag"><Link className="header-cart-link" to="/cart" aria-label={`Shopping cart, ${cartCount} items`} title={`Cart (${cartCount})`}><CartGlyph /><span className="header-cart-badge">{cartCount > 99 ? '99+' : cartCount}</span></Link></li>
          <li className="nav-account">
            <NavLink
              to={user && user.role !== 'admin' ? '/profile' : '/login'}
              className={({ isActive }) => `header-account-link ${isActive ? 'active' : ''}`}
            >
              <svg className="header-account-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.8" />
                <path d="M5.5 20c.4-3.7 2.8-5.8 6.5-5.8s6.1 2.1 6.5 5.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <span>{user && user.role !== 'admin' ? user.name || 'Account' : 'Sign in'}</span>
            </NavLink>
          </li>
          <a href="#close" id="close" onClick={(event) => { event.preventDefault(); setOpen(false); }}><i className="far fa-times"></i></a>
        </ul>
      </div>
      <div id="mobile">
        <Link className="header-cart-link" to="/cart" aria-label={`Shopping cart, ${cartCount} items`} title={`Cart (${cartCount})`}><CartGlyph /><span className="header-cart-badge">{cartCount > 99 ? '99+' : cartCount}</span></Link>
        <NavLink className="header-account-mobile" to={user && user.role !== 'admin' ? '/profile' : '/login'}>
          <svg className="header-account-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.8" />
            <path d="M5.5 20c.4-3.7 2.8-5.8 6.5-5.8s6.1 2.1 6.5 5.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span>{user && user.role !== 'admin' ? user.name || 'Account' : 'Sign in'}</span>
        </NavLink>
        <i id="bar" className="fas fa-outdent" onClick={() => setOpen(true)}></i>
      </div>
    </section>
  );
}

function ProductCard({ product, onAdd, onWishlist, wishlistLabel = 'Add to wishlist' }) {
  const location = useLocation();
  return (
    <div className="pro">
      <Link className="product-image-link" to={`/products/${product.id}`} state={{ from: `${location.pathname}${location.search}` }} aria-label={`View ${product.name}`}>
        <ProductImage src={product.image} alt={product.name} loading="lazy" decoding="async" />
      </Link>
      <div className="des">
        <span>{product.category}</span>
        <h5><Link to={`/products/${product.id}`} state={{ from: `${location.pathname}${location.search}` }}>{product.name}</Link></h5>
        <h4>₹{product.price}</h4>
      </div>
      <div className="product-card-actions">
        {onWishlist && <button type="button" className="wishlist-action" onClick={() => onWishlist(product)} aria-label={`${wishlistLabel}: ${product.name}`}><i className="far fa-heart" aria-hidden="true"></i></button>}
        <button type="button" className="cart" onClick={() => onAdd(product)} aria-label={`Add ${product.name} to cart`}>
          <CartGlyph />
        </button>
      </div>
    </div>
  );
}

function ProductImage({ src, alt, ...props }) {
  return (
    <img
      {...props}
      src={src || FALLBACK_PRODUCT_IMAGE}
      alt={alt}
      onError={(event) => {
        const image = event.currentTarget;
        if (image.dataset.fallbackApplied) return;
        image.dataset.fallbackApplied = 'true';
        image.src = FALLBACK_PRODUCT_IMAGE;
      }}
    />
  );
}

function ProductDetails({ onAdd }) {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [message, setMessage] = useState('Loading product…');
  const goBack = () => navigate(location.state?.from || '/shop');

  useEffect(() => {
    let active = true;
    api.product(id)
      .then((res) => {
        if (!active) return;
        setProduct(res.data);
        setMessage('');
      })
      .catch((err) => {
        if (!active) return;
        setMessage(err.message);
      });
    return () => { active = false; };
  }, [id]);

  if (message) return <section id="product1" className="section-p1"><button className="product-back" type="button" onClick={goBack}>← Back to collection</button><p role="status">{message}</p></section>;
  if (!product) return null;
  const displayProduct = { ...product, id: product._id, image: product.images?.[0]?.url || FALLBACK_PRODUCT_IMAGE };
  return (
    <section id="prodetails" className="section-p1">
      <button className="product-back" type="button" onClick={goBack}>← Back to collection</button>
      <div className="single-pro-image"><ProductImage src={displayProduct.image} alt={displayProduct.name} /></div>
      <div className="single-pro-details">
        <h4>{displayProduct.name}</h4>
        <h2>₹{displayProduct.price}</h2>
        <button type="button" className="normal" onClick={() => onAdd(displayProduct)}>Add to cart</button>
      </div>
    </section>
  );
}

function CartPage({ cart, onQuantityChange, onRemove }) {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return (
    <section id="cart" className="section-p1">
      <h2>Shopping bag</h2>
      {!cart.length ? (
        <p>Your bag is empty.</p>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => (
              <article className="cart-item" key={item.id}>
                <Link className="cart-item-image" to={`/products/${item.id}`} aria-label={`View ${item.name}`}>
                  <ProductImage src={item.image} alt="" />
                </Link>
                <div className="cart-item-details">
                  <Link className="cart-item-name" to={`/products/${item.id}`}>{item.name}</Link>
                  <span className="cart-item-unit-price">{formatPrice(item.price)} each</span>
                  <button className="cart-remove" type="button" onClick={() => onRemove(item)} aria-label={`Remove ${item.name} from cart`}>
                    Remove
                  </button>
                </div>
                <div className="cart-quantity-control" aria-label={`Quantity of ${item.name}`}>
                  <button type="button" onClick={() => onQuantityChange(item, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={`Decrease quantity of ${item.name}`}>−</button>
                  <output aria-live="polite">{item.quantity}</output>
                  <button type="button" onClick={() => onQuantityChange(item, item.quantity + 1)} aria-label={`Increase quantity of ${item.name}`}>+</button>
                </div>
                <strong className="cart-line-total">{formatPrice(item.price * item.quantity)}</strong>
              </article>
            ))}
          </div>
          <aside className="cart-summary" aria-label="Order summary">
            <h3>Order summary</h3>
            <div><span>Items ({itemCount})</span><strong>{formatPrice(total)}</strong></div>
            <div><span>Shipping</span><span>Calculated at checkout</span></div>
            <div className="cart-summary-total"><span>Subtotal</span><strong>{formatPrice(total)}</strong></div>
            <p>Final shipping costs are shown during checkout.</p>
            <Link className="normal" to="/checkout">Proceed to checkout <span aria-hidden="true">→</span></Link>
            <Link className="cart-continue-shopping" to="/shop">Continue shopping</Link>
          </aside>
        </div>
      )}
    </section>
  );
}

function CartPersistence({ cart, setCart }) {
  useEffect(() => {
    const token = localStorage.getItem('ecommerce_token');
    if (!token) return;
    api.cart(token)
      .then((result) => {
        const persistedItems = result.data?.items || [];
        setCart(persistedItems.map(normalizeCartItem));
      })
      .catch(() => undefined);
  }, [setCart]);
  return null;
}

function AuthPage({ mode }) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const isRegister = mode === 'register';

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());
    if (isRegister && body.password !== body.confirmPassword) {
      setMessage('Your passwords do not match. Please check and try again.');
      return;
    }
    delete body.confirmPassword;
    setBusy(true);
    setMessage('');
    try {
      const result = isRegister ? await api.register(body) : await api.login(body);
      localStorage.setItem('ecommerce_token', result.token);
      localStorage.setItem('ecommerce_user', JSON.stringify(result.user));
      setMessage(`${isRegister ? 'Registered' : 'Logged in'} successfully.`);
      window.dispatchEvent(new Event('ecommerce-auth-changed'));
      navigate(isRegister ? '/login' : '/');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className={`auth-page auth-page-${mode}`}>
      <section className="auth-story">
        <div className="auth-story-image" role="img" aria-label="Fashion collection inspiration" />
        <div className="auth-story-content">
          <Link className="auth-brand" to="/">NORTHSTAR <span>/ STORE</span></Link>
          <div>
            <span className="eyebrow">{isRegister ? 'YOUR STYLE, YOUR SPACE' : 'WELCOME BACK'}</span>
            <h1>{isRegister ? 'Make room for what feels like you.' : 'Good to see you again.'}</h1>
            <p>{isRegister
              ? 'Create your customer account to keep your favorite finds, shopping bag and order updates together.'
              : 'Sign in to pick up where you left off—your saved pieces and orders are right where you need them.'}</p>
          </div>
          <div className="auth-story-note"><span aria-hidden="true">✦</span> Thoughtful finds. A more personal shopping experience.</div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="eyebrow">{isRegister ? 'CUSTOMER ACCOUNT' : 'CUSTOMER SIGN IN'}</span>
            <h2>{isRegister ? 'Create your account' : 'Welcome back'}</h2>
            <p>{isRegister ? 'A few details and you’re ready to explore.' : 'Enter your details to securely access your account.'}</p>
          </div>
          <form className="auth-form" onSubmit={submit}>
            {isRegister && (
              <label>
                <span>Full name</span>
                <input name="name" autoComplete="name" placeholder="Your name" minLength="2" required />
              </label>
            )}
            <label>
              <span>Email address</span>
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
            </label>
            {isRegister && (
              <label>
                <span>Phone <small>Optional</small></span>
                <input name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" />
              </label>
            )}
            <label>
              <span>Password</span>
              <input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength="8" placeholder="At least 8 characters" required />
            </label>
            {isRegister && (
              <label>
                <span>Confirm password</span>
                <input name="confirmPassword" type="password" autoComplete="new-password" minLength="8" placeholder="Enter your password again" required />
              </label>
            )}
            {!isRegister && <Link className="auth-forgot" to="/forgot-password">Forgot your password?</Link>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create customer account' : 'Sign in to your account'} <span aria-hidden="true">→</span></button>
            {message && <p className="auth-message" role={message.includes('successfully') ? 'status' : 'alert'}>{message}</p>}
          </form>
          <div className="auth-switch">
            <span>{isRegister ? 'Already have a customer account?' : 'New to Northstar?'}</span>
            <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
          </div>
          <p className="auth-privacy">Your account details are protected and used to support your shopping experience.</p>
        </div>
      </section>
    </main>
  );
}

function PasswordRecoveryPage({ reset = false }) {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const token = searchParams.get('token') || '';

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      if (reset) {
        const password = form.get('password');
        if (password !== form.get('confirmPassword')) {
          setMessage('Your passwords do not match. Please check and try again.');
          return;
        }
        const result = await api.resetPassword({ token, password });
        setMessage(result.message);
      } else {
        const result = await api.forgotPassword({ email: form.get('email') });
        setMessage(result.message);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page auth-page-login">
      <section className="auth-story">
        <div className="auth-story-image" role="img" aria-label="Fashion collection inspiration" />
        <div className="auth-story-content">
          <Link className="auth-brand" to="/">NORTHSTAR <span>/ STORE</span></Link>
          <div><span className="eyebrow">ACCOUNT SECURITY</span><h1>{reset ? 'A fresh start for your account.' : 'Let’s get you back in.'}</h1><p>We’ll help you securely regain access to your customer account.</p></div>
          <div className="auth-story-note"><span aria-hidden="true">✦</span> Password reset links expire after 15 minutes.</div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-heading"><span className="eyebrow">ACCOUNT RECOVERY</span><h2>{reset ? 'Choose a new password' : 'Forgot your password?'}</h2><p>{reset ? 'Use a new password you have not used before.' : 'Enter your email and we’ll send a secure reset link if an account exists.'}</p></div>
          {reset && !token
            ? <p className="auth-message" role="alert">This reset link is incomplete. Request a new one below.</p>
            : <form className="auth-form" onSubmit={submit}>
              {!reset && <label><span>Email address</span><input name="email" type="email" autoComplete="email" required /></label>}
              {reset && <><label><span>New password</span><input name="password" type="password" autoComplete="new-password" minLength="8" maxLength="72" required /></label><label><span>Confirm new password</span><input name="confirmPassword" type="password" autoComplete="new-password" minLength="8" maxLength="72" required /></label></>}
              <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : reset ? 'Reset password' : 'Send reset link'} <span aria-hidden="true">→</span></button>
              {message && <p className="auth-message" role="status">{message}</p>}
            </form>}
          <div className="auth-switch"><span>Remembered your password?</span><Link to="/login">Sign in</Link></div>
          {reset && !token && <p className="auth-switch"><Link to="/forgot-password">Request another reset link</Link></p>}
        </div>
      </section>
    </main>
  );
}

function Checkout({ cart, onOrderPlaced }) {
  const [message, setMessage] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [busy, setBusy] = useState(false);

  const orderPayload = (form, paymentProvider) => ({
    items: cart.map((item) => ({ product: item.id, quantity: item.quantity })),
    paymentProvider,
    shippingAddress: {
      fullName: form.get('fullName'),
      phone: form.get('phone'),
      line1: form.get('address'),
      city: form.get('city'),
      state: form.get('state'),
      postalCode: form.get('postalCode'),
      country: form.get('country'),
    },
  });

  const testCheckout = async (event) => {
    const token = localStorage.getItem('ecommerce_token');
    if (!token) {
      setMessage('Please log in before checkout.');
      return;
    }
    const form = new FormData(event.currentTarget.form);
    try {
      const result = await api.testOrder(orderPayload(form, 'test'), token);
      onOrderPlaced();
      setOrderConfirmation(`${result.notice} Order ${result.data.orderNumber}.`);
      try {
        await api.clearCart(token);
      } catch (error) {
        setMessage(`${result.notice} Order ${result.data.orderNumber}. Your saved cart could not be cleared: ${error.message}`);
      }
    } catch (error) {
      setMessage(error.message);
    }
  };

  const checkout = async (event) => {
    event.preventDefault();
    const token = localStorage.getItem('ecommerce_token');
    if (!token) {
      setMessage('Please log in before checkout.');
      return;
    }
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      if (paymentMethod === 'cod') {
        const order = await api.testOrder(orderPayload(form, 'cod'), token);
        const confirmation = `Thank you for your order! It should arrive by ${estimatedDeliveryDate()}. Order ${order.data.orderNumber}. Payment is due on delivery.`;
        onOrderPlaced();
        setOrderConfirmation(confirmation);
        try {
          await api.clearCart(token);
        } catch (error) {
          setMessage(`Your order is placed, but the saved cart could not be cleared: ${error.message}`);
        }
        return;
      }

      const result = await api.paymentOrder({
        ...orderPayload(form, 'razorpay'),
      }, token);
      setMessage('Razorpay order created. Opening Checkout...');
      if (!window.Razorpay) {
        setMessage('Razorpay Checkout script unavailable. Refresh and try again.');
        return;
      }
      new window.Razorpay({
        key: result.data.keyId,
        amount: result.data.razorpayOrder.amount,
        currency: result.data.razorpayOrder.currency,
        order_id: result.data.razorpayOrder.id,
        name: 'AI Powered Clothing Store',
        handler: async (payment) => {
          try {
            const verified = await api.paymentVerify({
              razorpayOrderId: payment.razorpay_order_id,
              razorpayPaymentId: payment.razorpay_payment_id,
              razorpaySignature: payment.razorpay_signature,
            }, token);
            onOrderPlaced();
            setOrderConfirmation(`Payment received. Thank you for your order ${verified.data.orderNumber}.`);
            try {
              await api.clearCart(token);
            } catch (error) {
              setMessage(`Payment is confirmed, but the saved cart could not be cleared: ${error.message}`);
            }
          } catch (error) {
            setMessage(`Payment verification failed: ${error.message}`);
          }
        },
      }).open();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (document.querySelector('script[data-razorpay]')) return;
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.dataset.razorpay = 'true';
    document.head.appendChild(script);
  }, []);

  if (!cart.length) {
    return (
      <section id="form-details" className="section-p1 checkout-page">
        {orderConfirmation
          ? <div className="order-confirmation"><span aria-hidden="true">✓</span><p className="eyebrow">ORDER CONFIRMED</p><h2>Thank you!</h2><p>{orderConfirmation}</p>{message && <p role="status">{message}</p>}<Link className="normal" to="/shop">Continue shopping</Link><Link className="order-confirmation-link" to="/orders">View your orders</Link></div>
          : <><h2>Checkout</h2><p>Your cart is empty.</p><Link className="normal" to="/shop">Explore the collection</Link></>}
      </section>
    );
  }

  return (
    <section id="form-details" className="section-p1 checkout-page">
      <form className="checkout-form" onSubmit={checkout}>
        <h2>Checkout</h2>
        <div className="checkout-address">
          <label>Full name<input name="fullName" autoComplete="name" placeholder="Full name" required /></label>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" placeholder="Phone" required /></label>
          <label>City<input name="city" autoComplete="address-level2" placeholder="City" required /></label>
          <label className="checkout-address-wide">Address<input name="address" autoComplete="street-address" placeholder="Address" required /></label>
          <label>State / Union Territory<select name="state" autoComplete="address-level1" defaultValue="" required><option value="" disabled>Select state or UT</option>{INDIAN_STATES_AND_UTS.map((state) => <option value={state} key={state}>{state}</option>)}</select></label>
          <label>Postal code<input name="postalCode" autoComplete="postal-code" placeholder="Postal code" required /></label>
          <label>Country<input name="country" autoComplete="country-name" defaultValue="India" required /></label>
        </div>
        <fieldset className="payment-methods">
          <legend>Choose payment method</legend>
          <label className={`payment-option ${paymentMethod === 'razorpay' ? 'selected' : ''}`}>
            <input type="radio" name="paymentMethod" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={() => setPaymentMethod('razorpay')} />
            <span><strong>Pay online with Razorpay</strong><small>UPI, cards, net banking and supported wallets</small></span>
          </label>
          <label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
            <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
            <span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span>
          </label>
        </fieldset>
        <button className="normal checkout-submit" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : paymentMethod === 'cod' ? 'Place cash-on-delivery order' : 'Continue to secure payment'}
        </button>
        {import.meta.env.DEV && <details className="checkout-devtools">
          <summary>Development test options</summary>
          <button className="test-checkout" type="button" disabled={busy} onClick={testCheckout}>Place a no-payment test order</button>
        </details>}
        <p role="status">{message}</p>
      </form>
    </section>
  );
}

function AdminLoginPage() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      const result = await api.login(Object.fromEntries(form.entries()));
      if (result.user?.role !== 'admin') {
        setMessage('This account does not have administrator access.');
        return;
      }
      localStorage.setItem('ecommerce_token', result.token);
      localStorage.setItem('ecommerce_user', JSON.stringify(result.user));
      window.dispatchEvent(new Event('ecommerce-auth-changed'));
      navigate('/admin', { replace: true });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <span className="eyebrow">NORTHSTAR · ADMIN</span>
        <h1>Administrator sign in</h1>
        <p>Use the administrator account configured for this store.</p>
        <form className="admin-login-form" onSubmit={submit}>
          <label>Email address<input name="email" type="email" autoComplete="username" required /></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
          <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'} <span aria-hidden="true">→</span></button>
          {message && <p role="alert">{message}</p>}
        </form>
        <Link to="/">Return to the store</Link>
      </section>
    </main>
  );
}

function AdminPage() {
  const [dashboard, setDashboard] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ecommerce_user')); } catch { return null; }
  });

  useEffect(() => {
    const token = localStorage.getItem('ecommerce_token');
    if (!token || user?.role !== 'admin') return;
    Promise.all([api.adminDashboard(token), api.adminUsers(token), api.adminOrders(token), api.adminMessages(token)])
      .then(([summary, customerList, orderList, messageList]) => {
        setDashboard(summary.data);
        setCustomers(customerList.data || []);
        setOrders(orderList.data || []);
        setMessages(messageList.data || []);
      })
      .catch((error) => setMessage(error.message));
  }, [user]);

  const signOut = () => {
    const token = localStorage.getItem('ecommerce_token');
    if (token) api.logout(token).catch((error) => console.error('Could not invalidate the server session:', error));
    localStorage.removeItem('ecommerce_token');
    localStorage.removeItem('ecommerce_user');
    setUser(null);
    window.dispatchEvent(new Event('ecommerce-auth-changed'));
  };

  if (!user) return <section className="admin-gate"><h1>Admin sign in required</h1><p>Customer information is visible only to an authenticated administrator.</p><Link className="normal" to="/admin/login">Open admin sign in</Link></section>;
  if (user.role !== 'admin') return <section className="admin-gate"><h1>Admin access only</h1><p>This account does not have administrator permissions.</p><Link className="normal" to="/admin/login">Use an admin account</Link></section>;

  return (
    <main className="admin-dashboard">
      <header className="admin-dashboard-heading">
        <div><span className="eyebrow">NORTHSTAR · STORE OPERATIONS</span><h1>Admin dashboard</h1><p>Signed in as {user.email}</p></div>
        <button type="button" onClick={signOut}>Sign out</button>
      </header>
      {message && <p className="admin-error" role="alert">{message}</p>}
      {dashboard ? (
        <section className="admin-stats" aria-label="Store overview">
          <article><span>Customers</span><strong>{dashboard.users}</strong></article>
          <article><span>Products</span><strong>{dashboard.products}</strong></article>
          <article><span>Orders</span><strong>{dashboard.orders}</strong></article>
          <article><span>Recorded sales</span><strong>₹{dashboard.revenue}</strong></article>
        </section>
      ) : <p role="status">Loading store data…</p>}
      <section className="admin-data-section">
        <div><span className="eyebrow">CUSTOMER ACCOUNTS</span><h2>Customers</h2></div>
        {customers.length ? (
          <div className="admin-table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead><tbody>
            {customers.map((customer) => <tr key={customer._id}><td>{customer.name}</td><td>{customer.email}</td><td>{customer.phone || '—'}</td><td>{new Date(customer.createdAt).toLocaleDateString()}</td></tr>)}
          </tbody></table></div>
        ) : !dashboard ? null : <p>No customer accounts yet.</p>}
      </section>
      <section className="admin-data-section">
        <div><span className="eyebrow">FULFILLMENT</span><h2>Recent orders</h2></div>
        {orders.length ? (
          <div className="admin-table-scroll"><table><thead><tr><th>Order</th><th>Customer</th><th>Order status</th><th>Payment</th><th>Total</th></tr></thead><tbody>
            {orders.map((order) => <tr key={order._id}><td>{order.orderNumber}</td><td>{order.user?.email || 'Customer'}</td><td>{order.status}</td><td>{order.payment?.status || '—'}</td><td>₹{order.amount}</td></tr>)}
          </tbody></table></div>
        ) : !dashboard ? null : <p>No orders yet.</p>}
      </section>
      <section className="admin-data-section">
        <div><span className="eyebrow">CUSTOMER CARE</span><h2>Contact messages</h2></div>
        {messages.length ? messages.map((inquiry) => (
          <article className="admin-inquiry" key={inquiry._id}>
            <div><strong>{inquiry.subject}</strong><span>{inquiry.name} · {inquiry.email} · {new Date(inquiry.createdAt).toLocaleDateString()}</span></div>
            <p>{inquiry.message}</p>
          </article>
        )) : !dashboard ? null : <p>No customer messages yet.</p>}
      </section>
    </main>
  );
}

function WishlistPage({ onAdd, catalog }) {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('loading');
  const [activeCategory, setActiveCategory] = useState('All');

  const saveToWishlist = async (item) => {
    try {
      const token = localStorage.getItem('ecommerce_token');
      const result = await api.addWishlist(item.id, token);
      setProducts(result.data?.products || []);
      setMessage(`${item.name} added to your wishlist.`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const removeFromWishlist = async (item) => {
    try {
      const token = localStorage.getItem('ecommerce_token');
      const result = await api.removeWishlist(item._id, token);
      setProducts(result.data?.products || []);
      setMessage(`${item.name} removed from your wishlist.`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('ecommerce_token');
    if (!token) {
      setMessage('Please log in to view your wishlist.');
      setStatus('error');
      return;
    }
    api.wishlist(token)
      .then((result) => { setProducts(result.data?.products || []); setStatus('ready'); })
      .catch((error) => { setMessage(error.message); setStatus('error'); });
  }, []);

  const categories = [...new Set(catalog.map((product) => product.subcategory).filter(Boolean))].sort();
  const savedIds = new Set(products.map((product) => product._id));
  const suggestions = catalog
    .filter((product) => !savedIds.has(product._id) && (activeCategory === 'All' || product.subcategory === activeCategory))
    .slice(0, 4)
    .map((product) => ({ ...product, id: product._id, image: product.images?.[0]?.url || '/img/products/products f1-img.jpg' }));

  return (
    <section id="product1" className="section-p1 wishlist-page">
      <header className="wishlist-hero">
        <div><span className="eyebrow">YOUR PERSONAL EDIT</span><h2>Pieces worth keeping.</h2><p>Save the styles you love and return to them whenever you are ready.</p></div>
        <div className="wishlist-count"><strong>{products.length}</strong><span>{products.length === 1 ? 'saved piece' : 'saved pieces'}</span><span aria-hidden="true">♡</span></div>
      </header>
      {message && <p className="wishlist-message" role={status === 'error' ? 'alert' : 'status'}>{message}</p>}
      {status === 'error' && message.toLowerCase().includes('log in') && <Link className="wishlist-login-link" to="/login">Sign in to see saved pieces →</Link>}
      {status === 'loading' && <p className="wishlist-loading" role="status">Loading your saved pieces…</p>}
      {status === 'ready' && products.length === 0 && (
        <div className="wishlist-empty">
          <div className="empty-state">
            <span className="empty-state-emoji" aria-hidden="true">😞</span>
            <span className="eyebrow">YOUR NEXT FAVORITE IS OUT THERE</span>
            <h3>Your wishlist is ready for inspiration</h3>
            <p>Tap the heart on any product to save it here. Your collection will stay easy to find.</p>
            <Link className="normal" to="/shop">Explore the collection <span aria-hidden="true">→</span></Link>
          </div>
          <div className="wishlist-quick-picks">
            <span className="eyebrow">START WITH A MOOD</span>
            <Link to="/shop">Everyday essentials <span aria-hidden="true">↗</span></Link>
            <Link to="/shop">Weekend layers <span aria-hidden="true">↗</span></Link>
            <Link to="/shop">A little something new <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      )}
      {products.length > 0 && (
        <div className="pro-container">
          {products.map((product) => (
            <ProductCard key={product._id} product={{ ...product, id: product._id, image: product.images?.[0]?.url || '/img/products/products f1-img.jpg' }} onAdd={onAdd} onWishlist={removeFromWishlist} wishlistLabel="Remove from wishlist" />
          ))}
        </div>
      )}
      {status === 'ready' && (
        <section className="wishlist-explore">
          <header className="wishlist-explore-heading">
            <div><span className="eyebrow">KEEP DISCOVERING</span><h3>Explore more pieces to save.</h3><p>Choose a clothing type, then tap the heart to add another piece to your wishlist.</p></div>
            <Link to="/shop">Browse the full shop →</Link>
          </header>
          <div className="wishlist-category-filters" aria-label="Filter products by clothing type">
            {['All', ...categories.slice(0, 10)].map((category) => (
              <button type="button" key={category} className={activeCategory === category ? 'active' : ''} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category}</button>
            ))}
          </div>
          {suggestions.length
            ? <div className="pro-container">{suggestions.map((product) => <ProductCard key={product.id} product={product} onAdd={onAdd} onWishlist={saveToWishlist} />)}</div>
            : <p className="wishlist-loading">{catalog.length ? 'You have saved every available piece in this clothing type.' : 'The collection is loading. Try the shop to explore all available styles.'}</p>}
        </section>
      )}
    </section>
  );
}

function OrdersPage({ onAdd }) {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ecommerce_token');
    if (!token) {
      setMessage('Please log in to view order history.');
      setLoading(false);
      return;
    }
    api.myOrders(token)
      .then((result) => setOrders(result.data || []))
      .catch((error) => setMessage(error.message))
      .finally(() => setLoading(false));
    api.products('?limit=4&featured=true')
      .then((result) => setRecommendations(result.data || []))
      .catch(() => setRecommendations([]));
  }, []);

  return (
    <section id="cart" className="section-p1">
      <h2>Order History</h2>
      {message && <p role="status">{message}</p>}
      {loading && <p role="status">Loading your orders...</p>}
      {!loading && orders.length === 0 && !message && (
        <div className="empty-state orders-empty">
          <span className="empty-state-emoji" aria-hidden="true">😔</span>
          <p className="eyebrow">YOUR STORY STARTS HERE</p>
          <h3>No orders have been placed yet</h3>
          <p>You haven't placed an order. Explore the store and your order updates will appear here.</p>
          <Link className="normal" to="/shop">Explore the store</Link>
        </div>
      )}
      {orders.map((order) => (
        <article className="order-card" key={order._id}>
          <h3>{order.orderNumber}</h3>
          <div className="order-card-meta"><span>Status: {order.status}</span><span>Payment: {order.payment?.status}</span><strong>₹{order.amount}</strong></div>
          <p>{order.items?.length || 0} items · Placed {new Date(order.createdAt).toLocaleDateString()}</p>
        </article>
      ))}
      <section className="order-recommendations">
        <header className="page-intro"><span className="eyebrow">A LITTLE MORE TO LOVE</span><h3>Picked for your next look</h3><p>Explore customer favorites from the collection.</p></header>
        <div className="pro-container">
          {recommendations.map((product) => (
            <ProductCard key={product._id} product={{ ...product, id: product._id, image: product.images?.[0]?.url || '/img/products/products f1-img.jpg' }} onAdd={onAdd} />
          ))}
        </div>
      </section>
    </section>
  );
}

function AIChatbot({ products, cartCount }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! Tell me what you are looking for—style, category, budget, cart or order help—and I will use the current store catalog to help.' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);

  const send = async (event) => {
    event.preventDefault();
    const query = input.trim();
    if (!query || busy) return;
    const lower = query.toLowerCase();
    setMessages((current) => [...current, { role: 'user', text: query }]);
    setInput('');
    setBusy(true);

    try {
      let response;
      if (/^(hi|hello|hey|good morning|good evening)\b/.test(lower)) {
        response = { text: 'Hello! I can find styles from the live collection. What category or budget should I look for?' };
      } else if (/\b(cart|bag|basket)\b/.test(lower)) {
        response = {
          text: cartCount ? `You currently have ${cartCount} ${cartCount === 1 ? 'item' : 'items'} in your bag. Open it to change quantities or remove pieces.` : 'Your bag is empty right now. Tell me a style or category and I can suggest something.',
          action: cartCount ? { to: '/cart', label: 'View your bag' } : { to: '/shop', label: 'Browse the collection' },
        };
      } else if (/\b(order|track|tracking)\b/.test(lower)) {
        const token = localStorage.getItem('ecommerce_token');
        if (!token) {
          response = { text: 'Sign in to see order updates and history.', action: { to: '/login', label: 'Sign in' } };
        } else {
          const result = await api.myOrders(token);
          const latest = result.data?.[0];
          response = latest
            ? { text: `Your latest order ${latest.orderNumber} is ${latest.status}. Payment status: ${latest.payment?.status || 'not available'}.`, action: { to: '/orders', label: 'Open order history' } }
            : { text: 'I could not find an order on this account yet. Once an order is placed, it will appear here.', action: { to: '/shop', label: 'Shop the collection' } };
        }
      } else if (/\b(payment|pay|razorpay|cash on delivery|cod)\b/.test(lower)) {
        response = { text: 'Checkout currently offers secure online payment through Razorpay and cash on delivery. Online methods shown in Razorpay depend on your region and account.' };
      } else if (/\b(return|refund|exchange|support|help)\b/.test(lower)) {
        response = { text: 'For help with an order, return or exchange, send the store team a message with your order number and they can review it.', action: { to: '/contact', label: 'Contact support' } };
      } else if (/\b(size|sizing|fit)\b/.test(lower)) {
        const matches = products.filter((product) => {
          const text = `${product.name} ${product.category} ${product.subcategory}`.toLowerCase();
          return lower.split(/\W+/).some((term) => term.length > 3 && text.includes(term));
        }).slice(0, 3);
        response = {
          text: matches.length
            ? 'Here are a few matching pieces. Open one to check its available sizes and fit details.'
            : 'Each product page lists its available sizes. Tell me a category or product name and I can find a few options.',
          products: matches,
          action: matches.length ? undefined : { to: '/shop', label: 'Browse all products' },
        };
      } else {
        const budgetMatch = lower.match(/\b(?:under|below|less than|upto|up to)\s*(?:₹|rs\.?\s*)?([\d,]+)/);
        const budget = budgetMatch ? Number(budgetMatch[1].replace(/,/g, '')) : null;
        const ignored = new Set(['show', 'find', 'need', 'want', 'some', 'with', 'for', 'the', 'and', 'that', 'under', 'below', 'less', 'than', 'upto', 'up', 'to', 'price', 'please', 'recommend', 'suggest', 'me', 'can', 'you']);
        const terms = lower.match(/[a-z]+/g)?.filter((term) => term.length > 2 && !ignored.has(term)) || [];
        let matches = products.filter((product) => {
          const price = Number(product.price || 0);
          if (budget !== null && price > budget) return false;
          if (/\bwomen\b|\bladies\b/.test(lower) && !/\bwomen\b/.test(`${product.name} ${product.category}`.toLowerCase())) return false;
          if (/\bmen\b/.test(lower) && !/\bmen\b/.test(`${product.name} ${product.category}`.toLowerCase())) return false;
          const text = `${product.name} ${product.category} ${product.subcategory} ${product.description || ''} ${product.fabric || ''} ${product.colors?.join(' ') || ''}`.toLowerCase();
          return !terms.length || terms.some((term) => text.includes(term));
        });
        matches = matches.slice(0, 3);
        response = matches.length
          ? {
            text: `I found ${matches.length} ${matches.length === 1 ? 'match' : 'matches'}${budget !== null ? ` within ${formatPrice(budget)}` : ''}. Tap a piece to see its details and sizes.`,
            products: matches,
          }
          : {
            text: products.length
              ? `I could not find an exact match${budget !== null ? ` within ${formatPrice(budget)}` : ''}. Try a category like shirts, dresses, jeans or jackets, or adjust your budget.`
              : 'I cannot reach the product catalog right now. Please try again in a moment or browse the shop directly.',
            action: { to: '/shop', label: 'Browse all products' },
          };
      }
      setMessages((current) => [...current, { role: 'bot', ...response }]);
    } catch (error) {
      setMessages((current) => [...current, { role: 'bot', text: `I could not retrieve that information: ${error.message}` }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {open && (
        <div className="ai-chatbot-panel open">
          <div className="ai-chatbot-header">
            <strong>Style assistant</strong>
            <button className="ai-chatbot-close" type="button" aria-label="Close chat" onClick={() => setOpen(false)}>×</button>
          </div>
          <div className="ai-chatbot-messages">
            {messages.map((message, index) => (
              <div className={`ai-chatbot-message ${message.role}`} key={`${message.role}-${index}`}>
                <span>{message.text}</span>
                {message.products?.map((product) => (
                  <Link className="chat-product-link" key={product._id || product.id} to={`/products/${product._id || product.id}`}>
                    {product.name} · {formatPrice(product.price)}
                  </Link>
                ))}
                {message.action && <Link className="chat-action-link" to={message.action.to}>{message.action.label} →</Link>}
              </div>
            ))}
            {busy && <div className="ai-chatbot-message bot" role="status">Looking that up…</div>}
          </div>
          <form className="ai-chatbot-form" onSubmit={send}>
            <input aria-label="Message the style assistant" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about styles or orders..." disabled={busy} />
            <button type="submit" aria-label="Send message" disabled={busy || !input.trim()}>Send</button>
          </form>
        </div>
      )}
      <button className="ai-chatbot-toggle" type="button" aria-label="Open chatbot" onClick={() => setOpen(true)}>
        <i className="fa fa-comments" aria-hidden="true"></i>
      </button>
    </>
  );
}

function SimplePage({ title }) {
  return (
    <section id="page-header" className="about-header">
      <h2>{title}</h2>
    </section>
  );
}

function BlogPage() {
  const articles = [
    { topic: 'Style', tag: 'STYLE GUIDE', title: 'Build a wardrobe that works harder', read: '5 min read', body: 'Choose three base colors you already enjoy wearing, then build outfits around them with a top, a layer and a bottom. Before adding something new, check that it works with at least two pieces you own. That simple habit helps you create more outfits without buying items you will rarely wear.' },
    { topic: 'Care', tag: 'FABRIC CARE', title: 'Make your favorite pieces last', read: '4 min read', body: 'Read the care label before washing and turn printed or dark garments inside out to help protect their finish. Wash similar colors together, use a gentle cycle when appropriate and avoid high heat when drying. Fold knits instead of hanging them so they keep their shape.' },
    { topic: 'Fit', tag: 'FIT NOTES', title: 'Find the fit that feels like you', read: '6 min read', body: 'A comfortable fit should let you move without pulling at the shoulders, waist or seams. Check the garment measurements and size notes, then consider how you plan to wear it: close to the body, relaxed or layered. If you are between sizes, compare the measurements with a piece you already like.' },
    { topic: 'Style', tag: 'COLOR STORY', title: 'Easy ways to wear color', read: '3 min read', body: 'Start with one colorful garment and pair it with neutrals already in your wardrobe. For a quieter look, combine different shades of the same color and vary the textures. Keeping the rest of the outfit simple lets the color feel intentional rather than busy.' },
    { topic: 'Style', tag: 'DAILY EDIT', title: 'From a relaxed morning to a polished evening', read: '4 min read', body: 'Begin with a comfortable base such as a clean tee and well-fitting trousers. For daytime, add a relaxed overshirt and simple shoes; for evening, switch to a structured jacket and a more refined accessory. A few thoughtful changes can make the same outfit work for both plans.' },
    { topic: 'Shopping', tag: 'SMART SHOPPING', title: 'Choose pieces you will reach for', read: '5 min read', body: 'Think about your daily routine, local weather and the outfits you already wear before choosing a new piece. Check the fabric, care instructions and available sizes so the item suits your needs. A useful purchase should feel comfortable and work with more than one outfit.' },
  ];
  const [activeTopic, setActiveTopic] = useState('All');
  const topics = ['All', ...new Set(articles.map((article) => article.topic))];
  const visibleArticles = activeTopic === 'All' ? articles : articles.filter((article) => article.topic === activeTopic);

  return (
    <section id="blog" className="section-p1">
      <div className="journal-hero">
        <header className="editorial-heading">
          <span className="eyebrow">THE NORTHSTAR JOURNAL</span>
          <h2>Wear it your way.</h2>
          <p>Useful ideas for getting dressed, caring for your clothes and finding a style that feels like you.</p>
        </header>
        <figure className="journal-cover">
          <img src="/img/blog/b2.jpg" alt="A clothing collection curated for everyday style" loading="lazy" />
          <figcaption><span>THE STYLE EDIT</span><strong>Thoughtful pieces. More ways to wear them.</strong></figcaption>
        </figure>
      </div>
      <div className="journal-toolbar">
        <div>
          <span className="eyebrow">FIND YOUR NEXT READ</span>
          <p>Browse practical notes on personal style, fit and caring for your clothes.</p>
        </div>
        <div className="journal-filters" aria-label="Filter journal articles">
          {topics.map((topic) => (
            <button type="button" key={topic} className={activeTopic === topic ? 'active' : ''} aria-pressed={activeTopic === topic} onClick={() => setActiveTopic(topic)}>
              {topic}
            </button>
          ))}
        </div>
      </div>
      <div className="journal-grid">
        {visibleArticles.map((article, index) => (
          <article className={`blog-box journal-card journal-card-${index + 1}`} key={article.title}>
            <span className="eyebrow">{article.tag} · {article.read}</span>
            <h3>{article.title}</h3>
            <details className="journal-details">
              <summary>Read the story</summary>
              <p>{article.body}</p>
            </details>
            <Link to="/shop">Explore the collection <span aria-hidden="true">↗</span></Link>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProductSection({ onAdd, onWishlist, limit = 12, title = 'Featured Products', description = 'New modern designs added this season', shopMode = false }) {
  const [products, setProducts] = useState([]);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');

  useEffect(() => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (search.trim()) params.set('search', search.trim());
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    setStatus('loading');
    api.products(`?${params.toString()}`)
      .then((result) => {
        const catalog = result.data || [];
        setCatalogTotal(result.pagination?.total ?? catalog.length);
        setProducts(catalog);
        setStatus('ready');
      })
      .catch((requestError) => { setError(requestError.message); setStatus('error'); });
  }, [limit, search, category, sort]);

  return (
    <section id="product1" className="section-p1">
      <h2>{title}</h2>
      <p>{description}{shopMode && status === 'ready' ? ` · ${products.length} styles shown (${catalogTotal} in catalog)` : ''}</p>
      {shopMode && (
        <div className="shop-toolbar">
          <label><span className="visually-hidden">Search products</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the catalog" /></label>
          <label><span className="visually-hidden">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">All categories</option><option>Men Clothing</option><option>Women Clothing</option></select></label>
          <label><span className="visually-hidden">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="">Recently added</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></label>
        </div>
      )}
      {status === 'loading' && <p>Loading products...</p>}
      {status === 'error' && <p role="alert">Unable to load products: {error}</p>}
      {status === 'ready' && products.length === 0 && <p>No products available yet.</p>}
      {status === 'ready' && products.length > 0 && (
        <div className="pro-container">
          {products.map((product) => (
            <ProductCard key={product._id} product={{ ...product, id: product._id, image: product.images?.[0]?.url || FALLBACK_PRODUCT_IMAGE }} onAdd={onAdd} onWishlist={onWishlist} />
          ))}
        </div>
      )}
    </section>
  );
}

function Home({ onAdd, onWishlist }) {
  return (
    <>
      <section id="hero">
        <span className="hero-kicker">THE NEW NORTHSTAR EDIT</span>
        <h4>Made for the way you move</h4>
        <h2>Find pieces that feel like</h2>
        <h1>you<span>.</span></h1>
        <p>Discover expressive everyday styles, thoughtful details and new favorites for whatever is next.</p>
        <div className="hero-actions">
          <Link className="hero-cta" to="/shop">Explore the collection <span aria-hidden="true">→</span></Link>
          <Link className="hero-secondary" to="/about">Get to know us</Link>
        </div>
        <div className="hero-caption"><span aria-hidden="true">✦</span> A little more you, in every look.</div>
      </section>
      <nav className="home-highlights" aria-label="Explore Northstar">
        <Link to="/shop"><span className="home-highlight-icon" aria-hidden="true">✳</span><span><strong>Find your next favorite</strong><small>Explore the collection</small></span><span className="home-highlight-arrow" aria-hidden="true">↗</span></Link>
        <Link to="/wishlist"><span className="home-highlight-icon" aria-hidden="true">♡</span><span><strong>Keep the pieces you love</strong><small>Your personal wishlist</small></span><span className="home-highlight-arrow" aria-hidden="true">↗</span></Link>
        <Link to="/orders"><span className="home-highlight-icon" aria-hidden="true">⌁</span><span><strong>Your style, all together</strong><small>Account and order updates</small></span><span className="home-highlight-arrow" aria-hidden="true">↗</span></Link>
      </nav>
      <ProductSection onAdd={onAdd} onWishlist={onWishlist} title="Fresh from the collection" description="Everyday pieces, ready for your next chapter" />
    </>
  );
}

function Shop({ onAdd, onWishlist }) {
  return <ProductSection onAdd={onAdd} onWishlist={onWishlist} limit={200} title="The complete collection" description="Browse all available styles" shopMode />;
}

function Footer() {
  return (
    <footer className="dynamic-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" aria-label="AI-Powered Clothing Store home"><img src="/img/logo-img.png" className="logo" alt="Store logo" /></Link>
          <h2>Find your next favorite.</h2>
          <p>Thoughtful clothing, easier discovery, and a shopping experience made to move with you.</p>
          <Link className="footer-shop-link" to="/shop">Explore the collection <span aria-hidden="true">→</span></Link>
        </div>
        <nav className="footer-links" aria-label="Explore">
          <h3>Explore</h3>
          <Link to="/shop">Shop all</Link>
          <Link to="/orders">Order history</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/blog">The journal</Link>
        </nav>
        <nav className="footer-links" aria-label="Support">
          <h3>Support</h3>
          <Link to="/about">Our story</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/profile">Your account</Link>
          <Link to="/cart">Shopping bag</Link>
          <Link className="footer-admin-login" to="/admin/login">Admin login</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Northstar Store</span>
        <span>Designed for everyday discovery</span>
      </div>
    </footer>
  );
}

function AboutPage({ onAdd, onWishlist }) {
  const [products, setProducts] = useState([]);
  const [catalogTotal, setCatalogTotal] = useState(0);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const [catalogError, setCatalogError] = useState('');
  const [reloadCatalog, setReloadCatalog] = useState(0);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activePillar, setActivePillar] = useState(0);

  const pillars = [
    {
      title: 'Considered discovery',
      summary: 'Find pieces by category, fit and the way you plan to wear them.',
      detail: 'The catalog brings everyday and occasion pieces together, with product details and size information available before you decide.',
    },
    {
      title: 'Made for real life',
      summary: 'A shopping experience designed to work on every screen.',
      detail: 'Browse, compare and save pieces on your phone or desktop. Layouts and controls adapt to the screen instead of making you work around it.',
    },
    {
      title: 'Your experience, together',
      summary: 'Keep your bag, saved pieces and order updates close at hand.',
      detail: 'Sign in to keep your cart and wishlist with your account, then revisit order history whenever you need an update.',
    },
  ];

  useEffect(() => {
    let active = true;
    setCatalogStatus('loading');
    api.products('?limit=200')
      .then((result) => {
        if (!active) return;
        const catalog = result.data || [];
        setProducts(catalog);
        setCatalogTotal(result.pagination?.total ?? catalog.length);
        setCatalogError('');
        setCatalogStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        setCatalogError(error.message);
        setCatalogStatus('error');
      });
    return () => { active = false; };
  }, [reloadCatalog]);

  const categories = [...new Set(products.map((product) => product.subcategory).filter(Boolean))].sort();
  const visibleProducts = products
    .filter((product) => activeCategory === 'All' || product.subcategory === activeCategory)
    .slice(0, 4);
  const featuredCount = products.filter((product) => product.featured).length;

  return (
    <main className="about-page">
      <section id="about-head" className="section-p1">
        <div className="about-copy">
          <span className="eyebrow">A MORE PERSONAL WAY TO SHOP</span>
          <h2>Good style should feel effortless.</h2>
          <p className="about-lead">Style is personal. Shopping for it should feel that way, too.</p>
          <p>We built this experience around the moment you find a piece that fits your day, your taste and the way you want to show up. Browse a growing collection, explore helpful style ideas and discover new favorites without losing the pieces you already love.</p>
          <p>From saved looks to order updates, your shopping journey stays together in one responsive place—whether you are browsing between plans or taking your time at home.</p>
          <div className="about-values">
            {pillars.map((pillar, index) => (
              <button type="button" className={`about-value ${activePillar === index ? 'active' : ''}`} key={pillar.title} aria-pressed={activePillar === index} onClick={() => setActivePillar(index)}>
                <span>0{index + 1}</span> <strong>{pillar.title}</strong> <small>{pillar.summary}</small>
              </button>
            ))}
          </div>
          <article className="about-pillar-detail" aria-live="polite">
            <span className="eyebrow">OUR APPROACH</span>
            <h3>{pillars[activePillar].title}</h3>
            <p>{pillars[activePillar].detail}</p>
          </article>
        </div>
        <div className="about-visual">
          <figure className="about-feature-card">
            <img src="/img/about/a6.jpg" alt="A curated clothing rack and styling inspiration" loading="lazy" />
            <figcaption><span>THE NORTHSTAR EDIT</span> <strong>Pieces for the everyday—and everything around it.</strong></figcaption>
          </figure>
          <div className="about-stats">
            <div><strong>{catalogStatus === 'ready' ? catalogTotal.toLocaleString('en-IN') : '—'}</strong> <span>active styles in our catalog</span></div>
            <div><strong>{catalogStatus === 'ready' ? categories.length : '—'}</strong> <span>clothing types to browse</span></div>
            <div><strong>{catalogStatus === 'ready' ? featuredCount : '—'}</strong> <span>featured styles available now</span></div>
          </div>
          {catalogStatus === 'loading' && <p className="about-catalog-status" role="status">Loading the live collection…</p>}
          {catalogStatus === 'error' && <p className="about-catalog-status error" role="alert">Catalog details are unavailable: {catalogError}</p>}
        </div>
      </section>
      <section className="about-discover section-p1">
        <header className="about-discover-heading">
          <div><span className="eyebrow">EXPLORE THE COLLECTION</span> <h2>Find a piece for your next chapter.</h2></div>
          <Link className="about-shop-link" to="/shop">Browse all styles <span aria-hidden="true">→</span></Link>
        </header>
        {catalogStatus === 'error' && <div className="about-retry"><p>We could not load styles right now.</p><button type="button" className="normal" onClick={() => setReloadCatalog((count) => count + 1)}>Try again</button></div>}
        {catalogStatus === 'ready' && (
          <>
            <div className="about-category-filters" aria-label="Filter styles by clothing type">
              {['All', ...categories.slice(0, 7)].map((category) => (
                <button type="button" key={category} className={activeCategory === category ? 'active' : ''} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)}>{category}</button>
              ))}
            </div>
            {visibleProducts.length
              ? <div className="pro-container">{visibleProducts.map((product) => <ProductCard key={product._id} product={{ ...product, id: product._id, image: product.images?.[0]?.url || '/img/products/products f1-img.jpg' }} onAdd={onAdd} onWishlist={onWishlist} />)}</div>
              : <p className="about-catalog-status">No styles are listed in this clothing type yet.</p>}
          </>
        )}
      </section>
    </main>
  );
}

function ContactPage() {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [mapQuery, setMapQuery] = useState('');
  const [mapLocation, setMapLocation] = useState('India');
  const submit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    setSending(true);
    setMessage('');
    try {
      const result = await api.contactMessage(values);
      setMessage(result.message);
      form.reset();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSending(false);
    }
  };
  return (
    <main className="contact-page">
      <header className="contact-hero"><span className="eyebrow">WE’RE HERE TO HELP</span> <h1>Let’s talk.</h1> <p>Questions about a piece, your order or finding the right fit? Send us a note and we’ll point you in the right direction.</p></header>
      <div className="contact-layout">
        <section className="contact-info">
          <article><span>01 / CUSTOMER CARE</span> <h2>Here for the details.</h2> <p>For order updates, account help and product questions, use the contact form. Include your order number when you’re asking about an existing purchase.</p> <Link to="/orders">View your orders →</Link></article>
          <article><span>02 / FIND YOUR WAY</span> <h2>Explore on the map.</h2> <p>Our store location has not been configured yet. Search for a location to explore the map.</p>
            <form className="map-search" onSubmit={(event) => { event.preventDefault(); if (mapQuery.trim()) setMapLocation(mapQuery.trim()); }}>
              <input aria-label="Search map location" value={mapQuery} onChange={(event) => setMapQuery(event.target.value)} placeholder="Search a city or area" />
              <button type="submit" className="normal">Find</button>
            </form>
            <div className="map-frame"><iframe title={`OpenStreetMap search centered on ${mapLocation}`} src={`https://www.google.com/maps?q=${encodeURIComponent(mapLocation)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
          </article>
        </section>
        <section id="form-details" className="contact-form-card">
          <form onSubmit={submit}>
            <span className="eyebrow">SEND A MESSAGE</span> <h2>How can we help?</h2>
            <div className="contact-form-row"><input name="name" placeholder="Full name" required /> <input name="email" type="email" placeholder="Email address" required /></div>
            <input name="subject" placeholder="What can we help with?" required />
            <textarea name="message" placeholder="Tell us a little more..." rows="7" required />
            <button type="submit" className="normal" disabled={sending}>{sending ? 'Sending…' : 'Send your message'} <span aria-hidden="true">→</span></button>
            {message && <p role="status">{message}</p>}
          </form>
        </section>
      </div>
    </main>
  );
}

function ProfilePage() {
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ecommerce_user')); } catch { return null; }
  });
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('ecommerce_token');
    if (!token) {
      setLoading(false);
      return () => { active = false; };
    }

    api.me(token)
      .then((result) => {
        if (!active) return;
        const freshUser = result.user;
        setUser(freshUser);
        setName(freshUser.name || '');
        setPhone(freshUser.phone || '');
        localStorage.setItem('ecommerce_user', JSON.stringify(freshUser));
      })
      .catch((error) => {
        if (active) setMessage(`Could not load your profile. ${error.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  if (loading) {
    return <main className="profile-page"><section className="profile-loading" role="status">Loading your account…</section></main>;
  }
  if (!user) {
    return (
      <main className="profile-page">
        <section className="profile-empty">
          <span className="profile-eyebrow">YOUR ACCOUNT</span>
          <h1>Sign in to see your profile.</h1>
          <p>Access your account details, saved pieces and order history in one place.</p>
          <Link className="normal profile-primary-link" to="/login">Sign in</Link>
        </section>
      </main>
    );
  }

  const updateProfile = async (event) => {
    event.preventDefault();
    const token = localStorage.getItem('ecommerce_token');
    setSaving(true);
    setMessage('');
    try {
      const result = await api.updateProfile({ name, phone }, token);
      localStorage.setItem('ecommerce_user', JSON.stringify(result.user));
      setUser(result.user);
      setName(result.user.name || '');
      setPhone(result.user.phone || '');
      setMessage('Your profile has been updated.');
    } catch (error) {
      setMessage(`We couldn't update your profile. ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <main className="profile-page">
      <header className="profile-hero">
        <div>
          <span className="profile-eyebrow">YOUR NORTHSTAR ACCOUNT</span>
          <h1>Your details, all together.</h1>
          <p>Keep your account up to date and find your shopping essentials in one place.</p>
        </div>
        <div className="profile-hero-mark" aria-hidden="true">N <span>°</span></div>
      </header>
      {message && <p className="profile-message" role="status">{message}</p>}
      <div className="profile-layout">
        <aside className="profile-summary">
          <div className="profile-avatar" aria-hidden="true">{initials || 'N'}</div>
          <span className="profile-eyebrow">CUSTOMER ACCOUNT</span>
          <h2>{user.name}</h2>
          <p className="profile-email">{user.email}</p>
          <div className="profile-summary-divider" />
          <nav className="profile-shortcuts" aria-label="Account shortcuts">
            <Link to="/orders"><span aria-hidden="true">↗</span> Your orders</Link>
            <Link to="/wishlist"><span aria-hidden="true">♡</span> Saved pieces</Link>
            <Link to="/cart"><span aria-hidden="true">⌑</span> Shopping bag</Link>
          </nav>
          <button className="profile-logout" type="button" onClick={() => {
            const token = localStorage.getItem('ecommerce_token');
            if (token) api.logout(token).catch((error) => console.error('Could not invalidate the server session:', error));
            localStorage.removeItem('ecommerce_token');
            localStorage.removeItem('ecommerce_user');
            window.dispatchEvent(new Event('ecommerce-auth-changed'));
            navigate('/login', { replace: true });
          }}>Sign out <span aria-hidden="true">→</span></button>
        </aside>
        <section className="profile-card">
          <div className="profile-card-heading">
            <div>
              <span className="profile-eyebrow">PERSONAL INFORMATION</span>
              <h2>Account details</h2>
              <p>Update the details associated with your account.</p>
            </div>
            <span className="profile-edit-mark" aria-hidden="true">✳</span>
          </div>
          <form className="profile-form" onSubmit={updateProfile}>
            <label>
              <span>Full name</span>
              <input name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} minLength="2" required />
            </label>
            <label>
              <span>Email address</span>
              <input value={user.email} type="email" autoComplete="email" readOnly aria-describedby="profile-email-note" />
              <small id="profile-email-note">Email address is linked to your sign-in.</small>
            </label>
            <label>
              <span>Phone number <em>Optional</em></span>
              <input name="phone" type="tel" autoComplete="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Add a contact number" />
            </label>
            <div className="profile-form-footer">
              <p>Your profile is only visible to you.</p>
              <button className="normal" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'} <span aria-hidden="true">→</span></button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function App() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [cart, setCart] = useState([]);
  const [chatProducts, setChatProducts] = useState([]);
  const [wishlistMessage, setWishlistMessage] = useState('');
  const [cartMessage, setCartMessage] = useState('');

  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname, navigationType]);

  useEffect(() => {
    const firstSegment = location.pathname.split('/').filter(Boolean)[0] || 'home';
    const page = firstSegment === 'products'
      ? 'product'
      : location.pathname === '/admin/login'
        ? 'admin-login'
        : firstSegment;
    document.body.dataset.storePage = page;
    return () => { delete document.body.dataset.storePage; };
  }, [location.pathname]);

  useEffect(() => {
    api.products('?limit=200')
      .then((result) => setChatProducts(result.data || []))
      .catch(() => setChatProducts([]));
  }, []);

  const addToCart = async (product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) return current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...current, { ...product, quantity: 1 }];
    });
    const token = localStorage.getItem('ecommerce_token');
    if (token) {
      try {
        const result = await api.addCartItem({ productId: product.id, quantity: 1 }, token);
        const persistedItems = (result.data?.items || []).map(normalizeCartItem);
        const persistedItem = persistedItems.find((item) => item.id === product.id);
        if (persistedItem) {
          setCart((current) => current.map((item) => item.id === product.id
            ? { ...item, cartItemId: persistedItem.cartItemId }
            : item));
        }
        setCartMessage('');
      } catch (error) {
        setCart((current) => current.flatMap((item) => {
          if (item.id !== product.id) return [item];
          return item.quantity <= 1 ? [] : [{ ...item, quantity: item.quantity - 1 }];
        }));
        setCartMessage(error.message);
      }
    }
  };

  const changeCartQuantity = async (item, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) return;
    setCart((current) => current.map((entry) => entry.id === item.id ? { ...entry, quantity } : entry));
    const token = localStorage.getItem('ecommerce_token');
    if (!token || !item.cartItemId) return;
    try {
      await api.updateCartItem(item.cartItemId, { quantity }, token);
      setCartMessage('');
    } catch (error) {
      setCart((current) => current.map((entry) => entry.id === item.id ? { ...entry, quantity: item.quantity } : entry));
      setCartMessage(error.message);
    }
  };

  const removeFromCart = async (item) => {
    setCart((current) => current.filter((entry) => entry.id !== item.id));
    const token = localStorage.getItem('ecommerce_token');
    if (!token || !item.cartItemId) return;
    try {
      await api.removeCartItem(item.cartItemId, token);
      setCartMessage('');
    } catch (error) {
      setCart((current) => current.some((entry) => entry.id === item.id) ? current : [...current, item]);
      setCartMessage(error.message);
    }
  };

  const addToWishlist = async (product) => {
    const token = localStorage.getItem('ecommerce_token');
    if (!token) {
      setWishlistMessage('Log in to save products to your wishlist.');
      return;
    }
    try {
      await api.addWishlist(product.id, token);
      setWishlistMessage(`${product.name} saved to your wishlist.`);
    } catch (error) {
      setWishlistMessage(error.message);
    }
    window.setTimeout(() => setWishlistMessage(''), 2800);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const clearPlacedOrderCart = () => {
    setCart([]);
    setCartMessage('');
  };

  return (
    <>
      <CartPersistence cart={cart} setCart={setCart} />
      <Header cartCount={cartCount} />
      {cartMessage && <p role="status">{cartMessage}</p>}
      <Routes>
        <Route path="/" element={<Home onAdd={addToCart} onWishlist={addToWishlist} />} />
        <Route path="/shop" element={<Shop onAdd={addToCart} onWishlist={addToWishlist} />} />
        <Route path="/products/:id" element={<ProductDetails onAdd={addToCart} />} />
        <Route path="/cart" element={<CartPage cart={cart} onQuantityChange={changeCartQuantity} onRemove={removeFromCart} />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="/forgot-password" element={<PasswordRecoveryPage />} />
        <Route path="/reset-password" element={<PasswordRecoveryPage reset />} />
        <Route path="/checkout" element={<Checkout cart={cart} onOrderPlaced={clearPlacedOrderCart} />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/wishlist" element={<WishlistPage onAdd={addToCart} catalog={chatProducts} />} />
        <Route path="/orders" element={<OrdersPage onAdd={addToCart} />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/about" element={<AboutPage onAdd={addToCart} onWishlist={addToWishlist} />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<SimplePage title="Page not found" />} />
      </Routes>
      <AIChatbot products={chatProducts} cartCount={cartCount} />
      {wishlistMessage && <div className="site-toast" role="status">{wishlistMessage}</div>}
      <Footer />
    </>
  );
}