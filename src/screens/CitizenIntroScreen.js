import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, Platform } from 'react-native';

export default function CitizenIntroScreen({ onCreateAccount, onBack, onLogin }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  const STORAGE_KEY = 'powertrack_citizens_v1';

  function loadCitizens() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      }
    } catch (e) {}
    return [];
  }

  const handleLogin = () => {
    const citizens = loadCitizens();
    const found = citizens.find(c => c.phone === phone.trim());
    if (!found) {
      alert('No account found. Please create an account.');
      if (onCreateAccount) onCreateAccount();
      return;
    }
    if (found.password !== password) {
      alert('Invalid credentials');
      return;
    }
    // successful
    if (onLogin) onLogin(found);
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.icon}><Text style={styles.iconText}>👥</Text></View>
        <Text style={styles.title}>Citizen Login</Text>

        <Text style={styles.label}>Phone Number</Text>
        <TextInput value={phone} onChangeText={setPhone} placeholder="Enter phone number" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Password</Text>
        <TextInput value={password} onChangeText={setPassword} placeholder="Enter password" placeholderTextColor="#667" secureTextEntry style={styles.input} />

        <Pressable style={styles.loginBtn} onPress={handleLogin}><Text style={styles.loginText}>Login</Text></Pressable>

        <Pressable style={styles.createOutline} onPress={onCreateAccount}><Text style={styles.createOutlineText}>Create Account</Text></Pressable>

        <Pressable onPress={() => setShowForgot(true)}><Text style={[styles.backLink, { marginTop: 8 }]}>Forgot password?</Text></Pressable>

        <Pressable onPress={onBack}><Text style={styles.backLink}>Back</Text></Pressable>

        {showForgot && (
          <View style={{ marginTop: 12 }}>
            <Text style={{ color: '#fff', marginBottom: 6 }}>Enter your account email</Text>
            <TextInput value={forgotEmail} onChangeText={setForgotEmail} placeholder="email@example.com" placeholderTextColor="#667" style={[styles.input, { marginBottom: 8 }]} />
            <Pressable style={styles.loginBtn} onPress={() => {
              try {
                const raw = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem('powertrack_citizens_v1') : null;
                const list = raw ? JSON.parse(raw) : [];
                const found = list.find(c => c.email && c.email.toLowerCase() === (forgotEmail||'').trim().toLowerCase());
                if (!found) { alert('No account found for that email'); return; }
                // generate a simple token and store it
                const token = Math.random().toString(36).slice(2,12);
                const storeKey = 'powertrack_password_resets_v1';
                const existing = typeof window !== 'undefined' && window.localStorage ? (window.localStorage.getItem(storeKey) ? JSON.parse(window.localStorage.getItem(storeKey)) : {}) : {};
                existing[found.email] = { token, phone: found.phone, createdAt: new Date().toISOString() };
                if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(storeKey, JSON.stringify(existing));
                // craft a mailto link (will open user's mail client) and also show link in alert
                const resetLink = `https://powertrack/reset?email=${encodeURIComponent(found.email)}&token=${token}`;
                const mailto = `mailto:${found.email}?subject=POWERTRACK%20Password%20Reset&body=Use%20this%20link%20to%20reset%20your%20password:%20${encodeURIComponent(resetLink)}`;
                alert('A password reset link was prepared and will be sent to the provided email address (simulated).');
                // open mail client when possible
                try { window.open(mailto); } catch (e) {}
                setShowForgot(false);
                setForgotEmail('');
              } catch (e) { alert('Error preparing reset'); }
            }}><Text style={styles.loginText}>Send Reset Link</Text></Pressable>
            <Pressable onPress={() => { setShowForgot(false); setForgotEmail(''); }} style={{ marginTop: 8 }}><Text style={styles.backLink}>Cancel</Text></Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0c0d', alignItems: 'center', justifyContent: 'center' },
  card: { width: Platform.OS === 'web' ? 520 : '90%', backgroundColor: '#161719', padding: 22, borderRadius: 10, borderWidth: 1, borderColor: '#2b2e31' },
  icon: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#2b2e31', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 12 },
  iconText: { color: '#ffbf00', fontSize: 22 },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 18 },
  label: { color: '#fff', marginTop: 10, marginBottom: 6 },
  input: { backgroundColor: '#0f1112', color: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#2b2e31', marginBottom: 8 },
  loginBtn: { backgroundColor: '#ffbf00', padding: 12, borderRadius: 8, marginTop: 12, alignItems: 'center' },
  loginText: { color: '#000', fontWeight: '700' },
  createOutline: { marginTop: 10, alignItems: 'center' },
  createOutlineText: { color: '#ffbf00' },
  backLink: { color: '#8b98a6', textAlign: 'center', marginTop: 12 }
});
