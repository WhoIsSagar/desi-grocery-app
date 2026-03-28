import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { selectCartItems, selectCartSubtotal, selectCartDiscount, selectCouponCode, clearCart } from '../store/cartSlice';
import { selectUser } from '../store/authSlice';
import { placeOrder } from '../store/ordersSlice';
import { theme, STORE_INFO, DELIVERY_AREAS } from '../constants/theme';

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', icon: '💳' },
  { id: 'cash', label: 'Cash on Delivery', icon: '💵' },
  { id: 'etransfer', label: 'e-Transfer', icon: '📱' },
];

export default function CheckoutScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const discount = useSelector(selectCartDiscount);
  const couponCode = useSelector(selectCouponCode);
  const placing = useSelector(state => state.orders.placing);

  const [address, setAddress] = useState({
    street: '',
    city: 'Brampton',
    province: 'ON',
    postalCode: '',
    instructions: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cash');

  const deliveryFee = subtotal >= STORE_INFO.freeDeliveryAbove ? 0 : STORE_INFO.deliveryFee;
  const discountAmount = (subtotal * discount) / 100;
  const total = subtotal - discountAmount + deliveryFee;

  const validateAndPlaceOrder = async () => {
    if (!address.street.trim()) {
      Alert.alert('Missing Address', 'Please enter your street address');
      return;
    }
    if (!address.postalCode.trim()) {
      Alert.alert('Missing Postal Code', 'Please enter your postal code');
      return;
    }
    if (total < STORE_INFO.minOrderAmount) {
      Alert.alert('Minimum Order', `Minimum order amount is $${STORE_INFO.minOrderAmount}`);
      return;
    }

    try {
      const result = await dispatch(placeOrder({
        userId: user.uid,
        items: items.map(i => ({
          productId: i.product.id,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
        })),
        address,
        total,
        couponCode,
        paymentMethod,
      })).unwrap();

      dispatch(clearCart());
      navigation.replace('OrderTracking', { orderId: result.id, order: result });
    } catch (error) {
      Alert.alert('Order Failed', error || 'Something went wrong. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Delivery Address</Text>
          <TextInput
            style={styles.input}
            placeholder="Street address & unit number"
            placeholderTextColor={theme.colors.textLight}
            value={address.street}
            onChangeText={v => setAddress(prev => ({ ...prev, street: v }))}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.half]}
              placeholder="City"
              placeholderTextColor={theme.colors.textLight}
              value={address.city}
              onChangeText={v => setAddress(prev => ({ ...prev, city: v }))}
            />
            <TextInput
              style={[styles.input, styles.half]}
              placeholder="Postal code"
              placeholderTextColor={theme.colors.textLight}
              value={address.postalCode}
              onChangeText={v => setAddress(prev => ({ ...prev, postalCode: v.toUpperCase() }))}
              autoCapitalize="characters"
            />
          </View>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Delivery instructions (optional — buzzer, gate code, etc.)"
            placeholderTextColor={theme.colors.textLight}
            value={address.instructions}
            onChangeText={v => setAddress(prev => ({ ...prev, instructions: v }))}
            multiline
            numberOfLines={2}
          />
          <View style={styles.areasRow}>
            <Text style={styles.areasLabel}>We deliver to: </Text>
            <Text style={styles.areas}>{DELIVERY_AREAS.join(' · ')}</Text>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💳 Payment Method</Text>
          {PAYMENT_METHODS.map(pm => (
            <TouchableOpacity
              key={pm.id}
              style={[styles.paymentOption, paymentMethod === pm.id && styles.paymentOptionActive]}
              onPress={() => setPaymentMethod(pm.id)}
            >
              <Text style={styles.paymentIcon}>{pm.icon}</Text>
              <Text style={[styles.paymentLabel, paymentMethod === pm.id && styles.paymentLabelActive]}>
                {pm.label}
              </Text>
              <View style={[styles.radio, paymentMethod === pm.id && styles.radioActive]}>
                {paymentMethod === pm.id && <View style={styles.radioDot} />}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Order Summary</Text>
          {items.map(item => (
            <View key={item.product.id} style={styles.orderItem}>
              <Text style={styles.orderItemName} numberOfLines={1}>{item.product.name}</Text>
              <Text style={styles.orderItemQty}>×{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>${(item.product.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          {discountAmount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.colors.secondary }]}>Coupon ({couponCode})</Text>
              <Text style={[styles.summaryValue, { color: theme.colors.secondary }]}>−${discountAmount.toFixed(2)}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery fee</Text>
            <Text style={styles.summaryValue}>
              {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
            </Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Payable</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Estimated delivery */}
        <View style={styles.etaBox}>
          <Text style={styles.etaIcon}>⏱️</Text>
          <View>
            <Text style={styles.etaTitle}>Estimated Delivery</Text>
            <Text style={styles.etaTime}>30 – 60 minutes</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.placeOrderBar}>
        <TouchableOpacity
          style={[styles.placeOrderBtn, placing && styles.placeOrderBtnDisabled]}
          onPress={validateAndPlaceOrder}
          disabled={placing}
        >
          {placing ? (
            <ActivityIndicator color={theme.colors.white} />
          ) : (
            <Text style={styles.placeOrderText}>Place Order · ${total.toFixed(2)}</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { padding: 16 },
  section: {
    backgroundColor: theme.colors.white, borderRadius: 14,
    padding: 16, marginBottom: 14, ...theme.shadows.sm,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: theme.colors.text, marginBottom: 14 },
  input: {
    borderWidth: 1.5, borderColor: theme.colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 14,
    color: theme.colors.text, marginBottom: 10, backgroundColor: theme.colors.background,
  },
  multiline: { height: 72, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  areasRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4 },
  areasLabel: { fontSize: 12, color: theme.colors.textSecondary },
  areas: { fontSize: 12, color: theme.colors.primary, fontWeight: '600' },
  paymentOption: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: theme.colors.border, borderRadius: 10,
    padding: 14, marginBottom: 8,
  },
  paymentOptionActive: { borderColor: theme.colors.primary, backgroundColor: '#FFF5F0' },
  paymentIcon: { fontSize: 22, marginRight: 12 },
  paymentLabel: { flex: 1, fontSize: 14, color: theme.colors.text, fontWeight: '500' },
  paymentLabelActive: { color: theme.colors.primary, fontWeight: '700' },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: theme.colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioActive: { borderColor: theme.colors.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.colors.primary },
  orderItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  orderItemName: { flex: 1, fontSize: 13, color: theme.colors.text },
  orderItemQty: { fontSize: 13, color: theme.colors.textSecondary, marginHorizontal: 8 },
  orderItemPrice: { fontSize: 13, fontWeight: '600', color: theme.colors.text },
  divider: { height: 1, backgroundColor: theme.colors.border, marginVertical: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  summaryLabel: { fontSize: 14, color: theme.colors.textSecondary },
  summaryValue: { fontSize: 14, fontWeight: '600', color: theme.colors.text },
  totalRow: { borderTopWidth: 1, borderTopColor: theme.colors.border, paddingTop: 10, marginTop: 4 },
  totalLabel: { fontSize: 16, fontWeight: '800', color: theme.colors.text },
  totalValue: { fontSize: 18, fontWeight: '900', color: theme.colors.primary },
  etaBox: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#E8F5E9', borderRadius: 12, padding: 14,
    marginBottom: 14,
  },
  etaIcon: { fontSize: 28 },
  etaTitle: { fontSize: 13, color: theme.colors.textSecondary },
  etaTime: { fontSize: 16, fontWeight: '800', color: theme.colors.secondary },
  placeOrderBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: theme.colors.white, padding: 16,
    borderTopWidth: 1, borderTopColor: theme.colors.border, ...theme.shadows.lg,
  },
  placeOrderBtn: {
    backgroundColor: theme.colors.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  placeOrderBtnDisabled: { opacity: 0.6 },
  placeOrderText: { color: theme.colors.white, fontWeight: '800', fontSize: 16 },
});
