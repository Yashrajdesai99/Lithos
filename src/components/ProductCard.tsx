import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Heart, Scale, ShoppingCart, Eye, Check } from 'lucide-react';
import { Product } from '../types';
import { getOptimizedImageUrl, FALLBACK_TECH_IMAGE } from '../utils/imageOptimizer';

interface ProductCardProps {
  key?: any;
  product: Product;
  variant?: 'grid' | 'list';
  onAddToCart: (product: Product) => void;
  onAddToWishlist: (product: Product) => void;
  onAddToCompare: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  isWishlisted: boolean;
  isCompared: boolean;
}

const ProductCard = React.memo(function ProductCard({
  product,
  variant = 'grid',
  onAddToCart,
  onAddToWishlist,
  onAddToCompare,
  onSelectProduct,
  isWishlisted,
  isCompared,
}: ProductCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const rafRef = useRef<number | null>(null);
  const tiltRef = useRef({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (addedTimerRef.current !== null) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const commitTilt = useCallback(() => {
    rafRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    const { rx, ry, mx, my, active } = tiltRef.current;
    el.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    el.style.setProperty('--my', `${my.toFixed(1)}%`);
    el.style.setProperty('--spot-op', active ? '1' : '0');
    el.style.transform = active
      ? variant === 'list'
        ? `translate3d(0, -2px, 0)`
        : `perspective(960px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -4px, 0)`
      : '';
  }, [variant]);

  const handlePointerMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      tiltRef.current = {
        rx: (0.5 - py) * 5.2,
        ry: (px - 0.5) * 5.2,
        mx: Math.max(0, Math.min(100, px * 100)),
        my: Math.max(0, Math.min(100, py * 100)),
        active: true,
      };
      if (rafRef.current === null) rafRef.current = requestAnimationFrame(commitTilt);
    },
    [commitTilt]
  );

  const handlePointerLeave = useCallback(() => {
    tiltRef.current = { ...tiltRef.current, rx: 0, ry: 0, active: false };
    if (rafRef.current === null) rafRef.current = requestAnimationFrame(commitTilt);
  }, [commitTilt]);

  const handleCartClick = useCallback(() => {
    onAddToCart(product);
    setJustAdded(true);
    if (addedTimerRef.current !== null) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = window.setTimeout(() => setJustAdded(false), 850);
  }, [onAddToCart, product]);

  const firstBenchmark =
    product.benchmarks && Object.values(product.benchmarks).length > 0
      ? Object.values(product.benchmarks)[0]
      : null;

  if (variant === 'list') {
    const specSnippet = Object.entries(product.specifications || {}).slice(0, 3);
    return (
      <article
        ref={cardRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        className="group cv-card lithos-card spotlight-surface relative flex flex-col sm:flex-row sm:items-center gap-4 p-3 sm:p-3.5 rounded-[20px] overflow-hidden will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
      >
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="relative aspect-[4/3] sm:w-40 w-full shrink-0 rounded-xl bg-[#08080c] border border-white/[0.06] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff073a]"
        >
          <img
            src={getOptimizedImageUrl(product.image, 360, 80)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              if (target.src !== FALLBACK_TECH_IMAGE) target.src = FALLBACK_TECH_IMAGE;
            }}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          />
          {product.discountPercentage > 0 && (
            <span className="absolute top-2 left-2 bg-[#ff073a] text-white text-[10px] font-semibold font-mono px-1.5 py-0.5 rounded-full tabular-nums">
              -{product.discountPercentage}%
            </span>
          )}
        </button>

        <div className="flex-1 min-w-0 flex flex-col gap-1.5 relative z-[3]">
          <div className="flex items-center gap-2 text-[11px] text-neutral-400">
            <span className="truncate">
              {product.brand} · {product.category}
            </span>
            {firstBenchmark !== null && (
              <span className="font-mono text-neutral-200 tabular-nums shrink-0">
                {firstBenchmark}% score
              </span>
            )}
          </div>

          <h3
            onClick={() => onSelectProduct(product)}
            className="text-white text-[15px] sm:text-base font-semibold leading-snug line-clamp-1 group-hover:text-[#ff073a] transition-colors duration-200 cursor-pointer"
          >
            {product.name}
          </h3>

          {specSnippet.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-[11px] font-mono text-neutral-400">
              {specSnippet.map(([k, v]) => (
                <span key={k} className="truncate max-w-[180px]">
                  <span className="text-neutral-500">{k}:</span>{' '}
                  <span className="text-neutral-300">{String(v)}</span>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-3 text-[11px] text-neutral-500 pt-0.5">
            <span className="text-amber-400 leading-none" aria-label={`Rated ${product.rating} out of 5`}>
              {'★'.repeat(Math.round(product.rating))}
              {'☆'.repeat(5 - Math.round(product.rating))}
            </span>
            <span className="font-mono tabular-nums">({product.reviewsCount})</span>
            {product.lastChange !== undefined && product.lastChangeDirection && (
              <span
                className={`font-mono tabular-nums ${
                  product.lastChangeDirection === 'down' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {product.lastChangeDirection === 'down' ? '▼' : '▲'}₹{product.lastChange.toLocaleString('en-IN')}
              </span>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 sm:border-l border-white/[0.06] sm:pl-4 relative z-[3]">
          <div className="text-left sm:text-right">
            <div className="text-white text-lg font-mono font-semibold tabular-nums leading-none">
              ₹{product.price.toLocaleString('en-IN')}
            </div>
            {product.originalPrice > product.price && (
              <div className="text-neutral-500 text-xs line-through font-mono tabular-nums mt-1">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAddToWishlist(product)}
              className={`p-2 rounded-lg border cursor-pointer transition-all duration-200 active:scale-90 ${
                isWishlisted
                  ? 'bg-[#ff073a] border-[#ff073a] text-white'
                  : 'bg-white/[0.04] border-white/[0.08] text-neutral-300 hover:text-white hover:bg-white/[0.1]'
              }`}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              title="Wishlist"
            >
              <Heart className="w-3.5 h-3.5" fill={isWishlisted ? 'white' : 'none'} />
            </button>
            <button
              type="button"
              onClick={() => onAddToCompare(product)}
              className={`p-2 rounded-lg border cursor-pointer transition-all duration-200 active:scale-90 ${
                isCompared
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white/[0.04] border-white/[0.08] text-neutral-300 hover:text-white hover:bg-white/[0.1]'
              }`}
              aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
              title="Compare"
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
            {product.stockAvailability ? (
              <button
                type="button"
                onClick={handleCartClick}
                className={`h-9 px-3.5 rounded-lg border text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all duration-200 active:scale-95 ${
                  justAdded
                    ? 'bg-emerald-600 border-emerald-500'
                    : 'bg-white/[0.08] hover:bg-[#ff073a] border-white/[0.1] hover:border-[#ff073a]'
                }`}
              >
                {justAdded ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                <span>{justAdded ? 'Added' : 'Add'}</span>
              </button>
            ) : (
              <span className="h-9 px-3 inline-flex items-center bg-white/[0.025] text-neutral-500 rounded-lg text-xs font-medium border border-white/[0.05]">
                Sold Out
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="group cv-card lithos-card spotlight-surface h-full relative flex flex-col overflow-hidden rounded-[20px] will-change-transform"
    >
      {/* Crisp top-edge silver specular glint sweep on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] overflow-hidden z-20"
      >
        <span className="block h-full w-1/2 -translate-x-full group-hover:translate-x-[220%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      </span>

      {/* Subtle single discount label when discounted */}
      {product.discountPercentage > 0 && (
        <span className="absolute top-3 left-3 z-10 bg-[#ff073a] text-white text-[10px] font-semibold font-mono px-2 py-0.5 rounded-full tabular-nums">
          -{product.discountPercentage}%
        </span>
      )}

      {/* Quick wishlist / compare actions with staggered slide-in */}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
        <button
          type="button"
          onClick={() => onAddToWishlist(product)}
          className={`p-2 rounded-full border cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90 opacity-100 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 ${
            isWishlisted
              ? 'bg-[#ff073a] border-[#ff073a] text-white sm:opacity-100 sm:translate-x-0'
              : 'bg-black/75 border-white/15 text-neutral-300 hover:text-white hover:bg-black'
          }`}
          title="Wishlist"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className="w-3.5 h-3.5 transition-transform duration-200 active:scale-125" fill={isWishlisted ? 'white' : 'none'} />
        </button>
        <button
          type="button"
          onClick={() => onAddToCompare(product)}
          className={`p-2 rounded-full border cursor-pointer transition-all duration-200 delay-[45ms] ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-90 opacity-100 sm:opacity-0 sm:translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0 ${
            isCompared
              ? 'bg-emerald-600 border-emerald-600 text-white sm:opacity-100 sm:translate-x-0'
              : 'bg-black/75 border-white/15 text-neutral-300 hover:text-white hover:bg-black'
          }`}
          title="Compare"
          aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
        >
          <Scale className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Uniform 4:3 Image Stage */}
      <button
        type="button"
        onClick={() => onSelectProduct(product)}
        className="relative aspect-[4/3] w-full bg-[#08080c] overflow-hidden border-b border-white/[0.06] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff073a]"
      >
        <img
          src={getOptimizedImageUrl(product.image, 480, 80)}
          alt={product.name}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (target.src !== FALLBACK_TECH_IMAGE) {
              target.src = FALLBACK_TECH_IMAGE;
            }
          }}
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] will-change-transform"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3">
          <span className="text-white text-[11px] font-medium inline-flex items-center gap-1.5 translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
            <Eye className="w-3.5 h-3.5 text-[#ff073a]" /> Quick Specs
          </span>
        </div>
      </button>

      {/* Clean unboxed card body */}
      <div className="p-4 flex flex-col flex-1 gap-2 relative z-[3]">
        <div className="flex justify-between items-center gap-2 text-[11px] text-neutral-400">
          <span className="truncate">
            {product.brand} · {product.category}
          </span>
          {firstBenchmark !== null && (
            <span className="font-mono text-neutral-300 shrink-0 tabular-nums">
              {firstBenchmark}%
            </span>
          )}
        </div>

        <h3
          onClick={() => onSelectProduct(product)}
          className="text-white text-[15px] font-semibold leading-snug line-clamp-2 min-h-[2.6rem] group-hover:text-[#ff073a] transition-colors duration-200 cursor-pointer"
        >
          {product.name}
        </h3>

        <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
          <span className="text-amber-400 leading-none" aria-label={`Rated ${product.rating} out of 5`}>
            {'★'.repeat(Math.round(product.rating))}
            {'☆'.repeat(5 - Math.round(product.rating))}
          </span>
          <span className="font-mono tabular-nums">({product.reviewsCount})</span>
        </div>

        {firstBenchmark !== null && (
          <div className="h-[2px] w-full bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full bg-white/45 group-hover:bg-white rounded-full transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-left"
              style={{ transform: `scaleX(${Math.max(0.08, Math.min(1, firstBenchmark / 100))})` }}
            />
          </div>
        )}

        <div className="flex items-baseline justify-between gap-2 mt-auto pt-3 border-t border-white/[0.06]">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="text-white text-base font-semibold font-mono tabular-nums">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-neutral-500 text-xs line-through font-mono tabular-nums truncate">
                ₹{product.originalPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {product.lastChange !== undefined && product.lastChangeDirection && (
            <span
              className={`text-[11px] font-mono tabular-nums shrink-0 ${
                product.lastChangeDirection === 'down' ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {product.lastChangeDirection === 'down' ? '▼' : '▲'}₹{product.lastChange.toLocaleString('en-IN')}
            </span>
          )}
        </div>

        <div className="pt-1.5">
          {product.stockAvailability ? (
            <button
              type="button"
              onClick={handleCartClick}
              className={`w-full h-10 rounded-xl border text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.95] ${
                justAdded
                  ? 'bg-emerald-600 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.35)]'
                  : 'bg-white/[0.06] hover:bg-[#ff073a] border-white/[0.08] hover:border-[#ff073a]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-rotate-6" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          ) : (
            <span className="w-full h-10 flex items-center justify-center bg-white/[0.025] text-neutral-500 rounded-xl text-xs font-medium border border-white/[0.05]">
              Out of Stock
            </span>
          )}
        </div>
      </div>
    </article>
  );
});

export default ProductCard;
