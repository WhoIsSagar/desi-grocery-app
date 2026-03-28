import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Image, TouchableOpacity,
  ScrollView, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, updateQuantity, selectCartItems } from '../store/cartSlice';
import { theme } from '../constants/theme';

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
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
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image source={{ uri: product.image }} style={styles.image} resizeMode="contain" />
          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discount}% OFF</Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          {/* Brand & Name */}
          <Text style={styles.brand}>{product.brand}</Text>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.unit}>{product.unit}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={styles.star}>★</Text>
            <Text style={styles.ratingText}>{product.rating}</Text>
            <Text style={styles.reviewsText}>{product.reviews} reviews</Text>
          </View>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>${product.originalPrice.toFixed(2)}</Text>
            )}
            {discount > 0 && (
              <View style={styles.savingsBadge}>
                <Text style={styles.savingsText}>You save ${(product.originalPrice - product.price).toFixed(2)}</Text>
              </View>
            )}
          </View>

          {/* Tags */}
          {product.tags.length > 0 && (
            <View style={styles.tagsRow}>
              {product.tags.map(tag => (
                <View key={tag} style={styles.tagChip}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this product</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {/* Delivery info */}
          <View style={styles.deliveryBox}>
            <Text style={styles.deliveryIcon}>🚚</Text>
            <View style={styles.deliveryInfo}>
              <Text style={styles.deliveryTitle}>Fast Delivery</Text>
              <Text style={styles.deliveryText}>Brampton, Mississauga & nearby areas</Text>
              <Text style={styles.deliveryText}>Delivered in 30–60 minutes</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom action bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.cartBtn} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.cartBtnText}>View Cart</Text>
        </TouchableOpacity>

        {product.inStock ? (
          qty === 0 ? (
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
              <Text style={styles.addBtnText}>+ Add to Cart</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyControl}>
              <TouchableOpacity style={styles.qtyBtn} onPress={handleDecrease}>
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyText}>{qty} in cart</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={handleIncrease}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          )
        ) : (
          <View style={[styles.addBtn, { backgroundColor: theme.colors.grey }]}>
            <Text style={styles.addBtnText}>Out of Stock</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  imageContainer: { backgroundColor: theme.colors.white, height: 260, position: 'relative' },
  image: { width: '100%', height: '100%' },
  discountBadge: {
    position: 'absolute', top: 16, right: 16,
    backgroundColor: theme.colors.error, borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  discountText: { color: theme.colors.white, fontWeight: '700', fontSize: 13 },
  content: { padding: 16 },
  brand: { fontSize: 12, color: theme.colors.primary, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  name: { fontSize: 22, fontWeight: '800', color: theme.colors.text, marginTop: 4 },
  unit: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  star: { color: theme.colors.accent, fontSize: 18 },
  ratingText: { fontSize: 16, fontWeight: '700', marginLeft: 4, color: theme.colors.text },
  reviewsText: { fontSize: 13, color: theme.colors.textSecondary, marginLeft: 8 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  price: { fontSize: 28, fontWeight: '900', color: theme.colors.text },
  originalPrice: { fontSize: 16, color: theme.colors.textLight, textDecorationLine: 'line-through' },
  savingsBadge: { backgroundColor: '#E8F5E9', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  savingsText: { color: theme.colors.secondary, fontSize: 12, fontWeight: '700' },
  tagsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  tagChip: { backgroundColor: theme.colors.primaryLight, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { color: theme.colors.primaryDark, fontSize: 12, fontWeight: '600' },
  section: { marginTop: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: theme.colors.text },
  description: { fontSize: 14, color: theme.colors.textSecondary, lineHeight: 22, marginTop: 6 },
  deliveryBox: {
    flexDirection: 'row', backgroundColor: theme.colors.white,
    borderRadius: 12, padding: 14, marginTop: 16, gap: 12,
    ...theme.shadows.sm,
  },
  deliveryIcon: { fontSize: 28 },
  deliveryInfo: { flex: 1 },
  deliveryTitle: { fontWeight: '700', fontSize: 14, color: theme.colors.text },
  deliveryText: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  actionBar: {
    flexDirection: 'row', padding: 16, gap: 12,
    backgroundColor: theme.colors.white,
    borderTopWidth: 1, borderTopColor: theme.colors.border,
  },
  cartBtn: {
    flex: 1, borderWidth: 2, borderColor: theme.colors.primary,
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  cartBtnText: { color: theme.colors.primary, fontWeight: '700', fontSize: 15 },
  addBtn: {
    flex: 2, backgroundColor: theme.colors.primary,
    borderRadius: 12, paddingVertical: 14, alignItems: 'center',
  },
  addBtnText: { color: theme.colors.white, fontWeight: '700', fontSize: 15 },
  qtyControl: {
    flex: 2, flexDirection: 'row', backgroundColor: theme.colors.primary,
    borderRadius: 12, alignItems: 'center', justifyContent: 'space-between', overflow: 'hidden',
  },
  qtyBtn: { paddingHorizontal: 18, paddingVertical: 14 },
  qtyBtnText: { color: theme.colors.white, fontSize: 22, fontWeight: '700' },
  qtyText: { color: theme.colors.white, fontWeight: '700', fontSize: 14 },
});
