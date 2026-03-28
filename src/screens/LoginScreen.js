import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { loginWithEmail, selectAuthLoading, selectAuthError, clearError } from '../store/authSlice';
import { theme } from '../constants/theme';

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter your email and password');
      return;
    }
    try {
      await dispatch(loginWithEmail({ email: email.trim(), password })).unwrap();
    } catch (error) {
      Alert.alert('Login Failed', error || 'Invalid email or password');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Logo / Hero */}
          <View style={styles.hero}>
            <Text style={styles.logoEmoji}>🌶️</Text>
            <Text style={styles.logoTitle}>Desi Grocer</Text>
            <Text style={styles.logoSubtitle}>Brampton's favourite Indian grocery</Text>
          </View>

          {/* Form card */}
          <View style={styles.card}>
            <Text style={styles.formTitle}>Welcome back!</Text>
            <Text style={styles.formSubtitle}>Sign in to your account</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={theme.colors.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordRow}>
                <TextInput
                  style={[styles.input, styles.passwordInput]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Your password"
                  placeholderTextColor={theme.colors.textLight}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(p => !p)}>
                  <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.forgotBtn}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.loginBtn, loading && styles.loginBtnDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={theme.colors.white} />
                : <Text style={styles.loginBtnText}>Sign In</Text>
              }
            </TouchableOpacity>

            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.divider} />
            </View>

            <TouchableOpacity
              style={styles.registerBtn}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={styles.registerBtnText}>Create a New Account</Text>
            </TouchableOpacity>
          </View>

          {/* Delivery info strip */}
          <View style={styles.infoStrip}>
            <Text style={styles.infoItem}>🚚 30–60 min delivery</Text>
            <Text style={styles.infoItem}>📍 Brampton & nearby</Text>
            <Text style={styles.infoItem}>🌶️ 500+ desi products</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: theme.colors.primary },
  scroll: { flexGrow: 1, paddingBottom: 32 },
  hero: { alignItems: 'center', paddingTop: 40, paddingBottom: 32 },
  logoEmoji: { fontSize: 64 },
  logoTitle: { fontSize: 32, fontWeight: '900', color: theme.colors.white, marginTop: 8, letterSpacing: -0.5 },
  logoSubtitle: { fontSize: 14, color: theme.colors.primaryLight, marginTop: 4 },
  card: {
    backgroundColor: theme.colors.white, marginHorizontal: 16,
    borderRadius: 24, padding: 24, ...theme.shadows.lg,
  },
  formTitle: { fontSize: 22, fontWeight: '800', color: theme.colors.text },
  formSubtitle: { fontSize: 13, color: theme.colors.textSecondary, marginTop: 2, marginBottom: 20 },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: theme.colors.text, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: theme.colors.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 13, fontSize: 15,
    color: theme.colors.text, backgroundColor: theme.colors.background,
  },
  passwordRow: { position: 'relative' },
  passwordInput: { paddingRight: 48 },
  eyeBtn: { position: 'absolute', right: 12, top: 12, padding: 4 },
  eyeText: { fontSize: 18 },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 20 },
  forgotText: { color: theme.colors.primary, fontSize: 13, fontWeight: '600' },
  loginBtn: {
    backgroundColor: theme.colors.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  loginBtnDisabled: { opacity: 0.6 },
  loginBtnText: { color: theme.colors.white, fontWeight: '800', fontSize: 16 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 10 },
  divider: { flex: 1, height: 1, backgroundColor: theme.colors.border },
  dividerText: { color: theme.colors.textLight, fontSize: 13 },
  registerBtn: {
    borderWidth: 2, borderColor: theme.colors.primary,
    borderRadius: 14, paddingVertical: 14, alignItems: 'center',
  },
  registerBtnText: { color: theme.colors.primary, fontWeight: '800', fontSize: 15 },
  infoStrip: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginTop: 24, paddingHorizontal: 16,
  },
  infoItem: { color: theme.colors.white, fontSize: 12, fontWeight: '600', opacity: 0.85 },
});
