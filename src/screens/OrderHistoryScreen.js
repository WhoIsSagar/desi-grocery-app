import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserOrders, selectOrders, selectOrdersLoading } from '../store/ordersSlice';
import { selectUser } from '../store/authSlice';
import { theme } from '../constants/theme';

const STATUS_COLORS = {
  placed:           { bg: '#E3F2FD', text: '#1565C0' },
  confirmed:        { bg: '#E8EAF6', text: '#3949AB' },
  preparing:        { bg: '#FFF8E1', text: '#F57F17' },
  out_for_delivery: { bg: '#E8F5E9', text: '#2E7D32' },
  delivered:        { bg: '#E8F5E9', text: '#1B5E20' },
  cancelled:        { bg: '#FFEBEE', text: '#C62828' },
};

const STATUS_LABELS = {
  placed:           '✅ Placed',
  confirmed:        '📋 Confirmed',
  preparing:        '📦 Packing',
  out_for_delivery: '🚗 On the way',
  delivered:        '🎉 Delivered',
  cancelled:        '❌ Cancelled',
};

export default function OrderHistoryScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const orders = useSelector(selectOrders);
  const loading = useSelector(selectOrdersLoading);

  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchUserOrders(user.uid));
    }
  }, [user?.uid]);

  const renderOrder = ({ item }) => {
    const statusColor = STATUS_COLORS[item.status] || STATUS_COLORS.placed;
    const isActive = !['delivered', 'cancelled'].includes(item.status);

    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => navigation.navigate('OrderTracking', { orderId: item.id, order: item })}
        activeOpacity={0.85}
      >
        {/* Header row */}
        <View style={styles.cardHeader}>
          <Text style={styles.orderId}>Order #{item.id.slice(-6).toUpperCase()}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>
              {STATUS_LABELS[item.status] || item.status}
            </Text>
          </View>
        </View>

        {/* Items preview */}
        <Text style={styles.itemsPreview} numberOfLines={2}>
          {item.items?.map(i => `${i.name} ×${i.quantity}`).join(', ')}
        </Text>

        {/* Footer */}
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.total}>${item.total?.toFixed(2)}</Text>
            <Text style={styles.date}>
              {item.createdAt?.seconds
                ? new Date(item.createdAt.seconds * 1000).toLocaleDateString('en-CA', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  })
                : 'Recent order'
              }
            </Text>
          </View>

          {isActive ? (
            <View style={styles.trackBtn}>
              <Text style={styles.trackBtnText}>Track Live →</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.reorderBtn}>
              <Text style={styles.reorderBtnText}>Reorder</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading your orders...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
        <Text style={styles.headerSubtitle}>{orders.length} order{orders.length !== 1 ? 's' : ''}</Text>
      </View>

      {orders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>📦</Text>
          <Text style={styles.emptyTitle}>No orders yet</Text>
          <Text style={styles.emptySubtitle}>Your order history will appear here</Text>
          <TouchableOpacity
            style={styles.shopNowBtn}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.shopNowText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 16,
  },
  headerTitle: { fontSize: 22, fontWeight: '900', color: theme.colors.white },
  headerSubtitle: { fontSize: 13, color: theme.colors.primaryLight, marginTop: 2 },
  list: { padding: 12 },
  orderCard: {
    backgroundColor: theme.colors.white, borderRadius: 14,
    padding: 16, marginBottom: 12, ...theme.shadows.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  orderId: { fontSize: 14, fontWeight: '800', color: theme.colors.text },
  statusBadge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 12, fontWeight: '700' },
  itemsPreview: { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 18, marginBottom: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  total: { fontSize: 18, fontWeight: '900', color: theme.colors.text },
  date: { fontSize: 12, color: theme.colors.textLight, marginTop: 2 },
  trackBtn: {
    backgroundColor: theme.colors.primary, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  trackBtnText: { color: theme.colors.white, fontWeight: '700', fontSize: 13 },
  reorderBtn: {
    borderWidth: 1.5, borderColor: theme.colors.primary,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8,
  },
  reorderBtnText: { color: theme.colors.primary, fontWeight: '700', fontSize: 13 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: theme.colors.textSecondary, fontSize: 14 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyEmoji: { fontSize: 72 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.text, marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: theme.colors.textSecondary, marginTop: 6, textAlign: 'center' },
  shopNowBtn: {
    backgroundColor: theme.colors.primary, borderRadius: 12,
    paddingHorizontal: 28, paddingVertical: 14, marginTop: 24,
  },
  shopNowText: { color: theme.colors.white, fontWeight: '700', fontSize: 15 },
});
