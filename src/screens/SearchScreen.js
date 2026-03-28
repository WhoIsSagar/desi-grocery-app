import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PRODUCTS } from '../constants/mockData';
import { theme } from '../constants/theme';
import ProductCard from '../components/ProductCard';

const RECENT_SEARCHES = ['Aashirvaad atta', 'paneer', 'basmati rice', 'chai masala'];

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.tags.some(t => t.includes(q))
    );
  }, [query]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Search bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search atta, paneer, masala..."
            placeholderTextColor={theme.colors.textLight}
            autoFocus
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {query.trim() === '' ? (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderTitle}>Recent Searches</Text>
          {RECENT_SEARCHES.map(s => (
            <TouchableOpacity key={s} style={styles.recentItem} onPress={() => setQuery(s)}>
              <Text style={styles.recentIcon}>🕐</Text>
              <Text style={styles.recentText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      ) : results.length === 0 ? (
        <View style={styles.noResults}>
          <Text style={styles.noResultsEmoji}>🔍</Text>
          <Text style={styles.noResultsTitle}>No results found</Text>
          <Text style={styles.noResultsSubtitle}>Try searching with different keywords</Text>
        </View>
      ) : (
        <>
          <Text style={styles.resultCount}>{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</Text>
          <FlatList
            data={results}
            numColumns={2}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() => navigation.navigate('ProductDetail', { product: item })}
                style={styles.productCard}
              />
            )}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
          />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  searchRow: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12, paddingVertical: 10,
  },
  searchBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.colors.white, borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10, gap: 8,
  },
  searchIcon: { fontSize: 16 },
  searchInput: { flex: 1, fontSize: 15, color: theme.colors.text },
  clearText: { fontSize: 16, color: theme.colors.textLight, paddingHorizontal: 4 },
  placeholder: { padding: 20 },
  placeholderTitle: { fontSize: 14, fontWeight: '700', color: theme.colors.textSecondary, marginBottom: 12 },
  recentItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  recentIcon: { fontSize: 16 },
  recentText: { fontSize: 15, color: theme.colors.text },
  noResults: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  noResultsEmoji: { fontSize: 60 },
  noResultsTitle: { fontSize: 18, fontWeight: '700', color: theme.colors.text },
  noResultsSubtitle: { fontSize: 14, color: theme.colors.textSecondary },
  resultCount: { fontSize: 13, color: theme.colors.textSecondary, paddingHorizontal: 16, paddingTop: 12 },
  grid: { padding: 10 },
  productCard: { flex: 1, margin: 6 },
});
