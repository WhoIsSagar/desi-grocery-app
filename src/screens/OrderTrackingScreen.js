import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { theme } from '../constants/theme';
import { ORDER_STATUSES } from '../constants/theme';

const STATUS_STEPS = [
  { key: ORDER_STATUSES.PLACED, label: 'Order Placed', icon: '✅', desc: 'Your order has been received' },
  { key: ORDER_STATUSES.CONFIRMED, label: 'Confirmed', icon: '📋', desc: 'Store confirmed your order' },
  { key: ORDER_STATUSES.PREPARING, label: 'Being Packed', icon: '📦', desc: 'Items are being packed for you' },
  { key: ORDER_STATUSES.OUT_FOR_DELIVERY, label: 'Out for Delivery', icon: '🚗', desc: 'Driver is on the way!' },
  { key: ORDER_STATUSES.DELIVERED, label: 'Delivered', icon: '🎉', desc: 'Enjoy your desi goodies!' },
];

const STORE_LOCATION = {
  latitude: 43.6953,
  longitude: -79.7601,
};

export default function OrderTrackingScreen({ route }) {
  const { orderId, order: initialOrder } = route.params || {};
  const [order] = useState(
    initialOrder || {
      id: orderId || Date.now().toString(),
      status: ORDER_STATUSES.PLACED,
      items: [],
      total: 0,
      deliveryAddress: {
        street: '123 Demo Street',
        city: 'Brampton',
        province: 'ON',
        instructions: '',
      },
      deliveryLocation: null,
    }
  );
  const [pulseAnim] = useState(new Animated.Value(1));

  const currentStatusIndex = STATUS_STEPS.findIndex((s) => s.key === order?.status);

  useEffect(() => {
    if (order?.status === ORDER_STATUSES.OUT_FOR_DELIVERY) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 700, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [order?.status, pulseAnim]);

  if (!order) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Loading order...</Text>
      </View>
    );
  }

  const isDelivered = order.status === ORDER_STATUSES.DELIVERED;
  const isCancelled = order.status === ORDER_STATUSES.CANCELLED;

  const mapRegion = {
    latitude: order.deliveryLocation?.latitude || STORE_LOCATION.latitude,
    longitude: order.deliveryLocation?.longitude || STORE_LOCATION.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.mapContainer}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={mapRegion}
            scrollEnabled={false}
            zoomEnabled={false}
          >
            <Marker
              coordinate={STORE_LOCATION}
              title="Desi Grocer Brampton"
              description="Your order is being prepared here"
            >
              <View style={styles.storeMarker}>
                <Text style={{ fontSize: 24 }}>🏪</Text>
              </View>
            </Marker>

            {order.deliveryLocation && (
              <Marker coordinate={order.deliveryLocation} title="Delivery Agent">
                <Animated.View style={[styles.driverMarker, { transform: [{ scale: pulseAnim }] }]}>
                  <Text style={{ fontSize: 22 }}>🚗</Text>
                </Animated.View>
              </Marker>
            )}
          </MapView>

          <View style={styles.etaOverlay}>
            {isDelivered ? (
              <Text style={styles.etaText}>✅ Delivered!</Text>
            ) : isCancelled ? (
              <Text style={[styles.etaText, { color: theme.colors.error }]}>❌ Cancelled</Text>
            ) : (
              <Text style={styles.etaText}>⏱️ Est. 30–45 min</Text>
            )}
          </View>
        </View>

        <View style={styles.statusHeader}>
          <Text style={styles.orderId}>
            Order #{String(orderId || order.id || '').slice(-6).toUpperCase()}
          </Text>
          <View
            style={[
              styles.statusBadge,
              isDelivered && styles.statusBadgeSuccess,
              isCancelled && styles.statusBadgeError,
            ]}
          >
            <Text style={styles.statusBadgeText}>
              {STATUS_STEPS.find((s) => s.key === order.status)?.label || order.status}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Progress</Text>
          {STATUS_STEPS.map((step, index) => {
            const isCompleted = index <= currentStatusIndex;
            const isActive = index === currentStatusIndex;
            const isLast = index === STATUS_STEPS.length - 1;

            return (
              <View key={step.key} style={styles.timelineRow}>
                <View style={styles.timelineLeft}>
                  <View
                    style={[
                      styles.timelineIcon,
                      isCompleted && styles.timelineIconActive,
                      isActive && styles.timelineIconCurrent,
                    ]}
                  >
                    <Text style={styles.timelineEmoji}>{step.icon}</Text>
                  </View>
                  {!isLast && (
                    <View style={[styles.timelineLine, isCompleted && styles.timelineLineActive]} />
                  )}
                </View>

                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineLabel, isActive && styles.timelineLabelActive]}>
                    {step.label}
                  </Text>
                  {isActive && <Text style={styles.timelineDesc}>{step.desc}</Text>}
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items in this order</Text>
          {order.items?.map((item, i) => (
            <View key={i} style={styles.orderItem}>
              <Text style={styles.orderItemName}>{item.name}</Text>
              <Text style={styles.orderItemQty}>×{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalValue}>${Number(order.total || 0).toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Delivering to</Text>
          <Text style={styles.addressText}>
            {order.deliveryAddress?.street}, {order.deliveryAddress?.city}, {order.deliveryAddress?.province}
          </Text>
          {order.deliveryAddress?.instructions ? (
            <Text style={styles.instructionsText}>Note: {order.deliveryAddress.instructions}</Text>
          ) : null}
        </View>

        <View style={styles.helpRow}>
          <TouchableOpacity style={styles.helpBtn}>
            <Text style={styles.helpBtnText}>📞 Call Store</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.helpBtn}>
            <Text style={styles.helpBtnText}>💬 Chat Support</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: theme.colors.textSecondary, fontSize: 15 },
  mapContainer: { height: 220, position: 'relative' },
  map: { ...StyleSheet.absoluteFillObject },
  storeMarker: {
    backgroundColor: theme.colors.white,
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  driverMarker: {
    backgroundColor: theme.colors.white,
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: theme.colors.secondary,
  },
  etaOverlay: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: theme.colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    elevation: 3,
  },
  etaText: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  statusHeader: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
  },
  statusBadge: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusBadgeSuccess: {
    backgroundColor: theme.colors.success || 'green',
  },
  statusBadgeError: {
    backgroundColor: theme.colors.error || 'red',
  },
  statusBadgeText: {
    color: theme.colors.white,
    fontWeight: '700',
    fontSize: 12,
  },
  section: {
    backgroundColor: theme.colors.white,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 12,
  },
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 12,
  },
  timelineIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#eee',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineIconActive: {
    backgroundColor: '#ffe8d9',
  },
  timelineIconCurrent: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  timelineEmoji: {
    fontSize: 16,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#ddd',
    marginTop: 4,
  },
  timelineLineActive: {
    backgroundColor: theme.colors.primary,
  },
  timelineContent: {
    flex: 1,
    paddingTop: 4,
  },
  timelineLabel: {
    fontSize: 15,
    color: theme.colors.text,
    fontWeight: '600',
  },
  timelineLabelActive: {
    color: theme.colors.primary,
  },
  timelineDesc: {
    marginTop: 4,
    color: theme.colors.textSecondary,
    fontSize: 13,
  },
  orderItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  orderItemName: {
    flex: 1,
    color: theme.colors.text,
  },
  orderItemQty: {
    width: 40,
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
  orderItemPrice: {
    width: 80,
    textAlign: 'right',
    color: theme.colors.text,
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    marginTop: 12,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  totalValue: {
    fontWeight: '700',
    color: theme.colors.primary,
  },
  addressText: {
    color: theme.colors.text,
    lineHeight: 22,
  },
  instructionsText: {
    marginTop: 8,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  helpRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
  },
  helpBtn: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  helpBtnText: {
    color: theme.colors.white,
    fontWeight: '700',
  },
});