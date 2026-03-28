import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { registerWithEmail, selectAuthLoading } from '../store/authSlice';
import { theme } from '../constants/theme';

export default function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.phone || !form.password) {
      Alert.alert('Missing Info', 'Please fill in all fields');
      return;
    }
    if (form.password !== form.confirm) {
      Alert.alert('Password Mismatch', 'Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters');
      return;
    }
    try {
      await dispatch(registerWithEmail({
        email: form.email.trim(),
        password: form.password,
        name: form.name.trim(),
        phone: form.phone.trim(),
      })).unwrap();
    } catch (error) {
      Alert.alert('Registration Failed', error || 'Something went wrong');
    }
  };

  const Field = ({ label, field, placeholder, keyboardType, secureTextEntry, autoCapitalize }) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={form[field]}
        onChangeText={v => set(field, v)}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textLight}
        keyboardType={keyboardType || 'default'}
        secureTextEntry={secureTextEntry || false}
        autoCapitalize={autoCapitalize || 'sentences'}
        autoCorrect={false}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Join thousands of Brampton families shopping desi!</Text>

          <Field label="Full Name" field="name" placeholder="Priya Sharma" />
          <Field label="Email" field="email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Phone Number" field="phone" placeholder="+1 905 555 0100" keyboardType="phone-pad" autoCapitalize="none" />
          <Field label="Password" field="password" placeholder="Min 6 characters" secureTextEntry autoCapitalize="none" />
          <Field label="Confirm Password" field="confirm" placeholder="Repeat password" secureTextEntry autoCapitalize="none" />

          <Text style={styles.terms}>
            By registering, you agree to our{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>.
          </Text>

          <TouchableOpacity
            style={[styles.registerBtn, loading && { opacity: 0.6 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={theme.colors.white} />
              : <Text style={styles.registerBtnText}>Create Account →</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.goBack()}>
            <Text style={styles.loginLinkText}>Already have an account? Sign In</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scroll: { padding: 24, paddingBottom: 48 },
  title: { fontSize: 26, fontWeight: '900', color: theme.colors.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 24, lineHeight: 20 },
  inputGroup: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', color: theme.colors.text, marginBottom: 6 },
  input: {
    borderWidth: 1.5, borderColor: theme.colors.border, borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 13, fontSize: 15,
    color: theme.colors.text, backgroundColor: theme.colors.white,
  },
  terms: { fontSize: 12, color: theme.colors.textSecondary, marginTop: 8, marginBottom: 20, lineHeight: 18 },
  termsLink: { color: theme.colors.primary, fontWeight: '600' },
  registerBtn: {
    backgroundColor: theme.colors.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginBottom: 16,
  },
  registerBtnText: { color: theme.colors.white, fontWeight: '800', fontSize: 16 },
  loginLink: { alignItems: 'center' },
  loginLinkText: { color: theme.colors.primary, fontWeight: '600', fontSize: 14 },
});
