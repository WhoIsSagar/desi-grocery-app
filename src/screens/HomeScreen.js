import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Image, Dimensions, Animated
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { selectUser } from '../store/authSlice';
import { selectCartCount } from '../store/cartSlice';
import { theme, CATEGORIES } from '../constants/theme';
import { PRODUCTS, BANNER_OFFERS } from '../constants/mockData';
import ProductCard from '../components/ProductCard';
import SearchBar from '../components/SearchBar';

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - 32;

export default function HomeScreen({ navigation }) {
  const user = useSelector(selectUser);
  const cartCount = useSelector(selectCartCount);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [bannerIndex, setBannerIndex] = useState(0);

  const filteredProducts = selectedCategory === 'all'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === selectedCategory);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Suprabhat 🌅';
    if (h < 17) return 'Namaste ☀️';
    return 'Shubh Sandhya 🌙';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting()}</Text>
          <Text style={styles.userName}>{user?.name || 'Guest'} 👋</Text>
        </View>
        <TouchableOpacity
          style={styles.cartBtn}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartEmoji}>🛒</Text>
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Location bar */}
      <TouchableOpacity style={styles.locationBar}>
        <Text style={styles.locationIcon}>📍</Text>
        <Text style={styles.locationText}>Delivering to: Brampton, ON</Text>
        <Text style={styles.locationChevron}>›</Text>
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Search bar */}
        <View style={styles.searchWrap}>
          <SearchBar
            placeholder="Search atta, paneer, masala..."
            onPress={() => navigation.navigate('Search')}
            editable={false}
          />
        </View>

        {/* Promo banners */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.bannerScroll}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / BANNER_WIDTH);
            setBannerIndex(idx);
          }}
        >
          {BANNER_OFFERS.map((banner) => (
            <View
              key={banner.id}
              style={[styles.banner, { backgroundColor: banner.color, width: BANNER_WIDTH }]}
            >
              <Text style={[styles.bannerTitle, { color: banner.textColor }]}>{banner.title}</Text>
              <Text style={[styles.bannerSubtitle, { color: banner.textColor }]}>{banner.subtitle}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Banner dots */}
        <View style={styles.dots}>
          {BANNER_OFFERS.map((_, i) => (
            <View key={i} style={[styles.dot, i === bannerIndex && styles.dotActive]} />
          ))}
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.catChip, selectedCategory === cat.id && styles.catChipActive]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={styles.catIcon}>{cat.icon}</Text>
              <Text style={[styles.catLabel, selectedCategory === cat.id && styles.catLabelActive]}>
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Products grid */}
        <View style={styles.productsHeader}>
          <Text style={styles.sectionTitle}>
            {selectedCategory === 'all' ? 'All Products' : CATEGORIES.find(c => c.id === selectedCategory)?.label}
          </Text>
          <Text style={styles.productCount}>{filteredProducts.length} items</Text>
        </View>

        <View style={styles.productsGrid}>
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onPress={() => navigation.navigate('ProductDetail', { product })}
              style={styles.productCardWrap}
            />
          ))}
        </View>

        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
    backgroundColor: theme.colors.primary,
  },
  greeting: { color: theme.colors.primaryLight, fontSize: 12 },
  userName: { color: theme.colors.white, fontSize: 18, fontWeight: '700' },
  cartBtn: { position: 'relative', padding: 8 },
  cartEmoji: { fontSize: 26 },
  cartBadge: {
    position: 'absolute', top: 2, right: 2,
    backgroundColor: theme.colors.accent,
    borderRadius: 9, minWidth: 18, height: 18,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  cartBadgeText: { color: theme.colors.black, fontSize: 10, fontWeight: '700' },
  locationBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.primaryDark,
    paddingHorizontal: 16, paddingVertical: 8,
  },
  locationIcon: { fontSize: 14, marginRight: 4 },
  locationText: { color: theme.colors.white, fontSize: 13, flex: 1 },
  locationChevron: { color: theme.colors.primaryLight, fontSize: 18, fontWeight: '700' },
  searchWrap: { paddingHorizontal: 16, paddingTop: 12 },
  bannerScroll: { marginTop: 12, paddingLeft: 16 },
  banner: {
    marginRight: 16, borderRadius: 16, padding: 20,
    justifyContent: 'center', minHeight: 100,
  },
  bannerTitle: { fontSize: 20, fontWeight: '800' },
  bannerSubtitle: { fontSize: 13, marginTop: 4, opacity: 0.9 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginTop: 8, gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.colors.border },
  dotActive: { backgroundColor: theme.colors.primary, width: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, paddingHorizontal: 16, marginTop: 16 },
  catScroll: { marginTop: 8, paddingLeft: 16 },
  catChip: {
    alignItems: 'center', marginRight: 12, paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: theme.colors.white, borderRadius: 20,
    borderWidth: 1.5, borderColor: theme.colors.border, minWidth: 70,
  },
  catChipActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  catIcon: { fontSize: 20 },
  catLabel: { fontSize: 11, color: theme.colors.textSecondary, marginTop: 3, fontWeight: '500', textAlign: 'center' },
  catLabelActive: { color: theme.colors.white },
  productsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: 16 },
  productCount: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 16 },
  productsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 10, marginTop: 8 },
  productCardWrap: { width: '50%', padding: 6 },
});
