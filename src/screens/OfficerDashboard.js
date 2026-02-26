import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, TextInput } from 'react-native';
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

export default function OfficerDashboard({ officer, onSignOut }) {
  const [view, setView] = useState('home');
  const [showAdd, setShowAdd] = useState(true);
  const [menuOpenFor, setMenuOpenFor] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [complaintName, setComplaintName] = useState('');
  const [complaintPhone, setComplaintPhone] = useState('');
  const [complaintMessage, setComplaintMessage] = useState('');

  function loadComplaints() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem('powertrack_complaints_v1');
        return raw ? JSON.parse(raw) : [];
      }
    } catch (e) {}
    return [];
  }

  const complaints = loadComplaints();
  const assignedComplaints = complaints.filter(c => c.officerPhone === officer?.phone);

  // profile editable fields
  const [editSubdivisionOpen, setEditSubdivisionOpen] = useState(false);
  const [editSectionOpen, setEditSectionOpen] = useState(false);
  const [editFeederOpen, setEditFeederOpen] = useState(false);
  const [selectedSubdivision, setSelectedSubdivision] = useState(officer?.subdivision || 'Select SubDivision');
  const [selectedSection, setSelectedSection] = useState(officer?.section || 'Select Section');
  const [selectedFeeder, setSelectedFeeder] = useState(officer?.feeder || 'Select Feeder');

  const filteredSubdivisions = useMemo(()=> SUBDIVISIONS, []);
  const filteredSections = useMemo(()=> SECTIONS, []);
  const filteredFeeders = useMemo(()=> FEEDERS, []);

  return (
    <View style={styles.app}>
      <View style={styles.sidebar}>
        <View style={styles.logoRow}>
          <View style={styles.logoBox}><Text style={styles.logoIcon}>⚡</Text></View>
          <Text style={styles.logoText}>POWERTRACK</Text>
        </View>
        <Pressable style={styles.sideItem} onPress={() => setView('home')}><Text style={styles.sideText}>Home</Text></Pressable>
        <Pressable style={[styles.sideItem, view === 'outages' && styles.active]} onPress={() => setView('outages')}><Text style={view === 'outages' ? styles.sideTextActive : styles.sideText}>Outages</Text></Pressable>
        <Pressable style={[styles.sideItem, view === 'manage' && styles.active]} onPress={() => setView('manage')}><Text style={view === 'manage' ? styles.sideTextActive : styles.sideText}>Manage Complaints</Text></Pressable>
        <Pressable style={[styles.sideItem, view === 'profile' && styles.active]} onPress={() => setView('profile')}><Text style={view === 'profile' ? styles.sideTextActive : styles.sideText}>Profile</Text></Pressable>
        <Pressable style={styles.logout} onPress={() => { onSignOut && onSignOut(); }}><Text style={styles.logoutText}>Sign Out</Text></Pressable>
      </View>

        <View style={styles.content}>
          {view === 'home' && (
            <ScrollView>
              <Text style={styles.h1}>Welcome, {officer?.name || 'Officer'}</Text>
              <Text style={styles.p}>This is your operations hub. Quick steps to report an outage:</Text>

              <View style={styles.processRow}>
                <View style={styles.processCard}><Text style={styles.step}>1</Text><Text style={styles.stepTitle}>Identify</Text><Text style={styles.stepDesc}>Confirm feeder and observe issue on the ground.</Text></View>
                <View style={styles.processCard}><Text style={styles.step}>2</Text><Text style={styles.stepTitle}>Report</Text><Text style={styles.stepDesc}>Use "Add Outage" to submit outage details quickly.</Text></View>
                <View style={styles.processCard}><Text style={styles.step}>3</Text><Text style={styles.stepTitle}>Respond</Text><Text style={styles.stepDesc}>Assign field team and update status until resolved.</Text></View>
              </View>

              <View style={styles.infoCard}><Text style={styles.cardTitle}>Officer Process</Text><Text style={styles.descText}>Always select your Subdivision, Section and Feeder. Substation will be auto-selected. Only Subdivision and Feeder are editable from your profile.</Text></View>
              <View style={[styles.infoCard, { marginTop: 12 }]}>
                <Text style={styles.cardTitle}>Citizen Complaints Assigned</Text>
                <Text style={styles.descText}>{assignedComplaints.length} complaint(s) assigned to you.</Text>
                {assignedComplaints.slice(0,3).map((c) => (
                  <View key={c.id} style={{ marginTop: 8 }}><Text style={{ color: '#fff', fontWeight: '700' }}>{c.name} · {c.phone}</Text><Text style={{ color: '#c7d0d6' }}>{c.message}</Text></View>
                ))}
                <View style={{ marginTop: 12 }}>
                  <Pressable style={[styles.createBtn, { alignSelf: 'flex-start' }]} onPress={() => setShowComplaintForm((s)=>!s)}><Text style={styles.createBtnText}>{showComplaintForm ? 'Close Complaint Form' : 'Open Complaint Form'}</Text></Pressable>
                </View>
                {showComplaintForm && (
                  <View style={{ marginTop: 12, backgroundColor: '#0f1112', padding: 12, borderRadius: 8 }}>
                    <Text style={{ color: '#ffbf00', fontWeight: '800', marginBottom: 8 }}>New Complaint (inline)</Text>
                    <Text style={styles.label}>Name</Text>
                    <TextInput value={complaintName} onChangeText={setComplaintName} placeholder="Citizen name" placeholderTextColor="#6b7280" style={styles.input} />
                    <Text style={[styles.label, { marginTop: 8 }]}>Phone</Text>
                    <TextInput value={complaintPhone} onChangeText={setComplaintPhone} placeholder="Phone" placeholderTextColor="#6b7280" style={styles.input} />
                    <Text style={[styles.label, { marginTop: 8 }]}>Message</Text>
                    <TextInput value={complaintMessage} onChangeText={setComplaintMessage} placeholder="Complaint details" placeholderTextColor="#6b7280" style={[styles.input, { height: 80 }]} multiline />
                    <View style={{ flexDirection: 'row', marginTop: 10 }}>
                      <Pressable style={[styles.createBtn, { marginRight: 8 }]} onPress={() => {
                        try {
                          const raw = window.localStorage.getItem('powertrack_complaints_v1');
                          const list = raw ? JSON.parse(raw) : [];
                          const newC = { id: Date.now().toString(), name: complaintName || 'Anonymous', phone: complaintPhone || '', message: complaintMessage || '', feeder: officer?.feeder || '', substation: officer?.substation || '', officerPhone: officer?.phone || '' };
                          list.unshift(newC);
                          window.localStorage.setItem('powertrack_complaints_v1', JSON.stringify(list));
                          setComplaintName(''); setComplaintPhone(''); setComplaintMessage('');
                          alert('Complaint saved and assigned.');
                        } catch (e) {
                          alert('Failed to save complaint');
                        }
                      }}><Text style={styles.createBtnText}>Save Complaint</Text></Pressable>
                      <Pressable style={[styles.closeBtn]} onPress={() => setShowComplaintForm(false)}><Text style={{ color: '#fff' }}>Cancel</Text></Pressable>
                    </View>
                  </View>
                )}
              </View>
            </ScrollView>
          )}

          {view === 'outages' && (
            <ScrollView>
              <View style={styles.headerRow}>
                <View>
                  <Text style={styles.h1}>Outages</Text>
                  <Text style={styles.sub}>Outages for {officer?.feeder || '—'} · {officer?.substation || ''}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Pressable style={styles.addBtn} onPress={() => setShowAdd((s) => !s)}><Text style={styles.addText}>+ Add Outage</Text></Pressable>
                  <Pressable style={styles.profileIcon} onPress={() => setShowProfile(true)}><Text style={{ color: '#fff' }}>👤</Text></Pressable>
                </View>
              </View>

              {showAdd && (
                <View style={styles.addCard}>
                  <Text style={styles.cardTitle}>Report New Outage</Text>
                  <View style={styles.rowSpace}>
                    <View style={styles.col}><Text style={styles.label}>Feeder</Text><View style={styles.field}><Text>{officer?.feeder || ''}</Text></View></View>
                    <View style={styles.col}><Text style={styles.label}>Substation</Text><View style={styles.field}><Text>{officer?.substation || ''}</Text></View></View>
                  </View>

                  <View style={{ marginTop: 12 }}>
                    <Text style={styles.label}>Reason *</Text>
                    <TextInput editable={false} value={'Enter reason (disabled)'} style={[styles.field, { color: '#6b7280' }]} />
                  </View>

                  <Pressable style={styles.submitBtn}><Text style={{ color: '#fff' }}>Submit Outage</Text></Pressable>
                </View>
              )}

              <View style={styles.emptyState}>
                <Text style={{ color: '#9aa4ab' }}>No active outages. Use "Add Outage" to report one.</Text>
              </View>
            </ScrollView>
          )}

          {view === 'manage' && (
            <ScrollView>
              <Text style={styles.h1}>Manage Complaints</Text>
              <View style={styles.infoCard}><Text style={styles.descText}>Complaint management will appear here. Use the menu to take actions.</Text></View>
            </ScrollView>
          )}

          {view === 'profile' && (
            <ScrollView>
              <Text style={styles.h1}>Profile</Text>
              <View style={styles.profileCard}>
                <View style={styles.profileHeader}>
                  <View style={styles.avatar}><Text style={styles.avatarText}>{(officer?.name||'O').slice(0,1).toUpperCase()}</Text></View>
                  <View style={{ marginLeft: 12 }}>
                    <Text style={styles.profileName}>{officer?.name || ''}</Text>
                    <Text style={styles.profileRole}>Electrical Officer</Text>
                  </View>
                </View>

                <View style={{ marginTop: 8 }}>
                  <Text style={styles.gridLabel}>Phone</Text>
                  <Text style={styles.gridValue}>{officer?.phone || ''}</Text>

                  <Text style={[styles.gridLabel, { marginTop: 10 }]}>Subdivision</Text>
                  <Pressable style={styles.dropdown} onPress={() => setEditSubdivisionOpen((v)=>!v)}><Text style={styles.selectedText}>{selectedSubdivision}</Text></Pressable>
                  {editSubdivisionOpen && filteredSubdivisions.map(s => (
                    <Pressable key={s} onPress={() => { setSelectedSubdivision(s); setEditSubdivisionOpen(false); }} style={{ padding: 8 }}><Text style={{ color: '#fff' }}>{s}</Text></Pressable>
                  ))}

                  <Text style={[styles.gridLabel, { marginTop: 10 }]}>Section</Text>
                  <Pressable style={styles.dropdown} onPress={() => setEditSectionOpen((v)=>!v)}><Text style={styles.selectedText}>{selectedSection}</Text></Pressable>
                  {editSectionOpen && filteredSections.map(s => (
                    <Pressable key={s} onPress={() => { setSelectedSection(s); setEditSectionOpen(false); }} style={{ padding: 8 }}><Text style={{ color: '#fff' }}>{s}</Text></Pressable>
                  ))}

                  <Text style={[styles.gridLabel, { marginTop: 10 }]}>Feeder</Text>
                  <Pressable style={styles.dropdown} onPress={() => setEditFeederOpen((v)=>!v)}><Text style={styles.selectedText}>{selectedFeeder}</Text></Pressable>
                  {editFeederOpen && filteredFeeders.map(s => (
                    <Pressable key={s} onPress={() => { setSelectedFeeder(s); setEditFeederOpen(false); }} style={{ padding: 8 }}><Text style={{ color: '#fff' }}>{s}</Text></Pressable>
                  ))}

                  <Text style={[styles.gridLabel, { marginTop: 10 }]}>Substation</Text>
                  <Text style={styles.gridValue}>{getSubstation(selectedSubdivision, selectedSection, selectedFeeder) || officer?.substation || '—'}</Text>

                  <Pressable style={[styles.createBtn, { marginTop: 12 }]} onPress={() => {
                    // persist updates for this officer
                    const officers = loadOfficers();
                    const updated = officers.map(o => {
                      if (o.phone === officer?.phone) {
                        const sub = getSubstation(selectedSubdivision, selectedSection, selectedFeeder) || o.substation || '';
                        return { ...o, subdivision: selectedSubdivision, section: selectedSection, feeder: selectedFeeder, substation: sub };
                      }
                      return o;
                    });
                    saveOfficers(updated);
                    alert('Profile updated');
                  }}><Text style={styles.createBtnText}>Update</Text></Pressable>
                </View>
              </View>
            </ScrollView>
          )}

          {showProfile && (
            <View style={styles.profilePopup}>
              <Text style={{ fontWeight: '800' }}>{officer?.name || 'Officer'}</Text>
              <Text style={{ color: '#888', marginTop: 6 }}>{officer?.feeder || ''}</Text>
              <View style={{ marginTop: 12 }}><Pressable style={styles.closeBtn} onPress={() => setShowProfile(false)}><Text style={{ color: '#fff' }}>Close</Text></Pressable></View>
            </View>
          )}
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
  sideText: { color: '#9aa4ab' },
  sideTextActive: { color: '#fff' },
  active: { backgroundColor: '#081226', borderRadius: 8, paddingHorizontal: 8 },
  logout: { marginTop: 20, backgroundColor: '#ffbf00', padding: 10, borderRadius: 6, alignItems: 'center' },
  logoutText: { color: '#000', fontWeight: '700' },
  content: { flex: 1, padding: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  h1: { color: '#fff', fontSize: 22, fontWeight: '800' },
  p: { color: '#c7d0d6', marginTop: 6 },
  sub: { color: '#9aa4ab' },
  addBtn: { backgroundColor: '#ffbf00', padding: 10, borderRadius: 8, marginRight: 12 },
  addText: { color: '#fff', fontWeight: '700' },
  profileIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#ffbf00', alignItems: 'center', justifyContent: 'center' },
  addCard: { backgroundColor: '#fff', padding: 16, borderRadius: 10, marginBottom: 12 },
  cardTitle: { fontWeight: '800', marginBottom: 10, color: '#ffbf00' },
  rowSpace: { flexDirection: 'row', justifyContent: 'space-between' },
  col: { flex: 1, marginRight: 10 },
  label: { color: '#555', marginBottom: 6 },
  field: { backgroundColor: '#f3f4f6', padding: 10, borderRadius: 8 },
  submitBtn: { backgroundColor: '#ffbf00', padding: 10, borderRadius: 8, marginTop: 10, alignItems: 'center' },
  outageCard: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 12, flexDirection: 'row', alignItems: 'center' },
  leftIcon: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#fee2e2', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  outageTitle: { fontWeight: '800' },
  outageSub: { color: '#6b7280' },
  meta: { color: '#9aa4ab' },
  more: { fontSize: 20, color: '#9aa4ab' },
  menu: { position: 'absolute', right: 16, top: 44, backgroundColor: '#fff', padding: 8, borderRadius: 8, elevation: 4 },
  menuItem: { paddingVertical: 8 },
  profilePopup: { position: 'absolute', right: 24, top: 80, width: 260, backgroundColor: '#fff', padding: 12, borderRadius: 8, elevation: 6 },
  closeBtn: { backgroundColor: '#ffbf00', padding: 8, borderRadius: 6, alignItems: 'center' }
  ,
  profileCard: { backgroundColor: '#161719', padding: 16, borderRadius: 10, marginTop: 12 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#ffbf00', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '800' },
  profileName: { color: '#fff', fontWeight: '800', fontSize: 16 },
  profileRole: { color: '#9aa4ab' },
  gridLabel: { color: '#9aa4ab', marginTop: 10 },
  gridValue: { color: '#fff', fontWeight: '600', marginTop: 4 },
  dropdown: { backgroundColor: '#0f1112', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#2b2e31', marginTop: 6 },
  selectedText: { color: '#fff' },
  createBtn: { backgroundColor: '#ffbf00', padding: 10, borderRadius: 8, alignItems: 'center' },
  createBtnText: { color: '#000', fontWeight: '700' },
  input: { backgroundColor: '#0b0c0d', color: '#fff', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#222426' },
  infoCard: { backgroundColor: '#161719', padding: 12, borderRadius: 10, marginTop: 12 },
  descText: { color: '#c7d0d6' },
  processRow: { flexDirection: 'row', marginTop: 12, gap: 12 },
  processCard: { flex: 1, backgroundColor: '#161719', padding: 12, borderRadius: 10 },
  step: { backgroundColor: '#ffbf00', color: '#000', width: 28, height: 28, borderRadius: 14, textAlign: 'center', lineHeight: 28, fontWeight: '800' },
  stepTitle: { color: '#fff', fontWeight: '800', marginTop: 8 },
  stepDesc: { color: '#c7d0d6', marginTop: 6 }
});

