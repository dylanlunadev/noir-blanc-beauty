import { JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal, useEffect, useMemo, useState } from 'react';
import { Routes, Route, Link, useParams, useSearchParams } from 'react-router-dom';
import { Header, Footer, ProductCard, money } from './components';
import { taxonomy } from './data';
import type { CartLine } from './types';
import { request } from './api';
import { ArrowRight, Check, Plus, Minus, PackageCheck, ShieldCheck, Search, SlidersHorizontal, Heart, Trash2 } from 'lucide-react';
function App() {
    const [cart, setCart] = useState<CartLine[]>(() => JSON.parse(localStorage.getItem('nb_cart') || '[]'));
    const [favorites, setFavorites] = useState<string[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [notice, setNotice] = useState('');
    useEffect(() => { localStorage.setItem('nb_cart', JSON.stringify(cart)); }, [cart]);
    useEffect(() => {
        request<any[]>('/products').then(setProducts).catch((error) => console.error('No se pudo cargar el catálogo:', error));
    }, []);
    useEffect(() => {
        if (!localStorage.getItem('nb_token'))
            return;
        request<any[]>('/favorites').then((rows) => setFavorites(rows.map((row) => row.productId))).catch(() => setFavorites([]));
    }, []);
    const add = (variant: any, product: any) => {
        setCart((old) => {
            const found = old.find((item) => item.variantId === variant.id);
            return found
                ? old.map((item) => item.variantId === variant.id ? { ...item, quantity: item.quantity + 1 } : item)
                : [...old, { variantId: variant.id, productName: product.name, shadeName: variant.shadeName, priceCop: variant.priceCop, quantity: 1 }];
        });
        setNotice(`${product.name} · ${variant.shadeName} añadido al carrito`);
    };
    const refreshProducts = async () => { const rows = await request<any[]>('/products'); setProducts(rows); };
    const toggleFavorite = async (productId: string) => {
        if (!localStorage.getItem('nb_token')) {
            setNotice('Inicia sesión para guardar tus favoritos.');
            window.location.href = '/auth';
            return;
        }
        try {
            const result = await request<{
                favorited: boolean;
            }>('/favorites/toggle', { method: 'POST', body: JSON.stringify({ productId }) });
            setFavorites((current) => result.favorited ? [...new Set([...current, productId])] : current.filter((id) => id !== productId));
            setNotice(result.favorited ? 'Producto añadido a favoritos.' : 'Producto eliminado de favoritos.');
        }
        catch (error: any) {
            setNotice(error.message || 'No se pudo actualizar favoritos.');
        }
    };
    const change = (id: string, delta: number) => setCart((old) => old.map((item) => item.variantId === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
    const remove = (id: string) => setCart((old) => old.filter((item) => item.variantId !== id));
    return <>
    <Header cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}/>
    <div className="sr-only" aria-live="polite">{notice}</div>
    <Routes>
      <Route path="/" element={<Home add={add} products={products} favorites={favorites} toggleFavorite={toggleFavorite}/>}/>
      <Route path="/catalog" element={<Catalog add={add} products={products} favorites={favorites} toggleFavorite={toggleFavorite}/>}/>
      <Route path="/catalog/:slug" element={<Detail add={add} products={products} favorites={favorites} toggleFavorite={toggleFavorite}/>}/>
      <Route path="/bundles" element={<Bundles add={add} products={products}/>}/>
      <Route path="/cart" element={<Cart cart={cart} change={change} remove={remove}/>}/>
      <Route path="/checkout" element={<Checkout cart={cart} clear={() => setCart([])}/>}/>
      <Route path="/auth" element={<Auth />}/>
      <Route path="/profile" element={<Profile />}/>
      <Route path="/admin" element={<Admin onProductsChanged={refreshProducts}/>}/>
      <Route path="/support" element={<Support />}/>
      <Route path="/contact" element={<Contact />}/>
      <Route path="/about" element={<About />}/>
      <Route path="/terms" element={<Terms />}/>
      <Route path="/favorites" element={<Favorites favorites={favorites} toggleFavorite={toggleFavorite} add={add}/>}/>
      <Route path="*" element={<NotFound />}/>
    </Routes>
    <Footer />
  </>;
}
function Home({ add, products, favorites, toggleFavorite }: any) { return <main id="main-content"><section className="hero"><div className="hero-copy"><p className="eyebrow light">NOIR & BLANC BEAUTY · COLOMBIA</p><h1>Conscious beauty.<br /><em>Defined.</em></h1><p>Una expresión de belleza esencial, donde la intención se encuentra con la simplicidad.</p><Link className="button button-light" to="/catalog">Descubrir colección <ArrowRight size={16}/></Link></div><div className="hero-visual"><img src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1400&auto=format&fit=crop" alt="Composición editorial de cosmética y belleza en tonos neutros"/></div><div className="hero-index">01 / 04</div></section><section className="section category-section"><div className="section-heading"><div><p className="eyebrow">THE COLLECTION</p><h2>Explora por categoría</h2></div><Link className="under-link" to="/catalog">Ver todo <ArrowRight size={15}/></Link></div><div className="category-grid">{taxonomy.map((c, i) => <Link className={`category-tile tile-${i}`} to={`/catalog?category=${c.slug}`} key={c.slug}><span>0{i + 1}</span><h3>{c.name}</h3><p>{c.subs.length} esenciales</p><ArrowRight /></Link>)}</div></section><section className="section featured-section"><div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Selección destacada</h2></div><Link className="under-link" to="/catalog">Ver colección <ArrowRight size={15}/></Link></div><div className="product-grid">{products.filter((p: any) => p.featured).map((p: any) => <ProductCard key={p.id} product={p} onAdd={add} isFavorite={favorites.includes(p.id)} onToggleFavorite={() => toggleFavorite(p.id)}/>)}</div>{products.length === 0 && <p className="microcopy">Estamos preparando nuestra primera colección. Muy pronto encontrarás aquí los productos N&B.</p>}</section><section className="manifesto"><p className="eyebrow light">THE N&B PHILOSOPHY</p><h2>Menos ruido.<br /><em>Más intención.</em></h2><p>Elegimos lo esencial. Creamos rituales que se sienten propios.</p><Link to="/about" className="button button-outline">Nuestra historia <ArrowRight size={16}/></Link></section><section className="trust-strip"><div><ShieldCheck /><h3>Beauty with care</h3><p>Información clara de ingredientes y uso.</p></div><div><PackageCheck /><h3>Thoughtful delivery</h3><p>Compras en Colombia, precios en COP.</p></div><div><Check /><h3>Conscious choices</h3><p>Descubre fórmulas y atributos.</p></div></section></main>; }
function Catalog({ add, products, favorites, toggleFavorite }: any) { const [params] = useSearchParams(); const [search, setSearch] = useState(''); const [skin, setSkin] = useState(''); const [undertone, setUndertone] = useState(''); const [finish, setFinish] = useState(''); const [vegan, setVegan] = useState(false); const [cruelty, setCruelty] = useState(false); const [waterproof, setWaterproof] = useState(false); const [category, setCategory] = useState(params.get('category') || ''); const filteredProducts = useMemo(() => products.filter((p: any) => (!category || p.category.toLowerCase().replace('_', '-') === category || p.category.toLowerCase() === category.replace('-', '_')) && (!search || `${p.name} ${p.subcategory}`.toLowerCase().includes(search.toLowerCase())) && (!skin || p.skinTypes.includes(skin)) && (!finish || p.finish === finish) && (!vegan || p.isVegan) && (!cruelty || p.isCrueltyFree) && (!waterproof || p.isWaterproof) && (!undertone || p.variants.some((v: { undertone: string; }) => v.undertone === undertone))), [products, search, skin, finish, vegan, cruelty, waterproof, undertone, category]); return <main id="main-content" className="page-shell"><div className="page-intro"><p className="eyebrow">THE COLLECTION / 01</p><h1>All essentials</h1><p>Encuentra tu fórmula, tu tono y tu ritual.</p></div><div className="catalog-layout"><aside className="filters"><div className="filter-title"><h2>Filtrar</h2><SlidersHorizontal size={17}/></div><label className="field-label" htmlFor="search">Buscar</label><div className="search-field"><Search size={16}/><input id="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Producto o categoría"/></div><FilterGroup title="Categoría"><select aria-label="Categoría" value={category} onChange={e => setCategory(e.target.value)}><option value="">Todas</option>{taxonomy.map(t => <option key={t.slug} value={t.slug}>{t.name}</option>)}</select></FilterGroup><FilterGroup title="Tipo de piel"><select aria-label="Tipo de piel" value={skin} onChange={e => setSkin(e.target.value)}><option value="">Todos</option><option value="grasa">Grasa</option><option value="seca">Seca</option><option value="mixta">Mixta</option></select></FilterGroup><FilterGroup title="Subtono"><select aria-label="Subtono" value={undertone} onChange={e => setUndertone(e.target.value)}><option value="">Todos</option><option value="CALIDO">Cálido</option><option value="FRIO">Frío</option><option value="NEUTRO">Neutro</option></select></FilterGroup><FilterGroup title="Acabado"><select aria-label="Acabado" value={finish} onChange={e => setFinish(e.target.value)}><option value="">Todos</option><option value="mate">Mate</option><option value="satinado">Satinado</option><option value="glow">Glow</option></select></FilterGroup><div className="filter-checks"><label><input type="checkbox" checked={vegan} onChange={e => setVegan(e.target.checked)}/> Vegano</label><label><input type="checkbox" checked={cruelty} onChange={e => setCruelty(e.target.checked)}/> Cruelty-free</label><label><input type="checkbox" checked={waterproof} onChange={e => setWaterproof(e.target.checked)}/> A prueba de agua</label></div><button className="reset-link" onClick={() => { setSearch(''); setSkin(''); setUndertone(''); setFinish(''); setVegan(false); setCruelty(false); setWaterproof(false); setCategory(''); }}>Limpiar filtros</button></aside><section className="catalog-results"><div className="results-meta"><span aria-live="polite">{filteredProducts.length} productos</span><span>Orden: Relevancia</span></div><div className="product-grid">{filteredProducts.map((p: any) => <ProductCard key={p.id} product={p} onAdd={add} isFavorite={favorites.includes(p.id)} onToggleFavorite={() => toggleFavorite(p.id)}/>)}</div>{filteredProducts.length === 0 && <p className="empty-state">No encontramos productos con esos filtros.</p>}</section></div></main>; }
function FilterGroup({ title, children }: any) { return <div className="filter-group"><h3>{title}</h3>{children}</div>; }
function Detail({ add, products, favorites, toggleFavorite }: any) {
    const { slug } = useParams();
    const p = products.find((x: any) => x.slug === slug);
    const [params, setParams] = useSearchParams();
    const [qty, setQty] = useState(1);
    const v = p?.variants.find((x: { shadeSlug: string | null; }) => x.shadeSlug === params.get('shade')) || p?.variants[0];
    useEffect(() => {
        if (p && v) {
            document.title = `${p.name} | NOIR & BLANC BEAUTY`;
            let m = document.querySelector('meta[name="description"]');
            m?.setAttribute('content', p.description);
        }
        return () => { document.title = 'NOIR & BLANC BEAUTY'; };
    }, [p, v]);
    if (!p || !v)
        return <NotFound />;
    return <main id="main-content" className="page-shell"><div className="breadcrumbs"><Link to="/">Home</Link> / <Link to="/catalog">Shop</Link> / {p.name}</div><div className="detail-layout"><div className="detail-gallery"><div className="gallery-main"><img src={v.galleryUrls[0]} alt={`${p.name}, ${v.shadeName}`} fetchPriority="high"/></div><div className="gallery-caption">N&B BEAUTY · PRODUCT No. {p.id.toUpperCase()}</div></div><section className="detail-info"><p className="eyebrow">{p.brand} / {p.subcategory}</p><h1>{p.name}</h1><p className="detail-desc">{p.description}</p><div className="detail-price">{money(v.priceCop)} <span>COP</span></div><button type="button" className={`favorite-inline ${favorites.includes(p.id) ? "is-favorite" : ""}`} onClick={() => toggleFavorite(p.id)}><Heart size={17} fill={favorites.includes(p.id) ? "currentColor" : "none"}/>{favorites.includes(p.id) ? "Guardado en favoritos" : "Añadir a favoritos"}</button><div className="detail-block"><h2>Selecciona tu tono</h2><p className="shade-name">{v.shadeName} · Subtono {v.undertone.toLowerCase()}</p><div role="radiogroup" aria-label="Seleccionar tono" className="swatches">{p.variants.map((x: { id: Key | null | undefined; shadeName: string | undefined; undertone: any; swatchHex: any; shadeSlug: any; }) => <button key={x.id} role="radio" aria-checked={x.id === v.id} aria-label={`Tono ${x.shadeName} - Subtono ${x.undertone}`} title={x.shadeName} className={`swatch ${x.id === v.id ? 'selected' : ''}`} style={{ background: x.swatchHex }} onClick={() => setParams({ shade: x.shadeSlug })}/>)}</div><div className="sr-only" aria-live="polite">{v.shadeName}, {money(v.priceCop)}, {v.stock > 0 ? 'Disponible' : 'Agotado'}</div></div><p className={`stock ${v.stock > 0 ? 'in-stock' : 'out-stock'}`}>{v.stock > 0 ? 'Disponible' : 'Agotado'} {v.stock > 0 && `· ${v.stock} unidades`}</p><div className="purchase-row"><div className="quantity"><button aria-label="Reducir cantidad" onClick={() => setQty(Math.max(1, qty - 1))}><Minus size={14}/></button><span>{qty}</span><button aria-label="Aumentar cantidad" onClick={() => setQty(Math.min(v.stock || 1, qty + 1))}><Plus size={14}/></button></div><button className="button button-dark grow" disabled={v.stock < 1} onClick={() => {
            for (let i = 0; i < qty; i++)
                add(v, p);
        }}>Añadir al carrito</button></div><div className="product-accordions"><details open><summary>Modo de uso</summary><p>{p.usageInstructions}</p></details><details><summary>Ingredientes INCI</summary><p>{p.inciIngredients.join(', ')}</p></details><details><summary>Información y registro</summary><p>Registro sanitario: {p.invimaCode}<br />Vegano: {p.isVegan ? 'Sí' : 'No'} · Cruelty-free: {p.isCrueltyFree ? 'Sí' : 'No'} · Waterproof: {p.isWaterproof ? 'Sí' : 'No'}</p></details></div></section></div></main>;
}
function Bundles({ add, products }: any) {
    const [selected, setSelected] = useState<string[]>([]);
    const [message, setMessage] = useState('');
    const variants = products.flatMap((p: any) => p.variants.map((v: any) => ({ ...v, product: p })));
    const total = selected.reduce((s, id) => s + (variants.find((v: { id: string; }) => v.id === id)?.priceCop || 0), 0);
    const validate = async () => {
        try {
            const result: any = await request('/bundles/validate-stock', { method: 'POST', body: JSON.stringify({ items: selected.map(variantId => ({ variantId, quantity: 1 })) }) });
            return result.valid !== false;
        }
        catch {
            return selected.every(id => (variants.find((v: { id: string; }) => v.id === id)?.stock || 0) > 0);
        }
    };
    const toggle = (id: string) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
    const submit = async () => {
        if (selected.length < 2) {
            setMessage('Selecciona al menos dos productos para crear tu kit.');
            return;
        }
        const ok = await validate();
        if (!ok) {
            setMessage('Uno o más tonos no tienen stock suficiente.');
            return;
        }
        selected.forEach(id => { const v = variants.find((x: { id: string; }) => x.id === id)!; add(v, v.product); });
        setMessage('Tu kit está listo y se ha añadido al carrito.');
    };
    return <main id="main-content" className="page-shell"><div className="page-intro"><p className="eyebrow">BUILD YOUR RITUAL</p><h1>Dynamic bundles</h1><p>Combina tus esenciales y crea un kit a tu manera.</p></div><div className="bundle-layout"><section><div className="bundle-progress"><span>01 — Selecciona tus favoritos</span><span>{selected.length} seleccionados</span></div><div className="bundle-products">{variants.map((v: { id: string; galleryUrls: (string | undefined)[]; product: { name: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; }; shadeName: string | number | bigint | boolean | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<string | number | bigint | boolean | ReactPortal | ReactElement<unknown, string | JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | null | undefined; stock: number; priceCop: number; }) => <button key={v.id} className={`bundle-option ${selected.includes(v.id) ? 'chosen' : ''}`} onClick={() => toggle(v.id)} aria-pressed={selected.includes(v.id)}><img src={v.galleryUrls[0]} alt="" loading="lazy"/><span><b>{v.product.name}</b><small>{v.shadeName} · {v.stock > 0 ? 'En stock' : 'Agotado'}</small><strong>{money(v.priceCop)}</strong></span><span className="choose-mark">{selected.includes(v.id) ? <Check /> : <Plus />}</span></button>)}</div></section><aside className="bundle-summary"><p className="eyebrow">YOUR SELECTION</p><h2>Bundle summary</h2><p>{selected.length} productos elegidos</p><div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div><button className="button button-dark full" onClick={submit}>Añadir kit al carrito <ArrowRight size={16}/></button><p className="microcopy" aria-live="polite">{message}</p></aside></div></main>;
}
function Cart({ cart, change, remove }: any) { const total = cart.reduce((s: any, x: any) => s + x.priceCop * x.quantity, 0); return <main id="main-content" className="page-shell"><div className="page-intro"><p className="eyebrow">YOUR SELECTION</p><h1>Shopping bag</h1><p>Los esenciales que has elegido.</p></div>{!cart.length ? <div className="empty-state"><h2>Tu carrito está vacío</h2><Link className="button button-dark" to="/catalog">Descubrir productos</Link></div> : <div className="cart-layout"><section>{cart.map((x: any) => <article className="cart-line" key={x.variantId}><div className="cart-thumb"><PackageCheck /></div><div className="cart-description"><h2>{x.productName}</h2><p>{x.shadeName}</p><strong>{money(x.priceCop)}</strong></div><div className="quantity"><button aria-label="Reducir" onClick={() => change(x.variantId, -1)}><Minus size={14}/></button><span>{x.quantity}</span><button aria-label="Aumentar" onClick={() => change(x.variantId, 1)}><Plus size={14}/></button></div><button className="icon-button" aria-label={`Eliminar ${x.productName}`} onClick={() => remove(x.variantId)}><Trash2 size={17}/></button></article>)}</section><aside className="order-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{money(total)}</strong></div><div><span>Envío</span><span>Se calcula al continuar</span></div><div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div><Link className="button button-dark full" to="/checkout">Proceder al pago <ArrowRight size={16}/></Link></aside></div>}</main>; }
function Checkout({ cart, clear }: any) {
    const [method, setMethod] = useState('PSE');
    const [busy, setBusy] = useState(false);
    const [msg, setMsg] = useState('');
    const total = cart.reduce((s: any, x: any) => s + x.priceCop * x.quantity, 0);
    const submit = async (e: any) => {
        e.preventDefault();
        setBusy(true);
        try {
            const result: any = await request('/payments/checkout', { method: 'POST', body: JSON.stringify({ items: cart.map((x: any) => ({ variantId: x.variantId, quantity: x.quantity })), method, customerName: e.target.name.value, email: e.target.email.value, shippingAddress: e.target.address.value, city: e.target.city.value }) });
            setMsg(`Pedido confirmado · ${result.order?.id || result.orderId || 'Gracias por tu compra'}`);
            clear();
        }
        catch (err: any) {
            setMsg(err.message || 'No se pudo procesar. Verifica inventario.');
        }
        finally {
            setBusy(false);
        }
    };
    return <main id="main-content" className="page-shell"><div className="page-intro"><p className="eyebrow">SECURE CHECKOUT</p><h1>Finalizar compra</h1><p>Entrega en Colombia · Valores en COP</p></div>{cart.length === 0 ? <div className="empty-state"><p>No tienes productos pendientes de pago.</p><Link to="/catalog" className="under-link">Volver al catálogo</Link></div> : <form className="checkout-layout" onSubmit={submit}><section className="form-panel"><h2>01. Información de envío</h2><div className="form-grid"><Field id="name" label="Nombre completo" required/><Field id="email" label="Correo electrónico" type="email" required/><Field id="address" label="Dirección" required/><Field id="city" label="Ciudad" required/><Field id="phone" label="Teléfono" required/></div><h2>02. Método de pago</h2><div className="payment-options">{['PSE', 'Nequi', 'Daviplata', 'Tarjeta', 'Simulación académica'].map(m => <label key={m} className={method === m ? 'payment-selected' : ''}><input type="radio" name="payment" value={m} checked={method === m} onChange={() => setMethod(m)}/>{m}</label>)}</div><p className="microcopy">La opción académica simula el flujo; no procesa dinero real ni almacena datos de tarjetas.</p></section><aside className="order-summary"><h2>Resumen del pedido</h2>{cart.map((x: any) => <div key={x.variantId}><span>{x.productName} × {x.quantity}</span><strong>{money(x.priceCop * x.quantity)}</strong></div>)}<div className="summary-total"><span>Total COP</span><strong>{money(total)}</strong></div><button className="button button-dark full" disabled={busy}>{busy ? 'Procesando…' : 'Confirmar pedido'}</button><p className="microcopy" aria-live="polite">{msg}</p></aside></form>}</main>;
}
function Field({ id, label, type = 'text', required = false }: any) { const [value, setValue] = useState(''); const invalid = required && !value; return <div className="field"><label htmlFor={id}>{label}{required ? ' *' : ''}</label><input id={id} name={id} type={type} value={value} onChange={e => setValue(e.target.value)} required={required} aria-required={required ? 'true' : undefined} aria-invalid={invalid ? 'true' : 'false'} aria-describedby={`${id}-error`}/><span className="field-error" id={`${id}-error`}>{invalid ? 'Este campo es obligatorio.' : ' '}</span></div>; }
function Auth() {
    const [mode, setMode] = useState('login');
    const [msg, setMsg] = useState('');
    const [busy, setBusy] = useState(false);
    const [isError, setIsError] = useState(false);
    const submit = async (e: any) => {
        e.preventDefault();
        setMsg('');
        setIsError(false);
        setBusy(true);
        const d = new FormData(e.currentTarget);
        try {
            const payload: any = { email: String(d.get('email') || '').trim(), password: String(d.get('password') || ''), acceptedTerms: true };
            if (mode === 'register') {
                payload.username = String(d.get('username') || '').trim();
                payload.name = String(d.get('name') || '').trim();
            }
            const r: any = await request(`/auth/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', body: JSON.stringify(payload) });
            if (r.token)
                localStorage.setItem('nb_token', r.token);
            setMsg(r.user?.role === 'ADMIN' ? 'Cuenta creada. Acceso administrador concedido.' : mode === 'register' ? 'Tu cuenta se creó correctamente.' : 'Sesión iniciada correctamente.');
            location.href = r.user?.role === 'ADMIN' ? '/admin' : '/profile';
        }
        catch (err: any) {
            setIsError(true);
            setMsg(err?.message || 'No se pudo crear la cuenta. Comprueba los datos e inténtalo de nuevo.');
        }
        finally {
            setBusy(false);
        }
    };
    return <main id="main-content" className="page-shell auth-shell">
  <div className="auth-art"><img src="/brand/logo-negativo-hd.png" alt="NOIR & BLANC BEAUTY"/></div>
  <form className="auth-form" onSubmit={submit}>
   <p className="eyebrow">WELCOME TO N&B</p><h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
   <div className="auth-tabs">
    <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setMsg(''); }}>Log in</button>
    <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setMsg(''); }}>Sign up</button>
   </div>
   {mode === 'register' && <><Field id="name" label="Nombre" required/><Field id="username" label="Usuario (mínimo 3 caracteres)" required/></>}
   <Field id="email" label="Email" type="email" required/>
   <Field id="password" label="Contraseña (mínimo 8 caracteres)" type="password" required/>
   <button className="button button-dark full" disabled={busy}>{busy ? 'Procesando…' : mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</button>
   <p className="microcopy" aria-live="polite" role={isError ? 'alert' : 'status'}>{msg}</p>
   <p className="microcopy">Al continuar aceptas nuestros <Link to="/terms">Términos y condiciones</Link>.</p>
  </form>
 </main>;
}
function Profile() {
    const [user, setUser] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    useEffect(() => {
        Promise.all([request<any>('/auth/me'), request<any[]>('/orders/my-orders')])
            .then(([me, history]) => { setUser(me.user); setOrders(history); })
            .catch((e: any) => setError(e.message || 'Inicia sesión para ver tu cuenta.'));
    }, []);
    const saveProfile = async (event: any) => {
        event.preventDefault();
        setBusy(true);
        setMessage('');
        setError('');
        const data = new FormData(event.currentTarget);
        try {
            const result: any = await request('/auth/me', { method: 'PUT', body: JSON.stringify({ name: data.get('name'), username: data.get('username'), email: data.get('email'), currentPassword: data.get('profileCurrentPassword') }) });
            setUser(result.user);
            setMessage('Tus datos se han actualizado.');
        }
        catch (e: any) {
            setError(e.message);
        }
        finally {
            setBusy(false);
        }
    };
    const changePassword = async (event: any) => {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const data = new FormData(form);
        setBusy(true);
        setMessage('');
        setError('');
        try {
            const result: any = await request('/auth/me/password', {
                method: 'PUT',
                body: JSON.stringify({
                    currentPassword: data.get('currentPassword'),
                    newPassword: data.get('newPassword')
                })
            });
            form.reset();
            setMessage(result?.message || 'Contraseña actualizada correctamente.');
        } catch (e: any) {
            setError(e?.message || 'No se pudo actualizar la contraseña.');
        } finally {
            setBusy(false);
        }
    };
    const deleteAccount = async () => {
        const password = window.prompt('Por seguridad, escribe tu contraseña para eliminar la cuenta.');
        if (!password)
            return;
        if (!window.confirm('Esta acción eliminará tu cuenta, favoritos, pedidos e historial asociado. ¿Deseas continuar?'))
            return;
        try {
            await request('/auth/me', { method: 'DELETE', body: JSON.stringify({ password }) });
            localStorage.removeItem('nb_token');
            localStorage.removeItem('nb_cart');
            window.location.href = '/';
        }
        catch (e: any) {
            setError(e.message);
        }
    };
    if (error && !user)
        return <main className="page-shell"><div className="empty-state"><h1>Mi cuenta</h1><p>{error}</p><Link className="button button-dark" to="/auth">Iniciar sesión</Link></div></main>;
    if (!user)
        return <main className="page-shell"><p>Cargando tu cuenta…</p></main>;
    return <main id="main-content" className="page-shell">
    <div className="page-intro"><p className="eyebrow">YOUR ACCOUNT / N&B</p><h1>Mi cuenta</h1><p>Gestiona tus datos, seguridad y pedidos.</p></div>
    {user.role === 'ADMIN' && <div className="profile-admin-link"><span>Cuenta de administración</span><Link className="button button-dark" to="/admin">Abrir dashboard <ArrowRight size={15}/></Link></div>}
    <div className="profile-grid">
      <form className="form-panel" onSubmit={saveProfile}>
        <h2>Datos personales</h2>
        <div className="field"><label htmlFor="profile-email">Correo electrónico</label><input id="profile-email" name="email" type="email" defaultValue={user.email} required/><small>Si cambias el correo, confirma con tu contraseña actual.</small></div>
        <div className="field"><label htmlFor="profile-name">Nombre completo</label><input id="profile-name" name="name" defaultValue={user.name} required minLength={2}/></div>
        <div className="field"><label htmlFor="profile-username">Nombre de usuario</label><input id="profile-username" name="username" defaultValue={user.username} required minLength={3}/></div><div className="field"><label htmlFor="profile-current-password">Contraseña actual (solo si cambias el correo)</label><input id="profile-current-password" name="profileCurrentPassword" type="password" autoComplete="current-password"/></div>
        <button className="button button-dark" disabled={busy}>Guardar cambios</button>
      </form>
      <form className="form-panel" onSubmit={changePassword}>
        <h2>Seguridad</h2>
        <div className="field"><label htmlFor="currentPassword">Contraseña actual</label><input id="currentPassword" name="currentPassword" type="password" required autoComplete="current-password"/></div>
        <div className="field"><label htmlFor="newPassword">Nueva contraseña</label><input id="newPassword" name="newPassword" type="password" minLength={8} required autoComplete="new-password"/></div>
        <button className="button button-dark" disabled={busy}>Actualizar contraseña</button>
        <button type="button" className="button button-danger" onClick={deleteAccount}>Eliminar mi cuenta</button><button type="button" className="button button-outline-dark" onClick={() => { localStorage.removeItem("nb_token"); window.location.href = "/auth"; }}>Cerrar sesión</button>
      </form>
    </div>
    {(message || error) && <p className="profile-message" role={error ? 'alert' : 'status'}>{error || message}</p>}
    <section className="profile-orders">
      <div className="section-heading"><div><p className="eyebrow">ORDER HISTORY</p><h2>Mis pedidos</h2></div></div>
      {orders.length === 0 ? <p className="microcopy">Todavía no tienes pedidos registrados.</p> : <div className="table-wrap"><table className="admin-table"><thead><tr><th>Pedido</th><th>Fecha</th><th>Estado</th><th>Total</th></tr></thead><tbody>{orders.map((order: any) => <tr key={order.id}><td>{order.id.slice(-8).toUpperCase()}</td><td>{new Date(order.createdAt).toLocaleDateString('es-CO')}</td><td>{order.status}</td><td>{money(order.totalCop)}</td></tr>)}</tbody></table></div>}
    </section>
  </main>;
}
function generateProductSlug(value: string) {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function Admin({ onProductsChanged }: any) {
    const [dashboard, setDashboard] = useState<any>(null);
    const [products, setProducts] = useState<any[]>([]);
    const [variants, setVariants] = useState<any[]>([]);
    const [batches, setBatches] = useState<any[]>([]);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState('');
    const load = async () => {
        const [stats, productRows, variantRows, batchRows] = await Promise.all([
            request<any>('/admin/dashboard'), request<any[]>('/admin/products'),
            request<any[]>('/admin/variants'), request<any[]>('/admin/batches')
        ]);
        setDashboard(stats);
        setProducts(productRows);
        setSelectedProductId(current => current || productRows[0]?.id || '');
        setVariants(variantRows);
        setBatches(batchRows);
        onProductsChanged?.(productRows);
    };
    useEffect(() => { load().then(() => setMessage('Datos del panel cargados correctamente.')).catch((e: any) => setError(e.message || 'No se pudieron consultar los datos del panel.')); }, []);
    const run = async (operation: () => Promise<any>, success: string) => {
        setBusy(true);
        setError('');
        setMessage('');
        try {
            await operation();
            await load();
            setMessage(success);
        }
        catch (e: any) {
            setError(e.message || 'No se pudo completar la operación.');
        }
        finally {
            setBusy(false);
        }
    };
    const createProduct = async (event: any) => {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const d = new FormData(form);
        const payload = {
            name: String(d.get('name')).trim(), slug: generateProductSlug(String(d.get('slug') || d.get('name'))), brand: String(d.get('brand')),
            category: String(d.get('category')), subcategory: String(d.get('subcategory')),
            description: String(d.get('description')), usageInstructions: String(d.get('usageInstructions')),
            invimaCode: String(d.get('invimaCode') || 'Pendiente de verificar'),
            inciIngredients: String(d.get('inciIngredients') || '').split(',').map(x => x.trim()).filter(Boolean),
            skinTypes: d.getAll('skinTypes').map(x => String(x)),
            finish: String(d.get('finish')), isVegan: d.get('isVegan') === 'on',
            isCrueltyFree: d.get('isCrueltyFree') === 'on', isWaterproof: d.get('isWaterproof') === 'on',
            featured: d.get('featured') === 'on'
        };
        try {
            const created: any = await request('/admin/products', { method: 'POST', body: JSON.stringify(payload) });
            setSelectedProductId(created.id);
            form.reset();
            const slugField = form.elements.namedItem('slug') as HTMLInputElement | null;
            if (slugField) delete slugField.dataset.edited;
            await load();
            setMessage('Producto creado. Ya puedes añadir su primera variante en el formulario siguiente.');
            setError('');
        } catch (e: any) {
            setError(e.message || 'No se pudo crear el producto.');
            setMessage('');
        }
    };
    const createVariant = (event: any) => {
        event.preventDefault();
        const d = new FormData(event.currentTarget);
        const payload = { productId: String(d.get('productId')), shadeSlug: String(d.get('shadeSlug')), shadeName: String(d.get('shadeName')), swatchHex: String(d.get('swatchHex')), undertone: String(d.get('undertone')), priceCop: Number(d.get('priceCop')), eanCode: String(d.get('eanCode') || '') || undefined, galleryUrls: String(d.get('galleryUrls')).split(/\r?\n/).map(x => x.trim()).filter(Boolean) };
        run(() => request('/admin/variants', { method: 'POST', body: JSON.stringify(payload) }), 'Variante creada. Añade el lote para activar inventario.');
        event.currentTarget.reset();
    };
    const createBatch = (event: any) => {
        event.preventDefault();
        const d = new FormData(event.currentTarget);
        const payload = { variantId: String(d.get('variantId')), batchNumber: String(d.get('batchNumber')), expirationDate: String(d.get('expirationDate')), quantity: Number(d.get('quantity')) };
        run(() => request('/admin/batches', { method: 'POST', body: JSON.stringify(payload) }), 'Lote de inventario creado.');
        event.currentTarget.reset();
    };
    const editProduct = async (product: any) => {
        const name = window.prompt('Nombre del producto', product.name);
        if (name === null)
            return;
        const brand = window.prompt('Marca', product.brand);
        if (brand === null)
            return;
        const subcategory = window.prompt('Subcategoría', product.subcategory);
        if (subcategory === null)
            return;
        const description = window.prompt('Descripción', product.description);
        if (description === null)
            return;
        const usageInstructions = window.prompt('Modo de uso', product.usageInstructions);
        if (usageInstructions === null)
            return;
        const invimaCode = window.prompt('Código sanitario / INVIMA verificado', product.invimaCode);
        if (invimaCode === null)
            return;
        const finish = window.prompt('Acabado (mate, satinado, glow, natural)', product.finish);
        if (finish === null)
            return;
        const inciIngredients = window.prompt('Ingredientes INCI separados por coma', product.inciIngredients.join(', '));
        if (inciIngredients === null)
            return;
        const skinTypes = window.prompt('Tipos de piel: GRASA, MIXTA, SECA (separados por coma)', product.skinTypes.join(', '));
        if (skinTypes === null)
            return;
        const payload = {
            name, brand, subcategory, description, usageInstructions, invimaCode, finish,
            inciIngredients: inciIngredients.split(',').map((x: string) => x.trim()).filter(Boolean),
            skinTypes: skinTypes.split(',').map((x: string) => x.trim().toUpperCase()).filter(Boolean),
            isVegan: window.confirm('¿Es vegano? Aceptar = Sí / Cancelar = No'),
            isCrueltyFree: window.confirm('¿Es cruelty-free? Aceptar = Sí / Cancelar = No'),
            isWaterproof: window.confirm('¿Es waterproof? Aceptar = Sí / Cancelar = No'),
            featured: window.confirm('¿Destacar en la página de inicio? Aceptar = Sí / Cancelar = No'),
        };
        await run(() => request(`/admin/products/${product.id}`, { method: 'PUT', body: JSON.stringify(payload) }), 'Producto actualizado.');
    };
    const deleteProduct = async (product: any) => {
        if (window.confirm(`¿Eliminar "${product.name}" y sus variantes?`))
            await run(() => request(`/admin/products/${product.id}`, { method: 'DELETE' }), 'Producto eliminado.');
    };
    const editVariant = async (variant: any) => {
        const shadeName = window.prompt('Nombre del tono', variant.shadeName);
        if (shadeName === null)
            return;
        const swatchHex = window.prompt('Color HEX (ej. #D0D0D0)', variant.swatchHex);
        if (swatchHex === null)
            return;
        const price = window.prompt('Precio en COP', String(variant.priceCop));
        if (price === null)
            return;
        const undertone = window.prompt('Subtono: CALIDO, FRIO o NEUTRO', variant.undertone);
        if (undertone === null)
            return;
        const gallery = window.prompt('URLs de galería separadas por coma', variant.galleryUrls.join(', '));
        if (gallery === null)
            return;
        const payload = { shadeName, swatchHex, priceCop: Number(price), undertone, galleryUrls: gallery.split(',').map((x: string) => x.trim()).filter(Boolean) };
        await run(() => request(`/admin/variants/${variant.id}`, { method: 'PUT', body: JSON.stringify(payload) }), 'Variante actualizada.');
    };
    const deleteVariant = async (variant: any) => {
        if (window.confirm(`¿Eliminar la variante ${variant.shadeName}?`))
            await run(() => request(`/admin/variants/${variant.id}`, { method: 'DELETE' }), 'Variante eliminada.');
    };
    const editBatch = async (batch: any) => {
        const batchNumber = window.prompt('Número de lote', batch.batchNumber);
        if (batchNumber === null)
            return;
        const expirationDate = window.prompt('Vencimiento (AAAA-MM-DD)', new Date(batch.expirationDate).toISOString().slice(0, 10));
        if (expirationDate === null)
            return;
        const quantity = window.prompt('Cantidad disponible', String(batch.quantity));
        if (quantity === null)
            return;
        await run(() => request(`/admin/batches/${batch.id}`, { method: 'PUT', body: JSON.stringify({ batchNumber, expirationDate, quantity: Number(quantity) }) }), 'Lote actualizado.');
    };
    const deleteBatch = async (batch: any) => {
        if (window.confirm(`¿Eliminar el lote ${batch.batchNumber}?`))
            await run(() => request(`/admin/batches/${batch.id}`, { method: 'DELETE' }), 'Lote eliminado.');
    };
    if (error && !dashboard)
        return <main className="page-shell"><div className="empty-state"><h1>Panel administrativo</h1><p>{error}</p><Link to="/auth" className="button button-dark">Iniciar sesión</Link></div></main>;
    if (!dashboard)
        return <main className="page-shell"><p>Cargando dashboard…</p></main>;
    return <main id="main-content" className="page-shell admin-page">
    {(error || message) && <div className={`admin-dialog ${error ? 'is-error' : 'is-success'}`} role={error ? 'alert' : 'status'} aria-live="polite">
      <span className="admin-dialog-icon">{error ? '!' : '✓'}</span><div><strong>{error ? 'No se pudo completar' : 'Operación realizada'}</strong><p>{error || message}</p></div>
      <button type="button" aria-label="Cerrar aviso" onClick={() => { setError(''); setMessage(''); }}>×</button>
    </div>}
    <div className="page-intro"><p className="eyebrow">N&B / CONTROL ROOM</p><h1>Dashboard</h1><p>Gestión de catálogo, variantes e inventario.</p></div>
    <div className="admin-welcome"><div><span className="eyebrow">ADMIN WORKSPACE</span><h2>Controla cada detalle.</h2><p>Tu catálogo comienza vacío. Crea productos y añade sus tonos y lotes.</p></div><span className="admin-mark">N&B</span></div>
    <div className="kpi-grid"><KPI label="Ventas netas" value={money(dashboard.salesCop || 0)}/><KPI label="Órdenes pagadas" value={dashboard.orders || 0}/><KPI label="Variantes / SKU" value={dashboard.activeSkus || 0}/><KPI label="Productos" value={products.length}/></div>
    <section className="admin-section"><div className="admin-section-heading"><div><p className="eyebrow">01 / CATALOGUE</p><h2>Crear producto</h2><p>Primero crea el producto padre; después registra variantes y lotes.</p></div></div>
      <form className="admin-form-grid form-panel" onSubmit={createProduct}>
        <label className="field">Nombre<input name="name" required minLength={2} onChange={(event) => {
          const form = event.currentTarget.form;
          const slugInput = form?.elements.namedItem('slug') as HTMLInputElement | null;
          if (slugInput && (!slugInput.dataset.edited || slugInput.value === '')) slugInput.value = generateProductSlug(event.currentTarget.value);
        }}/></label>
        <label className="field">Slug URL<input name="slug" required minLength={2} maxLength={100} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="sweetner-foundation" onChange={(event) => { event.currentTarget.dataset.edited = 'true'; event.currentTarget.value = generateProductSlug(event.currentTarget.value); }}/><small className="field-hint">Se genera desde el nombre. Solo minúsculas, números y guiones.</small></label>
        <label className="field">Marca<input name="brand" required/></label>
        <label className="field">Categoría<select name="category"><option value="MAKE_UP">Make Up</option><option value="HAIR">Hair</option><option value="ACCESSORIES">Accessories</option><option value="SKIN_CARE">Skin care</option></select></label>
        <label className="field">Subcategoría<select name="subcategory" required defaultValue="BASE">
          <option value="PREBASE">Prebase</option><option value="BASE">Base</option><option value="TINTA">Tinta</option><option value="CORRECTOR">Corrector</option><option value="POLVO">Polvo</option><option value="BRONCEADOR">Bronceador</option><option value="CONTORNO">Contorno</option><option value="RUBOR">Rubor</option><option value="ILUMINADOR">Iluminador</option><option value="SOMBRAS">Sombras</option><option value="PIGMENTOS">Pigmentos</option><option value="DELINEADOR">Delineador</option><option value="MASCARA">Máscara</option><option value="PESTANAS">Pestañas</option><option value="PEGAMENTO">Pegamento</option><option value="LAPIZ">Lápiz</option><option value="POMADA">Pomada</option><option value="GEL">Gel</option><option value="LABIAL">Labial</option><option value="BRILLO">Brillo</option><option value="BALSAMO">Bálsamo</option><option value="FIJADOR">Fijador</option><option value="BRUMA">Bruma</option>
        </select></label>
        <label className="field">Acabado<select name="finish"><option value="natural">Natural</option><option value="mate">Mate</option><option value="satinado">Satinado</option><option value="glow">Glow</option></select></label>
        <label className="field field-wide">Descripción<textarea name="description" required rows={3}/></label>
        <label className="field field-wide">Modo de uso<textarea name="usageInstructions" required rows={2}/></label>
        <label className="field">Ingredientes INCI (separados por coma)<input name="inciIngredients"/></label>
        <fieldset className="field field-wide"><legend>Tipos de piel</legend><div className="admin-checks"><label><input type="checkbox" name="skinTypes" value="GRASA"/> Grasa</label><label><input type="checkbox" name="skinTypes" value="MIXTA"/> Mixta</label><label><input type="checkbox" name="skinTypes" value="SECA"/> Seca</label></div></fieldset>
        <label className="field">Código INVIMA verificado<input name="invimaCode" placeholder="Pendiente de verificar"/></label>
        <div className="admin-checks"><label><input type="checkbox" name="isVegan"/> Vegano</label><label><input type="checkbox" name="isCrueltyFree"/> Cruelty-free</label><label><input type="checkbox" name="isWaterproof"/> Waterproof</label><label><input type="checkbox" name="featured"/> Destacado</label></div>
        <button className="button button-dark" disabled={busy}>Crear producto <Plus size={15}/></button>
      </form>
    </section>
    <section className="admin-section"><div className="admin-section-heading"><div><p className="eyebrow">02 / VARIANTS</p><h2>Añadir variante / SKU</h2></div></div>
      <form className="admin-form-grid form-panel" onSubmit={createVariant}>
        <label className="field">Producto padre<select name="productId" required value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}><option value="">Selecciona un producto</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className="field">Slug del tono<input name="shadeSlug" required placeholder="rose-nude"/></label>
        <label className="field">Nombre del tono<input name="shadeName" required/></label>
        <label className="field">HEX del swatch<input name="swatchHex" type="color" defaultValue="#D0D0D0"/></label>
        <label className="field">Subtono<select name="undertone"><option value="NEUTRO">Neutro</option><option value="CALIDO">Cálido</option><option value="FRIO">Frío</option></select></label>
        <label className="field">Precio COP<input name="priceCop" type="number" min="1" required/></label>
        <label className="field">EAN (opcional)<input name="eanCode"/></label>
        <label className="field field-wide">URLs de galería (una por línea)<textarea name="galleryUrls" required rows={3} placeholder="https://..."/></label>
        <button className="button button-dark" disabled={busy || products.length === 0}>Crear variante <Plus size={15}/></button>
      </form>
    </section>
    <section className="admin-section"><div className="admin-section-heading"><div><p className="eyebrow">03 / INVENTORY</p><h2>Registrar lote</h2></div></div>
      <form className="admin-form-grid form-panel" onSubmit={createBatch}>
        <label className="field">Variante / SKU<select name="variantId" required>{variants.map(v => <option key={v.id} value={v.id}>{v.product?.name} — {v.shadeName}</option>)}</select></label>
        <label className="field">Número de lote<input name="batchNumber" required/></label>
        <label className="field">Fecha de vencimiento<input name="expirationDate" type="date" required/></label>
        <label className="field">Cantidad inicial<input name="quantity" type="number" min="0" required/></label>
        <button className="button button-dark" disabled={busy || variants.length === 0}>Crear lote <Plus size={15}/></button>
      </form>
    </section>
    <section className="admin-section"><div className="admin-section-heading"><div><p className="eyebrow">04 / MANAGEMENT</p><h2>Catálogo e inventario</h2></div></div>
      <h3 className="admin-subtitle">Productos ({products.length})</h3>
      <div className="table-wrap"><table className="admin-table"><thead><tr><th>Producto</th><th>Marca</th><th>Variantes</th><th>Acciones</th></tr></thead><tbody>{products.map(p => <tr key={p.id}><td>{p.name}</td><td>{p.brand}</td><td>{p.variants?.length || 0}</td><td><button className="table-action" onClick={() => editProduct(p)}>Editar</button><button className="table-action danger-text" onClick={() => deleteProduct(p)}>Eliminar</button></td></tr>)}</tbody></table></div>
      <h3 className="admin-subtitle">Variantes ({variants.length})</h3>
      <div className="table-wrap"><table className="admin-table"><thead><tr><th>Producto / tono</th><th>Precio</th><th>Acciones</th></tr></thead><tbody>{variants.map(v => <tr key={v.id}><td>{v.product?.name} · {v.shadeName}</td><td>{money(v.priceCop)}</td><td><button className="table-action" onClick={() => editVariant(v)}>Editar</button><button className="table-action danger-text" onClick={() => deleteVariant(v)}>Eliminar</button></td></tr>)}</tbody></table></div>
      <h3 className="admin-subtitle">Lotes ({batches.length})</h3>
      <div className="table-wrap"><table className="admin-table"><thead><tr><th>Lote</th><th>Producto / tono</th><th>Vence</th><th>Stock</th><th>Acciones</th></tr></thead><tbody>{batches.map(b => <tr key={b.id}><td>{b.batchNumber}</td><td>{b.variant?.product?.name} · {b.variant?.shadeName}</td><td>{new Date(b.expirationDate).toLocaleDateString('es-CO')}</td><td>{b.quantity}</td><td><button className="table-action" onClick={() => editBatch(b)}>Editar</button><button className="table-action danger-text" onClick={() => deleteBatch(b)}>Eliminar</button></td></tr>)}</tbody></table></div>
    </section>
    <section className="admin-panels"><div className="form-panel"><h2>Más vendidos</h2>{(dashboard.topProducts || []).map((x: any) => <p key={x.name}>{x.name} <b>{x.quantity}</b></p>)}</div><div className="form-panel"><h2>Menos vendidos</h2>{(dashboard.bottomProducts || []).map((x: any) => <p key={x.name}>{x.name} <b>{x.quantity}</b></p>)}</div><div className="form-panel"><h2>Lotes próximos a vencer</h2>{(dashboard.expiringBatches || []).map((x: any) => <p key={x.id}>{x.batchNumber} · {x.expirationDate}</p>)}</div></section>
  </main>;
}
function KPI({ label, value }: any) { return <div className="kpi"><p>{label}</p><strong>{value}</strong></div>; }
function Support() {
    const [faq, setFaq] = useState(0);
    const [msg, setMsg] = useState('');
    const faqs = [['¿Cómo puedo hacer seguimiento a mi pedido?', 'Desde tu perfil puedes consultar el estado de tus pedidos y su información de seguimiento.'], ['¿Cuál es la política de cambios?', 'Contacta al equipo de soporte con tu número de pedido para revisar tu solicitud.'], ['¿Qué métodos de pago están disponibles?', 'PSE, Nequi, Daviplata, tarjeta y simulación académica.'], ['¿Cómo consulto un lote?', 'La información sanitaria y de lote se presenta en el detalle del producto cuando está disponible.']];
    const submit = async (e: any) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget);
        try {
            const r: any = await request('/support/tickets', { method: 'POST', body: JSON.stringify({ name: d.get('name'), email: d.get('email'), category: d.get('category'), subject: d.get('subject'), message: d.get('message') }) });
            setMsg(`Solicitud creada: ${r.ticketCode}`);
        }
        catch (err: any) {
            setMsg(err.message);
        }
    };
    return <main id="main-content" className="page-shell"><div className="page-intro"><p className="eyebrow">WE ARE HERE FOR YOU</p><h1>Customer support</h1><p>Estamos para acompañarte.</p></div><div className="support-layout"><section><h2>Preguntas frecuentes</h2>{faqs.map(([q, a], i) => <div className="faq-item" key={q}><button aria-expanded={faq === i} onClick={() => setFaq(faq === i ? -1 : i)}>{q}<Plus size={16}/></button>{faq === i && <p>{a}</p>}</div>)}</section><form className="form-panel" onSubmit={submit}><h2>Crear ticket PQRS</h2><div className="form-grid"><Field id="name" label="Nombre" required/><Field id="email" label="Email" type="email" required/><div className="field"><label htmlFor="category">Categoría</label><select id="category" name="category"><option>Petición</option><option>Queja</option><option>Reclamo</option><option>Felicitación</option></select></div><Field id="subject" label="Asunto" required/><div className="field span-2"><label htmlFor="message">Mensaje</label><textarea id="message" name="message" required aria-required="true" aria-describedby="message-error"/><span id="message-error" className="field-error">Describe tu solicitud.</span></div></div><button className="button button-dark">Enviar solicitud</button><p aria-live="polite" className="microcopy">{msg}</p></form></div></main>;
}
function Contact() { return <main id="main-content" className="page-shell"><div className="page-intro"><p className="eyebrow">SAY HELLO</p><h1>Contact</h1><p>Nos encantará saber de ti.</p></div><div className="contact-card"><h2>Hablemos de belleza.</h2><p>Para consultas sobre productos, pedidos, colaboraciones o prensa, escríbenos a nuestro equipo.</p><a className="under-link" href="mailto:hola@noirblancbeauty.co">hola@noirblancbeauty.co <ArrowRight size={15}/></a></div></main>; }
function About() { return <main id="main-content" className="page-shell"><div className="about-hero"><p className="eyebrow">ABOUT NOIR & BLANC</p><h1>Beauty, with<br /><em>intention.</em></h1><p>Una mirada esencial a la belleza. Diseñamos una experiencia donde cada elección tiene propósito y cada detalle importa.</p></div><div className="about-values"><article><span>01</span><h2>Our story</h2><p>Creemos en la belleza como una expresión personal, libre y consciente.</p></article><article><span>02</span><h2>Our commitment</h2><p>Información transparente para elegir con confianza: ingredientes, uso y trazabilidad.</p></article><article><span>03</span><h2>Our philosophy</h2><p>Menos exceso, más intención. Lo esencial, elevado.</p></article></div></main>; }
function Terms() { return <main id="main-content" className="page-shell"><div className="page-intro"><p className="eyebrow">LEGAL</p><h1>Términos & condiciones</h1></div><div className="legal-content"><h2>Compras en COP</h2><p>Los precios se muestran en pesos colombianos (COP). El pedido queda sujeto a validación de inventario y confirmación de pago.</p><h2>Información de producto</h2><p>Consulta los ingredientes, instrucciones de uso y registros sanitarios disponibles en cada ficha.</p><h2>Devoluciones y PQRS</h2><p>Para peticiones, quejas o reclamos, utiliza el centro de soporte y conserva el código de radicado.</p><h2>Privacidad</h2><p>Los datos de cuenta se utilizan para gestionar compras y atención al cliente. No introduzcas información de tarjetas en formularios de soporte.</p></div></main>; }
function Favorites({ favorites, toggleFavorite, add }: any) {
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        request<any[]>('/favorites').then((rows) => setItems(rows.map((row) => row.product))).catch(() => setItems([])).finally(() => setLoading(false));
    }, [favorites]);
    return <main id="main-content" className="page-shell">
    <div className="page-intro"><p className="eyebrow">SAVED FOR LATER</p><h1>Mis favoritos</h1><p>Una selección personal de tus esenciales.</p></div>
    {loading ? <p>Cargando favoritos…</p> : items.length === 0 ? <div className="empty-state"><Heart size={30}/><h2>Aún no tienes favoritos</h2><p>Guarda los productos que te interesan para encontrarlos fácilmente.</p><Link className="button button-dark" to="/catalog">Explorar colección</Link></div> :
            <div className="product-grid">{items.map((product: any) => <ProductCard key={product.id} product={product} onAdd={add} isFavorite={favorites.includes(product.id)} onToggleFavorite={() => toggleFavorite(product.id)}/>)}</div>}
  </main>;
}
function NotFound() { return <main id="main-content" className="page-shell empty-state"><h1>Esta página no está disponible</h1><Link className="button button-dark" to="/">Volver al inicio</Link></main>; }
export default App;