import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';
import { buildImageUrl } from '../../lib/imagekit';
import { cn } from '../../utils/cn';
import { Badge } from '../common/Badge';

export const ProductCard = ({ product, className }) => {
  const { toggle, isWishlisted } = useWishlist();
  const { addItem } = useCart();
  const toast = useToast();
  const [hovered, setHovered] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const getImageSrc = (img) => {
    if (!img) return null;
    if (typeof img === 'string') return img;
    return img.imagekit_url || img.url || null;
  };

  const primaryImage =
    getImageSrc(product.images?.find((img) => img?.is_primary)) ||
    getImageSrc(product.images?.[0]) ||
    product.primary_image ||
    null;

  const secondaryImage =
    getImageSrc(product.images?.find((img) => !img?.is_primary && img?.display_order > 0)) ||
    getImageSrc(product.images?.[1]) ||
    null;

  const effectivePrice = product.discount_price ?? product.base_price;
  const hasDiscount = product.discount_price && product.discount_price < product.base_price;
  const discountPct = hasDiscount
    ? Math.round(((product.base_price - product.discount_price) / product.base_price) * 100)
    : 0;

  const wishlisted = isWishlisted(product.id);

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggle(product.id);
    toast.info(wishlisted ? 'Removed from wishlist.' : 'Saved to wishlist.');
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();

    const activeVariant = product.variants?.find((v) => v.is_active) || product.variants?.[0] || null;
    addItem(product, activeVariant, 1);
    setJustAdded(true);
    toast.success(`${product.name} added to your cart.`);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <article
      className={cn(
        'group relative flex flex-col bg-white border border-soft-beige/80 rounded-xs overflow-hidden transition-shadow duration-300 hover:shadow-card',
        className
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Clean Image Container — no hover popup buttons */}
      <Link
        to={`/products/${product.slug}`}
        className="relative block overflow-hidden bg-soft-beige/30 aspect-[3/4]"
        aria-label={`View ${product.name}`}
      >
        {/* Primary Image */}
        {primaryImage ? (
          <motion.img
            src={buildImageUrl(primaryImage, { width: 600, height: 800, quality: 85 })}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            animate={{ opacity: hovered && secondaryImage ? 0 : 1 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 w-full h-full bg-soft-beige flex items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-muted-text/40" />
          </div>
        )}

        {/* Secondary Hover Image */}
        {secondaryImage && (
          <motion.img
            src={buildImageUrl(secondaryImage, { width: 600, height: 800, quality: 85 })}
            alt={`${product.name} alternate view`}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            loading="lazy"
          />
        )}

        {/* Minimal Badges — top left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {product.is_new_arrival && <Badge variant="new" size="xs">New</Badge>}
          {hasDiscount && <Badge variant="sale" size="xs">-{discountPct}%</Badge>}
        </div>

        {/* Subtle Static Wishlist Button — top right */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          className={cn(
            'absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-xs z-10',
            wishlisted
              ? 'bg-charcoal text-white'
              : 'bg-white/90 text-charcoal/70 hover:bg-white hover:text-charcoal'
          )}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
        >
          <Heart className={cn('w-3.5 h-3.5', wishlisted && 'fill-current text-rose-400')} />
        </button>
      </Link>

      {/* Product Info + Clean Static Action */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1">
          {product.category && (
            <p className="text-[10px] uppercase tracking-widest-brand text-muted-text font-medium">
              {product.category?.name || product.gender}
            </p>
          )}
          <h3 className="text-sm font-medium text-charcoal leading-snug line-clamp-1 group-hover:text-muted-olive transition-colors">
            <Link to={`/products/${product.slug}`}>{product.name}</Link>
          </h3>
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-sm font-semibold text-charcoal">
              {formatPrice(effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted-text line-through">
                {formatPrice(product.base_price)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          className={cn(
            'w-full py-2 px-3 rounded-xs text-[11px] font-semibold uppercase tracking-wider-brand flex items-center justify-center gap-1.5 border transition-colors',
            justAdded
              ? 'bg-muted-olive border-muted-olive text-white'
              : 'bg-warm-ivory/60 border-soft-beige text-charcoal hover:bg-charcoal hover:text-white hover:border-charcoal'
          )}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
};

export default ProductCard;
