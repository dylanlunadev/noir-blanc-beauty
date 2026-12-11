import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, Heart, Menu, Instagram, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
export function BrandLogo({ dark = false }: {
    dark?: boolean;
}) { return <Link to="/" aria-label="NOIR & BLANC BEAUTY, inicio" className="brand"><img src={dark ? '/brand/logo-negativo-hd.png' : '/brand/logo-hd.png'} alt="NOIR & BLANC BEAUTY"/></Link>; }
export function Header({ cartCount = 0 }: {
    cartCount?: number;
}) {
    const [open, setOpen] = useState(false);
    return <><a className="skip-link" href="#main-content">Saltar al contenido principal</a><header className="site-header"><div className="header-inner"><button className="icon-button mobile-menu" aria-label="Abrir menú" aria-expanded={open} onClick={() => setOpen(!open)}><Menu /></button><BrandLogo /><nav className={`primary-nav ${open ? 'is-open' : ''}`} aria-label="Navegación principal"><NavLink to="/catalog">Shop</NavLink><NavLink to="/about">About</NavLink><NavLink to="/bundles">Bundles</NavLink><NavLink to="/support">Support</NavLink><NavLink to="/contact">Contact</NavLink></nav><div className="header-actions"><Link aria-label="Favoritos" to="/favorites"><Heart size={19}/></Link><Link aria-label={`Carrito, ${cartCount} artículos`} to="/cart"><ShoppingBag size={19}/><span className="cart-count">{cartCount}</span></Link><Link className="account-link" to={localStorage.getItem('nb_token') ? '/profile' : '/auth'}>Account</Link></div></div></header></>;
}
export function Footer() { return <footer className="footer"><div className="footer-main"><div><BrandLogo dark/><p className="footer-note">Conscious beauty. Defined.</p></div><div><h3>Explore</h3><Link to="/catalog">Shop all</Link><Link to="/bundles">Bundles</Link><Link to="/about">Our story</Link></div><div><h3>Client care</h3><Link to="/support">Support & PQRS</Link><Link to="/contact">Contact</Link><Link to="/terms">Terms & Conditions</Link></div><div><h3>Stay connected</h3><p>Una mirada consciente a la belleza.</p><a href="https://instagram.com" aria-label="Instagram"><Instagram size={19}/></a></div></div><div className="footer-bottom"><span>© 2026 NOIR & BLANC BEAUTY</span><span>Colombia · COP</span></div></footer>; }
export function ProductCard({ product, onAdd, isFavorite = false, onToggleFavorite }: {
    product: any;
    onAdd: (v: any, p: any) => void;
    isFavorite?: boolean;
    onToggleFavorite?: () => void;
}) {
    const variant = product.variants?.[0];
    if (!variant)
        return null;
    return <article className="product-card">
    <Link to={`/catalog/${product.slug}?shade=${variant.shadeSlug}`} className="product-image">
      <img src={variant.galleryUrls?.[0] || '/brand/isotipo.png'} alt={`${product.name}, tono ${variant.shadeName}`} loading="lazy" decoding="async"/>
      <span className="image-tag">{product.subcategory}</span>
    </Link>
    <button type="button" className={`favorite-button ${isFavorite ? 'is-favorite' : ''}`} onClick={onToggleFavorite} aria-label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'} aria-pressed={isFavorite}>
      <Heart size={19} fill={isFavorite ? 'currentColor' : 'none'}/>
    </button>
    <div className="product-info"><div><p className="eyebrow">{product.brand}</p><Link to={`/catalog/${product.slug}?shade=${variant.shadeSlug}`} className="product-name">{product.name}</Link></div><p className="price">{money(variant.priceCop)}</p></div>
    <div className="card-bottom"><div className="mini-swatches" aria-label="Tonos disponibles">{product.variants.map((item: any) => <span key={item.id} title={item.shadeName} style={{ background: item.swatchHex }}/>)}</div><button className="text-action" onClick={() => onAdd(variant, product)}>Añadir <ArrowUpRight size={14}/></button></div>
  </article>;
}
export const money = (n: number) => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(n);

