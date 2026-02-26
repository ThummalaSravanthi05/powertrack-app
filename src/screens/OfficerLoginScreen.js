import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';
import { SUBDIVISIONS, SECTIONS, FEEDERS } from '../data/locations';
import { getSubstation } from '../data/feederMapping';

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


export default function OfficerLoginScreen({ onBack, onLogin }) {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [forgotPhone, setForgotPhone] = useState('');
  const [openSubdivision, setOpenSubdivision] = useState(false);
  const [subdivisionQuery, setSubdivisionQuery] = useState('');
  const [selectedSubdivision, setSelectedSubdivision] = useState('Select SubDivision');

  const [openSection, setOpenSection] = useState(false);
  const [sectionQuery, setSectionQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('Select Section');

  const [openFeeder, setOpenFeeder] = useState(false);
  const [feederQuery, setFeederQuery] = useState('');
  const [selectedFeeder, setSelectedFeeder] = useState('Select Feeder Name');

  const filteredSubdivisions = useMemo(() => {
    const q = subdivisionQuery.trim().toLowerCase();
    if (!q) return SUBDIVISIONS;
    return SUBDIVISIONS.filter((s) => s.toLowerCase().includes(q));
  }, [subdivisionQuery]);

  const filteredSections = useMemo(() => {
    const q = sectionQuery.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter((s) => s.toLowerCase().includes(q));
  }, [sectionQuery]);

  const filteredFeeders = useMemo(() => {
    const q = feederQuery.trim().toLowerCase();
    if (!q) return FEEDERS;
    return FEEDERS.filter((s) => s.toLowerCase().includes(q));
  }, [feederQuery]);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconSquare}><Text style={styles.icon}>⚡</Text></View>
        <Text style={styles.title}>Electrical Officer</Text>

        <Text style={styles.label}>Phone Number</Text>
        <TextInput value={phone} onChangeText={setPhone} placeholder="Enter phone number" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Officer name" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Select SubDivision</Text>
        <Pressable style={styles.dropdown} onPress={() => setOpenSubdivision((v) => !v)}>
          <Text style={selectedSubdivision.startsWith('Select') ? styles.placeholder : styles.selectedText}>{selectedSubdivision}</Text>
        </Pressable>
        {openSubdivision && (
          <View style={styles.dropdownPanel}>
            <TextInput placeholder="Search subdivision" value={subdivisionQuery} onChangeText={setSubdivisionQuery} style={styles.search} placeholderTextColor="#667" />
            <ScrollView style={styles.scroll} nestedScrollEnabled>
              {filteredSubdivisions.map((s) => (
                <Pressable key={s} style={styles.item} onPress={() => { setSelectedSubdivision(s); setOpenSubdivision(false); setSubdivisionQuery(''); }}>
                  <Text style={styles.itemText}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <Text style={styles.label}>Select Section</Text>
        <Pressable style={styles.dropdown} onPress={() => setOpenSection((v) => !v)}>
          <Text style={selectedSection.startsWith('Select') ? styles.placeholder : styles.selectedText}>{selectedSection}</Text>
        </Pressable>
        {openSection && (
          <View style={styles.dropdownPanel}>
            <TextInput placeholder="Search section" value={sectionQuery} onChangeText={setSectionQuery} style={styles.search} placeholderTextColor="#667" />
            <ScrollView style={styles.scroll} nestedScrollEnabled>
              {filteredSections.map((s) => (
                <Pressable key={s} style={styles.item} onPress={() => { setSelectedSection(s); setOpenSection(false); setSectionQuery(''); }}>
                  <Text style={styles.itemText}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <Text style={styles.label}>Select Feeder Name</Text>
        <Pressable style={styles.dropdown} onPress={() => setOpenFeeder((v) => !v)}>
          <Text style={selectedFeeder.startsWith('Select') ? styles.placeholder : styles.selectedText}>{selectedFeeder}</Text>
        </Pressable>
        {openFeeder && (
          <View style={styles.dropdownPanel}>
            <TextInput placeholder="Search feeder" value={feederQuery} onChangeText={setFeederQuery} style={styles.search} placeholderTextColor="#667" />
            <ScrollView style={styles.scroll} nestedScrollEnabled>
              {filteredFeeders.map((s) => (
                <Pressable key={s} style={styles.item} onPress={() => { setSelectedFeeder(s); setOpenFeeder(false); setFeederQuery(''); }}>
                  <Text style={styles.itemText}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <Text style={styles.label}>Password</Text>
        <TextInput value={password} onChangeText={setPassword} placeholder="Enter password" placeholderTextColor="#667" secureTextEntry style={styles.input} />

        <Pressable style={styles.loginBtn} onPress={() => {
          const officers = loadOfficers();
          const match = officers.find((o) => o.phone === phone && o.password === password);
          if (!match) {
            alert('No officer found with these credentials');
            return;
          }
          // ensure other details are selected
          if (selectedSubdivision.startsWith('Select') || selectedSection.startsWith('Select') || selectedFeeder.startsWith('Select')) {
            alert('Please select Subdivision, Section and Feeder');
            return;
          }

          // compute substation from mapping
          const substation = getSubstation(selectedSubdivision, selectedSection, selectedFeeder) || '';

          // update officer record with selected details
          const updated = officers.map((o) => {
            if (o.phone === match.phone) {
              return { ...o, name: name || o.name || '', subdivision: selectedSubdivision, section: selectedSection, feeder: selectedFeeder, substation };
            }
            return o;
          });
          saveOfficers(updated);

          onLogin && onLogin({ phone: match.phone, name: name || match.name || '', subdivision: selectedSubdivision, section: selectedSection, feeder: selectedFeeder, substation });
        }}><Text style={styles.loginText}>Login</Text></Pressable>

        <Pressable onPress={() => setShowForgot(true)}><Text style={[styles.forgot, { marginTop: 12 }]}>Forgot password?</Text></Pressable>

        {showForgot && (
          <View style={{ marginTop: 12 }}>
            <Text style={{ color: '#fff', marginBottom: 6 }}>Enter your officer phone to request reset</Text>
            <TextInput value={forgotPhone} onChangeText={setForgotPhone} placeholder="Officer phone" placeholderTextColor="#667" style={[styles.input, { marginBottom: 8 }]} />
            <Pressable style={styles.loginBtn} onPress={() => {
              try {
                const STORAGE = 'powertrack_officer_reset_requests_v1';
                const raw = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem(STORAGE) : null;
                const list = raw ? JSON.parse(raw) : [];
                if (!forgotPhone.trim()) { alert('Enter officer phone to request reset'); return; }
                list.unshift({ id: Date.now(), phone: forgotPhone.trim(), requestedAt: new Date().toISOString() });
                if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(STORAGE, JSON.stringify(list));
                alert('Password reset request recorded for admin review');
                setForgotPhone(''); setShowForgot(false);
              } catch (e) { alert('Unable to record request'); }
            }}><Text style={styles.loginText}>Send Request</Text></Pressable>
            <Pressable onPress={() => { setShowForgot(false); setForgotPhone(''); }} style={{ marginTop: 8 }}><Text style={styles.forgot}>Cancel</Text></Pressable>
          </View>
        )}

        <Pressable onPress={() => onBack && onBack()}><Text style={styles.forgot}>Back</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0c0d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: Platform.OS === 'web' ? 520 : '90%',
    backgroundColor: '#161719',
    padding: 22,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2b2e31',
  },
  iconSquare: {
    width: 72,
    height: 72,
    backgroundColor: '#24272a',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  icon: { fontSize: 28, color: '#fff' },
  title: { color: '#ffbf00', fontSize: 20, fontWeight: '700', textAlign: 'center', marginBottom: 18 },
  label: { color: '#fff', marginBottom: 8, marginTop: 6 },
  input: { backgroundColor: '#0f1112', color: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#2b2e31', marginBottom: 8 },
  dropdown: { backgroundColor: '#0f1112', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#2b2e31', marginBottom: 8 },
  placeholder: { color: '#8b98a6' },
  selectedText: { color: '#fff' },
  dropdownPanel: { backgroundColor: '#0b0c0d', borderWidth: 1, borderColor: '#232526', maxHeight: 220, marginBottom: 8, borderRadius: 6, overflow: 'hidden' },
  search: { padding: 10, color: '#fff', borderBottomWidth: 1, borderColor: '#222' },
  scroll: { maxHeight: 180 },
  item: { padding: 10, borderBottomWidth: 1, borderColor: '#111' },
  itemText: { color: '#ddd' },
  loginBtn: { backgroundColor: '#ffbf00', padding: 14, borderRadius: 8, marginTop: 8, alignItems: 'center' },
  loginText: { color: '#000', fontWeight: '700' },
  forgot: { color: '#ffbf00', textAlign: 'center', marginTop: 10 },
});
