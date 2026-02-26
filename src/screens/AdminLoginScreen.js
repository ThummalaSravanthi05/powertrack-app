import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, Platform } from 'react-native';

// static admin credentials
const ADMIN_PHONE = '9999999999';
const ADMIN_PASS = 'admin123';

export default function AdminLoginScreen({ onLogin, onBack }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = () => {
    if (phone === ADMIN_PHONE && password === ADMIN_PASS) {
      setError('');
      onLogin && onLogin(name || 'Administrator');
    } else {
      setError('Invalid credentials');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconSquare}><Text style={styles.icon}>⚡</Text></View>
        <Text style={styles.title}>Admin Login</Text>

        <Text style={styles.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Admin name" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput value={phone} onChangeText={setPhone} placeholder="Enter phone number" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Password</Text>
        <TextInput value={password} onChangeText={setPassword} placeholder="Enter password" placeholderTextColor="#667" secureTextEntry style={styles.input} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.loginBtn} onPress={submit}><Text style={styles.loginText}>Login</Text></Pressable>

        <Pressable onPress={onBack}><Text style={styles.back}>Back</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0c0d', alignItems: 'center', justifyContent: 'center' },
  card: { width: Platform.OS === 'web' ? 760 : '92%', backgroundColor: '#161719', padding: 22, borderRadius: 10, borderWidth: 1, borderColor: '#2b2e31' },
  iconSquare: { width: 72, height: 72, backgroundColor: '#24272a', alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  icon: { fontSize: 28, color: '#fff' },
  title: { color: '#ffbf00', fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 18 },
  label: { color: '#fff', marginBottom: 8, marginTop: 6 },
  input: { backgroundColor: '#0f1112', color: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#2b2e31', marginBottom: 8 },
  loginBtn: { backgroundColor: '#ffbf00', padding: 14, borderRadius: 8, marginTop: 8, alignItems: 'center' },
  loginText: { color: '#000', fontWeight: '700' },
  back: { color: '#8b98a6', textAlign: 'center', marginTop: 12 },
  error: { color: '#ff6b6b', marginTop: 8 }
});
