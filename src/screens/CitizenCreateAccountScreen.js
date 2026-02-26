import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Platform } from 'react-native';
import { SUBDIVISIONS, SECTIONS, FEEDERS } from '../data/locations';
import { getSubstation } from '../data/feederMapping';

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

function saveCitizens(list) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  } catch (e) {}
}

export default function CitizenCreateAccountScreen({ onBack, onCreated }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const [subQuery, setSubQuery] = useState('');
  const [selectedSub, setSelectedSub] = useState('');
  const [openSub, setOpenSub] = useState(false);

  const [sectionQuery, setSectionQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [openSection, setOpenSection] = useState(false);

  const [feederQuery, setFeederQuery] = useState('');
  const [selectedFeeder, setSelectedFeeder] = useState('');
  const [openFeeder, setOpenFeeder] = useState(false);

  const filteredSub = useMemo(() => {
    const q = subQuery.trim().toLowerCase();
    if (!q) return SUBDIVISIONS;
    return SUBDIVISIONS.filter((s) => s.toLowerCase().includes(q));
  }, [subQuery]);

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
        <View style={styles.iconSquare}><Text style={styles.icon}>👥</Text></View>
        <Text style={styles.title}>Create Account</Text>

        <Text style={styles.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} placeholder="Enter full name" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Phone Number</Text>
        <TextInput value={phone} onChangeText={setPhone} placeholder="Enter phone number" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Email</Text>
        <TextInput value={email} onChangeText={setEmail} placeholder="Enter email (for password reset)" placeholderTextColor="#667" style={styles.input} />

        <Text style={styles.label}>Password</Text>
        <TextInput value={password} onChangeText={setPassword} placeholder="Enter password" placeholderTextColor="#667" secureTextEntry style={styles.input} />

        <Text style={styles.label}>Sub Division</Text>
        <Pressable style={styles.dropdown} onPress={() => setOpenSub((v) => !v)}>
          <Text style={selectedSub ? styles.selectedText : styles.placeholder}>{selectedSub || 'Enter your sub division'}</Text>
        </Pressable>
        {openSub && (
          <View style={styles.dropdownPanel}>
            <TextInput placeholder="Search subdivision" value={subQuery} onChangeText={setSubQuery} style={styles.search} placeholderTextColor="#667" />
            <ScrollView style={styles.scroll} nestedScrollEnabled>
              {filteredSub.map((s) => (
                <Pressable key={s} style={styles.item} onPress={() => { setSelectedSub(s); setOpenSub(false); setSubQuery(''); }}>
                  <Text style={styles.itemText}>{s}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <Text style={styles.label}>Section</Text>
        <Pressable style={styles.dropdown} onPress={() => setOpenSection((v) => !v)}>
          <Text style={selectedSection ? styles.selectedText : styles.placeholder}>{selectedSection || 'Enter your section'}</Text>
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

        <Text style={styles.label}>Feeder Name</Text>
        <Pressable style={styles.dropdown} onPress={() => setOpenFeeder((v) => !v)}>
          <Text style={selectedFeeder ? styles.selectedText : styles.placeholder}>{selectedFeeder || 'Enter feeder name'}</Text>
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

        <Pressable style={styles.createBtn} onPress={() => {
          const p = phone.trim();
          const pw = password || '';
          if (!name.trim() || !p || !pw || !selectedSub || !selectedSection || !selectedFeeder) {
            alert('Please fill name, phone, password and select subdivision/section/feeder');
            return;
          }
          // phone must be exactly 10 digits
          if (!/^[0-9]{10}$/.test(p)) {
            alert('Phone number must be exactly 10 digits');
            return;
          }
          // password: at least 9 chars, contain letters, numbers and symbols
          const pwdRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{9,}$/;
          if (!pwdRegex.test(pw)) {
            alert('Password must be at least 9 characters and include letters, numbers, and symbols');
            return;
          }

          const substation = getSubstation(selectedSub, selectedSection, selectedFeeder) || '';
          const citizens = loadCitizens();
          // prevent duplicate phone
          if (citizens.find(c => c.phone === p)) {
            alert('An account with this phone already exists. Please login.');
            return;
          }
          const citizen = { name: name.trim(), phone: p, email: email.trim(), password: pw, subdivision: selectedSub, section: selectedSection, feeder: selectedFeeder, substation };
          citizens.push(citizen);
          saveCitizens(citizens);
          alert('Account created successfully');
          if (onCreated) onCreated(citizen);
        }}><Text style={styles.createText}>Create Account</Text></Pressable>

        <Pressable onPress={() => onBack && onBack()}><Text style={styles.forgot}>Back</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0b0c0d', alignItems: 'center', justifyContent: 'center' },
  card: { width: Platform.OS === 'web' ? 520 : '90%', backgroundColor: '#161719', padding: 22, borderRadius: 10, borderWidth: 1, borderColor: '#2b2e31' },
  iconSquare: { width: 72, height: 72, backgroundColor: '#24272a', alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  icon: { fontSize: 28, color: '#fff' },
  title: { color: '#fff', fontSize: 22, fontWeight: '700', textAlign: 'center', marginBottom: 18 },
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
  createBtn: { backgroundColor: '#ffbf00', padding: 14, borderRadius: 8, marginTop: 8, alignItems: 'center' },
  createText: { color: '#000', fontWeight: '700' },
  forgot: { color: '#ffbf00', textAlign: 'center', marginTop: 10 },
});
