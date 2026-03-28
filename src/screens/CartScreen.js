import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import {
  selectCartItems, selectCartSubtotal, selectCartDiscount,
  selectCouponCode, updateQuantity, removeFromCart,
  applyCoupon, removeCoupon
} from '../store/cartSlice';
import { theme } from '../constants/theme';
import { STORE_INFO } from '../constants/theme';

const VALID_COUPONS = {
  'DESI10': 10,
  'BRAMPTON20': 20,
  'NEWUSER15': 15,
};

export default function CartScreen({ navigation }) {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const discount = useSelector(selectCartDiscount);
  const couponCode = useSelector(selectCouponCode);
  const [couponInput, setCouponInput] = useState('');

  const deliveryFee = subtotal >= STORE_INFO.freeDeliveryAbove ? 0 : STORE_INFO.deliveryFee;
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount + deliveryFee;

  const applyCouponHandler = () => {
    const code = couponInput.toUpperCase().trim();
    const discountPct = VALID_COUPONS[code];
    if (discountPct) {
      dispatch(applyCoupon({ code, discount: discountPct }));
      setCouponInput('');
      Alert.alert('🎉 Coupon Applied!', `${discountPct}% discount applied`);
    } else {
      Alert.alert('Invalid Coupon', 'Please enter a valid coupon code');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.cartItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.product.name}</Text>
        <Text style={styles.itemUnit}>{item.product.unit}</Text>
        <Text style={styles.itemPrice}>${item.product.price.toFixed(2)} each</Text>
      </View>
      <View style={styles.itemRight}>
        <View style={styles.qtyControl}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity - 1 }))}
          >
            <Text style={styles.qtyBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => dispatch(updateQuantity({ productId: item.product.id, quantity: item.quantity + 1 }))}
          >
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.itemTotal}>${(item.product.price * item.quantity).toFixed(2)}</Text>
        <TouchableOpacity onPress={() => dispatch(removeFromCart(item.product.id))}>
          <Text style={styles.removeText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>🛒</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>Add some desi goodies!</Text>
        <TouchableOpacity style={styles.shopBtn} onPress={() => navigation.navigate('Main')}>
          <Text style={styles.shopBtnText}>Start Shopping</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={item => item.product.id}
        contentContainerStyle={styles.list}
        ListFooterComponent={() => (
          <>
            {/* Coupon section */}
            <View style={styles.couponBox}>
              <Text style={styles.couponTitle}>🎟️ Have a coupon?</Text>
              {couponCode ? (
                <View style={styles.appliedCoupon}>
                  <Text style={styles.appliedCouponText}>✓ {couponCode} applied — {discount}% off</Text>
                  <TouchableOpacity onPress={() => dispatch(removeCoupon())}>
                    <Text style={styles.removeCoupon}>Remove</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.couponInputRow}>
                  <TextInput
                    style={styles.couponInput}
                    value={couponInput}
                    onChangeText={setCouponInput}
                    placeholder="Enter code (e.g. DESI10)"
                    placeholderTextColor={theme.colors.textLight}
                    autoCapitalize="characters"
                  />
                  <TouchableOpacity style={styles.applyBtn} onPress={applyCouponHandler}>
                    <Text style={styles.applyBtnText}>Apply</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Price breakdown */}
            <View style={styles.summaryBox}>
              <Text style={styles.summaryTitle}>Order Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
              </View>
              {discountAmount > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: theme.colors.secondary }]}>Discount ({discount}%)</Text>
                  <Text style={[styles.summaryValue, { color: theme.colors.secondary }]}>−${discountAmount.toFixed(2)}</Text>
                </View>
              )}
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Delivery fee</Text>
                <Text style={styles.summaryValue}>
                  {deliveryFee === 0 ? (
                    <Text style={{ color: theme.colors.secondary }}>FREE 🎉</Text>
                  ) : `$${deliveryFee.toFixed(2)}`}
                </Text>
              </View>
              {subtotal < STORE_INFO.freeDeliveryAbove && (
                <Text style={styles.freeDeliveryHint}>
                  Add ${(STORE_INFO.freeDeliveryAbove - subtotal).toFixed(2)} more for free delivery!
                </Text>
              )}
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
              </View>
            </View>
            <View style={{ height: 100 }} />
          </>
        )}
      />

      <View style={styles.checkoutBar}>
        <View>
          <Text style={styles.checkoutTotal}>${total.toFixed(2)}</Text>
          <Text style={styles.checkoutItemCount}>{items.length} item(s)</Text>
        </View>
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => navigation.navigate('Checkout')}
        >
          <Text style={styles.checkoutBtnText}>Proceed to Checkout →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  list: { padding: 12 },
  cartItem: {
    flexDirection: 'row', backgroundColor: theme.colors.white,
    borderRadius: 12, padding: 14, marginBottom: 10,
    ...theme.shadows.sm,
  },
  itemInfo: { flex: 1 },
  itemName: { fontWeight: '700', fontSize: 14, color: theme.colors.text },
  itemUnit: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 2 },
  itemPrice: { fontSize: 12, color: theme.colors.textLight, marginTop: 4 },
  itemRight: { alignItems: 'flex-end', gap: 8 },
  qtyControl: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.primary, borderRadius: 8, overflow: 'hidden',
  },
  qtyBtn: { paddingHorizontal: 10, paddingVertical: 4 },
  qtyBtnText: { color: theme.colors.white, fontSize: 18, fontWeight: '700' },
  qtyText: { color: theme.colors.white, fontWeight: '700', fontSize: 14, minWidth: 24, textAlign: 'center' },
  itemTotal: { fontWeight: '800', fontSize: 15, color: theme.colors.text },
  removeText: { fontSize: 12, color: theme.colors.error },
  couponBox: { backgroundColor: theme.colors.white, borderRadius: 12, padding: 14, marginBottom: 10, ...theme.shadows.sm },
  couponTitle: { fontWeight: '700', fontSize: 14, marginBottom: 10, color: theme.colors.text },
  couponInputRow: { flexDirection: 'row', gap: 8 },
  couponInput: {
    flex: 1, borderWidth: 1.5, borderColor: theme.colors.border,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
    fontSize: 14, color: theme.colors.text,
  },
  applyBtn: { backgroundColor: theme.colors.primary, borderRadius: 8, paddingHorizontal: 16, justifyContent: 'center' },
  applyBtnText: { color: theme.colors.white, fontWeight: '700' },
  appliedCoupon: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appliedCouponText: { color: theme.colors.secondary, fontWeight: '600' },
  removeCoupon: { color: theme.colors.error, fontSize: 13 },
  summaryBox: { backgroundColor: theme.colors.white, borderRadius: 12, padding: 16, ...theme.shadows.sm },
  summaryTitle: { fontWeight: '700', fontSize: 15, marginBottom: 12, color: theme.colors.text },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: theme.colors.textSecondary },
  summaryValue: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  freeDeliveryHint: { fontSize: 12, color: theme.colors.primary, marginBottom: 8, fontStyle: 'italic' },
  totalRow: { borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: 12, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: theme.colors.text },
  totalValue: { fontSize: 18, fontWeight: '900', color: theme.colors.text },
  checkoutBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: theme.colors.white, padding: 16,
    borderTopWidth: 1, borderTopColor: theme.colors.border,
    ...theme.shadows.lg,
  },
  checkoutTotal: { fontWeight: '900', fontSize: 20, color: theme.colors.text },
  checkoutItemCount: { fontSize: 12, color: theme.colors.textSecondary },
  checkoutBtn: { backgroundColor: theme.colors.primary, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 14 },
  checkoutBtnText: { color: theme.colors.white, fontWeight: '800', fontSize: 15 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.colors.background },
  emptyEmoji: { fontSize: 80 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.text, marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: theme.colors.textSecondary, marginTop: 4 },
  shopBtn: { backgroundColor: theme.colors.primary, borderRadius: 12, paddingHorizontal: 28, paddingVertical: 14, marginTop: 24 },
  shopBtnText: { color: theme.colors.white, fontWeight: '700', fontSize: 15 },
});
