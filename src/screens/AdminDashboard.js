import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, Platform } from 'react-native';

// simple persistence using localStorage on web; in native this is in-memory only
const STORAGE_KEY = 'powertrack_officers_v1';

function loadOfficers() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    }
  } catch (e) {}
  return [];
}

function saveOfficers(list) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  } catch (e) {}
}

export default function AdminDashboard({ adminName = 'Administrator', onSignOut }) {
  const [view, setView] = useState('overview');
  const [officers, setOfficers] = useState([]);
  const [citizens, setCitizens] = useState([]);
  const [resetRequests, setResetRequests] = useState([]);
  const [resetPassMap, setResetPassMap] = useState({});

  // form fields for creating officer
  const [oPhone, setOPhone] = useState('');
  const [oPass, setOPass] = useState('');

  useEffect(() => {
    setOfficers(loadOfficers());
    try { const raw = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem('powertrack_citizens_v1') : null; setCitizens(raw ? JSON.parse(raw) : []); } catch (e) { setCitizens([]); }
    try { const r = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem('powertrack_officer_reset_requests_v1') : null; setResetRequests(r ? JSON.parse(r) : []); } catch (e) { setResetRequests([]); }
  }, []);

  useEffect(() => {
    saveOfficers(officers);
  }, [officers]);

  const addOfficer = () => {
    const p = (oPhone || '').trim();
    const pw = oPass || '';
    if (!p || !pw) { alert('Enter phone and password'); return; }
    if (!/^[0-9]{10}$/.test(p)) { alert('Phone must be exactly 10 digits'); return; }
    const pwdRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,}$/;
    if (!pwdRegex.test(pw)) { alert('Password must be at least 9 characters and include letters, numbers, and symbols'); return; }
    // prevent duplicate phone across officers and citizens
    const existingOfficer = officers.find(o => o.phone === p);
    let citizens = [];
    try { const raw = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem('powertrack_citizens_v1') : null; citizens = raw ? JSON.parse(raw) : []; } catch (e) { citizens = []; }
    if (existingOfficer || citizens.find(c => c.phone === p)) { alert('A user with this phone already exists'); return; }
    const id = Date.now();
    const obj = { id, phone: p, password: pw };
    const next = [obj, ...officers];
    setOfficers(next);
    setOPhone(''); setOPass('');
  };

  const removeOfficer = (id) => {
    setOfficers(officers.filter((o) => o.id !== id));
  };

  return (
    <View style={styles.app}>
      <View style={styles.sidebar}>
        <View style={styles.logoRow}>
          <View style={styles.logoBox}><Text style={styles.logoIcon}>⚡</Text></View>
          <Text style={styles.logoText}>POWERTRACK</Text>
        </View>
        <Pressable style={styles.sideItem} onPress={() => setView('overview')}><Text style={styles.sideText}>Overview</Text></Pressable>
        <Pressable style={styles.sideItem} onPress={() => setView('workers')}><Text style={styles.sideText}>Workers</Text></Pressable>
        <Pressable style={styles.sideItem} onPress={() => setView('resets')}><Text style={styles.sideText}>Reset Requests</Text></Pressable>
        <Pressable style={styles.sideItem} onPress={() => setView('profile')}><Text style={styles.sideText}>Profile</Text></Pressable>
        <Pressable style={styles.logout} onPress={onSignOut}><Text style={styles.logoutText}>Logout</Text></Pressable>
      </View>

      <View style={styles.content}>
        <ScrollView>
          {view === 'overview' && (
            <View>
              <Text style={styles.h1}>Overview</Text>
              <Text style={styles.p}>PowerTrack — operations dashboard for monitoring substations, feeders and field officers.</Text>

              <View style={styles.statsRow}>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{citizens.length}</Text>
                  <Text style={styles.statLabel}>Registered Citizens</Text>
                </View>
                <View style={styles.statCard}>
                  <Text style={styles.statNumber}>{officers.length}</Text>
                  <Text style={styles.statLabel}>Officers Added</Text>
                </View>
              </View>

              <View style={{ marginTop: 12 }}>
                <Text style={[styles.h1, { fontSize: 16, marginBottom: 8 }]}>Officers (names & locations)</Text>
                {officers.length === 0 && <Text style={styles.p}>No officers added yet.</Text>}
                {officers.map(o => (
                  <View key={o.id || o.phone} style={styles.workerCard}>
                    <Text style={styles.workerText}>{o.name || 'Officer'}</Text>
                    <Text style={styles.workerSub}>Phone: {o.phone} · Feeder: {o.feeder || '—'} · Substation: {o.substation || '—'}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {view === 'reports' && (
            <View>
              <Text style={styles.h1}>Reports</Text>
              <Text style={styles.p}>Reports placeholder</Text>
            </View>
          )}

          {view === 'workers' && (
            <View>
              <Text style={styles.h1}>Workers</Text>

              <View style={styles.cardRow}>
                <View style={styles.addCard}>
                  <Text style={styles.cardTitle}>Add Officer</Text>
                  <View style={styles.inlineRow}>
                    <TextInput value={oPhone} onChangeText={setOPhone} placeholder="Phone" placeholderTextColor="#667" style={[styles.input, styles.inputInline]} />
                    <TextInput value={oPass} onChangeText={setOPass} placeholder="Password" placeholderTextColor="#667" secureTextEntry style={[styles.input, styles.inputInline]} />
                    <Pressable style={styles.createBtnInline} onPress={addOfficer}><Text style={styles.createBtnTextInline}>+ Add</Text></Pressable>
                  </View>
                </View>
              </View>

              <Text style={[styles.h1, { marginTop: 18 }]}>Existing Officers</Text>
              {officers.map((o) => (
                <View key={o.id} style={styles.workerCard}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                      <Text style={styles.workerText}>Officer</Text>
                      <Text style={styles.workerSub}>Phone: {o.phone}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.workerSub}>ID: {o.id}</Text>
                      <Pressable style={styles.deleteBtn} onPress={() => removeOfficer(o.id)}><Text style={styles.deleteText}>Delete</Text></Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {view === 'resets' && (
            <View>
              <Text style={styles.h1}>Officer Password Reset Requests</Text>
              {resetRequests.length === 0 && <Text style={styles.p}>No pending requests.</Text>}
              {resetRequests.map((r) => (
                <View key={r.id} style={styles.workerCard}>
                  <Text style={styles.workerText}>Phone: {r.phone}</Text>
                  <Text style={styles.workerSub}>Requested: {new Date(r.requestedAt).toLocaleString()}</Text>
                  <TextInput placeholder="New password" placeholderTextColor="#667" value={resetPassMap[r.id] || ''} onChangeText={(v) => setResetPassMap(prev => ({ ...prev, [r.id]: v }))} style={[styles.input, { marginTop: 8 }]} />
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                    <Pressable style={styles.createBtn} onPress={() => {
                      const newPass = resetPassMap[r.id];
                      if (!newPass) { alert('Enter new password'); return; }
                      // update officer
                      const updated = officers.map(o => o.phone === r.phone ? { ...o, password: newPass } : o);
                      setOfficers(updated);
                      saveOfficers(updated);
                      // remove request
                      const remaining = resetRequests.filter(x => x.id !== r.id);
                      setResetRequests(remaining);
                      if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem('powertrack_officer_reset_requests_v1', JSON.stringify(remaining));
                      alert('Password updated for officer');
                    }}><Text style={styles.createBtnText}>Reset Password</Text></Pressable>
                    <Pressable style={styles.deleteBtn} onPress={() => {
                      const remaining = resetRequests.filter(x => x.id !== r.id);
                      setResetRequests(remaining);
                      if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem('powertrack_officer_reset_requests_v1', JSON.stringify(remaining));
                    }}><Text style={styles.deleteText}>Dismiss</Text></Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}

          {view === 'profile' && (
            <View style={{ flex: 1 }}>
              <View style={styles.profileCenterWrapper}>
                <View style={styles.profileCard}>
                  <View style={styles.profileHeader}>
                    <View style={styles.avatar}><Text style={styles.avatarText}>{(adminName || 'A').slice(0,1).toUpperCase()}</Text></View>
                  </View>
                  <View style={{ alignItems: 'center', paddingVertical: 8 }}>
                    <Text style={styles.profileName}>{adminName}</Text>
                    <Text style={styles.profileRole}>{'Administrator'}</Text>
                    <Text style={[styles.gridLabel, { marginTop: 12 }]}>Phone</Text>
                    <Text style={[styles.gridValue, { fontSize: 20, marginTop: 6 }]}>+91 99999 99999</Text>
                  </View>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, flexDirection: 'row', backgroundColor: '#0b0c0d' },
  sidebar: { width: 260, backgroundColor: '#0b0c0d', padding: 18, borderRightWidth: 1, borderColor: '#151617' },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  logoBox: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#ffbf00', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  logoIcon: { color: '#fff', fontSize: 22 },
  logoText: { color: '#fff', fontWeight: '800', letterSpacing: 1 },
  sideItem: { paddingVertical: 12 },
  sideText: { color: '#9aa4ab', fontWeight: '600' },
  logout: { marginTop: 20, backgroundColor: '#ffbf00', padding: 10, borderRadius: 6, alignItems: 'center' },
  logoutText: { color: '#0b0c0d', fontWeight: '700' },
  content: { flex: 1, padding: 20 },
  h1: { color: '#fff', fontSize: 20, marginBottom: 8 },
  p: { color: '#9aa4ab', marginBottom: 8 },
  input: { backgroundColor: '#161719', color: '#fff', padding: 10, borderRadius: 6, borderWidth: 1, borderColor: '#2b2e31', marginBottom: 8 },
  createBtn: { backgroundColor: '#ffbf00', padding: 12, borderRadius: 6, alignItems: 'center', marginBottom: 12 },
  createBtnText: { color: '#000', fontWeight: '700' },
  workerCard: { backgroundColor: '#161719', padding: 12, borderRadius: 6, marginBottom: 10 },
  workerText: { color: '#fff', fontWeight: '700' },
  workerSub: { color: '#9aa4ab', marginBottom: 8 },
  deleteBtn: { backgroundColor: '#b91c1c', padding: 8, borderRadius: 6, alignItems: 'center' },
  deleteText: { color: '#fff' },
  cardRow: { flexDirection: 'row' },
  addCard: { backgroundColor: '#161719', padding: 14, borderRadius: 10, flex: 1, marginBottom: 8 },
  cardTitle: { color: '#fff', fontWeight: '800', marginBottom: 10 },
  inlineRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inputInline: { flex: 1, marginRight: 8 },
  createBtnInline: { backgroundColor: '#ffbf00', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 8 },
  createBtnTextInline: { color: '#000', fontWeight: '800' },
  profileCard: { backgroundColor: '#161719', padding: 18, borderRadius: 12, marginTop: 12, alignSelf: 'center', width: Platform.OS === 'web' ? 820 : '96%' },
  profileCenterWrapper: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#ffbf00', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 20 },
  profileName: { color: '#fff', fontSize: 18, fontWeight: '800' },
  profileRole: { color: '#9aa4ab', marginTop: 4 },
  profileGrid: { flexDirection: 'row', marginTop: 8, justifyContent: 'space-between' },
  gridCol: { flex: 1 },
  gridLabel: { color: '#9aa4ab', marginTop: 10 },
  gridValue: { color: '#fff', fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statCard: { flex: 1, backgroundColor: '#0f1112', padding: 12, borderRadius: 8, alignItems: 'center' },
  statNumber: { color: '#fff', fontSize: 20, fontWeight: '800' },
  statLabel: { color: '#9aa4ab', marginTop: 6, textAlign: 'center' },
  
});
