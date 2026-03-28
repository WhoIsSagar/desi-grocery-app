import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, selectCartItems, updateQuantity } from '../store/cartSlice';
import { theme } from '../constants/theme';

export default function ProductCard({ product, onPress, style }) {
  const dispatch = useDispatch();
  const cartItems = useSelector(selectCartItems);
  const cartItem = cartItems.find(i => i.product.id === product.id);
  const qty = cartItem?.quantity || 0;

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAdd = () => dispatch(addToCart(product));
  const handleIncrease = () => dispatch(updateQuantity({ productId: product.id, quantity: qty + 1 }));
  const handleDecrease = () => dispatch(updateQuantity({ productId: product.id, quantity: qty - 1 }));

  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.9}>
      {/* Image */}
      <View style={styles.imageWrap}>
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>
        )}
        {!product.inStock && (
          <View style={styles.outOfStock}>
            <Text style={styles.outOfStockText}>Out of Stock</Text>
          </View>
        )}
        {product.tags.includes('bestseller') && (
          <View style={styles.tag}>
            <Text style={styles.tagText}>⭐ Best</Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.brand}>{product.brand}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
        <Text style={styles.unit}>{product.unit}</Text>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Text style={styles.star}>★</Text>
          <Text style={styles.rating}>{product.rating}</Text>
          <Text style={styles.reviews}>({product.reviews})</Text>
        </View>

        {/* Price + Add button */}
        <View style={styles.priceRow}>
          <View>
            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</Text>
            )}
          </View>

          {product.inStock ? (
            qty === 0 ? (
              <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
                <Text style={styles.addBtnText}>+ Add</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.qtyControl}>
                <TouchableOpacity style={styles.qtyBtn} onPress={handleDecrease}>
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyText}>{qty}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={handleIncrease}>
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            )
          ) : (
            <View style={styles.unavailableBtn}>
              <Text style={styles.unavailableText}>Notify</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  imageWrap: { position: 'relative', height: 130, backgroundColor: theme.colors.lightGrey },
  image: { width: '100%', height: '100%' },
  discountBadge: {
    position: 'absolute', top: 8, left: 8,
    backgroundColor: theme.colors.error, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2,
  },
  discountText: { color: theme.colors.white, fontSize: 10, fontWeight: '700' },
  outOfStock: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center', justifyContent: 'center',
  },
  outOfStockText: { color: theme.colors.white, fontWeight: '700', fontSize: 13 },
  tag: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: theme.colors.accent, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2,
  },
  tagText: { fontSize: 10, fontWeight: '700', color: theme.colors.black },
  info: { padding: 10 },
  brand: { fontSize: 10, color: theme.colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5 },
  name: { fontSize: 13, fontWeight: '600', color: theme.colors.text, marginTop: 2, lineHeight: 18 },
  unit: { fontSize: 11, color: theme.colors.textLight, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  star: { color: theme.colors.accent, fontSize: 12 },
  rating: { fontSize: 12, fontWeight: '600', color: theme.colors.text, marginLeft: 2 },
  reviews: { fontSize: 10, color: theme.colors.textLight, marginLeft: 2 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 8 },
  price: { fontSize: 15, fontWeight: '800', color: theme.colors.text },
  originalPrice: { fontSize: 11, color: theme.colors.textLight, textDecorationLine: 'line-through' },
  addBtn: {
    backgroundColor: theme.colors.primary, borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 6,
  },
  addBtnText: { color: theme.colors.white, fontWeight: '700', fontSize: 13 },
  qtyControl: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.primary, borderRadius: 8, overflow: 'hidden',
  },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 6 },
  qtyBtnText: { color: theme.colors.white, fontWeight: '700', fontSize: 16 },
  qtyText: { color: theme.colors.white, fontWeight: '700', fontSize: 14, minWidth: 20, textAlign: 'center' },
  unavailableBtn: {
    borderWidth: 1, borderColor: theme.colors.border, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 6,
  },
  unavailableText: { color: theme.colors.textSecondary, fontSize: 12 },
});
