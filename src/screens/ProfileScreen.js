import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser, selectUser } from '../store/authSlice';
import { theme, STORE_INFO } from '../constants/theme';

const MenuItem = ({ icon, label, onPress, danger }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <Text style={styles.menuIcon}>{icon}</Text>
    <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
    <Text style={styles.menuChevron}>›</Text>
  </TouchableOpacity>
);

export default function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => dispatch(logoutUser()) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile hero */}
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.name || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.name}>{user?.name || 'Guest User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          {user?.phone && <Text style={styles.phone}>📞 {user.phone}</Text>}
        </View>

        {/* Quick stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>🛒</Text>
            <Text style={styles.statLabel}>Orders</Text>
            <Text style={styles.statNum}>Track</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>💰</Text>
            <Text style={styles.statLabel}>Savings</Text>
            <Text style={styles.statNum}>$0</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>⭐</Text>
            <Text style={styles.statLabel}>Points</Text>
            <Text style={styles.statNum}>0</Text>
          </View>
        </View>

        {/* Menu sections */}
        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Account</Text>
          <MenuItem icon="👤" label="Edit Profile" onPress={() => {}} />
          <MenuItem icon="📍" label="Saved Addresses" onPress={() => {}} />
          <MenuItem icon="💳" label="Payment Methods" onPress={() => {}} />
          <MenuItem icon="🔔" label="Notifications" onPress={() => {}} />
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Orders</Text>
          <MenuItem icon="📦" label="Order History" onPress={() => navigation.navigate('Orders')} />
          <MenuItem icon="↩️" label="Returns & Refunds" onPress={() => {}} />
        </View>

        <View style={styles.menuSection}>
          <Text style={styles.menuSectionTitle}>Support</Text>
          <MenuItem icon="💬" label="Chat with Us" onPress={() => {}} />
          <MenuItem icon="❓" label="FAQs" onPress={() => {}} />
          <MenuItem icon="📝" label="About Us" onPress={() => {}} />
        </View>

        {/* Store info */}
        <View style={styles.storeCard}>
          <Text style={styles.storeTitle}>🏪 {STORE_INFO.name}</Text>
          <Text style={styles.storeInfo}>📍 {STORE_INFO.address}</Text>
          <Text style={styles.storeInfo}>📞 {STORE_INFO.phone}</Text>
          <Text style={styles.storeInfo}>🕐 {STORE_INFO.hours}</Text>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Desi Grocer Brampton v1.0.0</Text>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  hero: {
    backgroundColor: theme.colors.primary,
    alignItems: 'center', paddingTop: 24, paddingBottom: 32,
  },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: theme.colors.white,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12, ...theme.shadows.md,
  },
  avatarText: { fontSize: 36, fontWeight: '900', color: theme.colors.primary },
  name: { fontSize: 22, fontWeight: '900', color: theme.colors.white },
  email: { fontSize: 13, color: theme.colors.primaryLight, marginTop: 4 },
  phone: { fontSize: 13, color: theme.colors.primaryLight, marginTop: 2 },
  statsRow: {
    flexDirection: 'row', backgroundColor: theme.colors.white,
    marginHorizontal: 16, borderRadius: 16, marginTop: -16,
    paddingVertical: 16, ...theme.shadows.md,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, backgroundColor: theme.colors.border },
  statValue: { fontSize: 24 },
  statLabel: { fontSize: 11, color: theme.colors.textSecondary, marginTop: 4 },
  statNum: { fontSize: 15, fontWeight: '800', color: theme.colors.text, marginTop: 2 },
  menuSection: {
    backgroundColor: theme.colors.white, marginHorizontal: 16,
    borderRadius: 14, marginTop: 16, overflow: 'hidden', ...theme.shadows.sm,
  },
  menuSectionTitle: {
    fontSize: 12, fontWeight: '700', color: theme.colors.textLight,
    paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4,
    textTransform: 'uppercase', letterSpacing: 0.8,
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
    borderTopWidth: 1, borderTopColor: theme.colors.border,
  },
  menuIcon: { fontSize: 20, width: 30 },
  menuLabel: { flex: 1, fontSize: 15, color: theme.colors.text, fontWeight: '500' },
  menuLabelDanger: { color: theme.colors.error },
  menuChevron: { fontSize: 20, color: theme.colors.textLight },
  storeCard: {
    backgroundColor: '#FFF8F5', borderWidth: 1.5, borderColor: theme.colors.primaryLight,
    borderRadius: 14, marginHorizontal: 16, marginTop: 16, padding: 16,
  },
  storeTitle: { fontSize: 15, fontWeight: '800', color: theme.colors.primary, marginBottom: 8 },
  storeInfo: { fontSize: 13, color: theme.colors.textSecondary, marginBottom: 4 },
  logoutBtn: {
    marginHorizontal: 16, marginTop: 20, borderWidth: 2, borderColor: theme.colors.error,
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
  },
  logoutText: { color: theme.colors.error, fontWeight: '800', fontSize: 15 },
  version: { textAlign: 'center', color: theme.colors.textLight, fontSize: 12, marginTop: 16 },
});
