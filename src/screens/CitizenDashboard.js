import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, TextInput } from 'react-native';
import { getSubstation } from '../data/feederMapping';
import { SUBDIVISIONS, SECTIONS, FEEDERS } from '../data/locations';

const OFFICER_KEY = 'powertrack_officers_v1';
const OUTAGE_KEY = 'powertrack_outages_v1';

function loadOfficers() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(OFFICER_KEY);
      return raw ? JSON.parse(raw) : [];
    }
  } catch (e) {}
  return [];
}

function loadOutages() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(OUTAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    }
  } catch (e) {}
  return [];
}

export default function CitizenDashboard({ citizen, onSignOut }) {
  const [view, setView] = useState('home');
  const [showComplaintForm, setShowComplaintForm] = useState(false);
  const [complaintMsg, setComplaintMsg] = useState('');

  const officers = useMemo(() => loadOfficers(), []);
  const outages = useMemo(() => loadOutages(), []);

  const assignedOfficer = officers.find(o => (o.substation === citizen?.substation && o.feeder === citizen?.feeder)) || officers.find(o => o.substation === citizen?.substation) || null;

  const filteredOutages = outages.filter(o => o.substation === citizen?.substation && o.feeder === citizen?.feeder);

  // profile edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(citizen?.name || '');
  const [editEmail, setEditEmail] = useState(citizen?.email || '');
  const [editSub, setEditSub] = useState(citizen?.subdivision || '');
  const [editSection, setEditSection] = useState(citizen?.section || '');
  const [editFeeder, setEditFeeder] = useState(citizen?.feeder || '');

  function loadComplaints() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem('powertrack_complaints_v1');
        return raw ? JSON.parse(raw) : [];
      }
    } catch (e) {}
    return [];
  }

  function saveComplaint(obj) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const list = loadComplaints();
        list.unshift(obj);
        window.localStorage.setItem('powertrack_complaints_v1', JSON.stringify(list));
      }
    } catch (e) {}
  }

  return (
    <View style={styles.app}>
      <View style={styles.sidebar}>
        <View style={styles.logoRow}>
          <View style={styles.logoBox}><Text style={styles.logoIcon}>⚡</Text></View>
          <Text style={styles.logoText}>POWERTRACK</Text>
        </View>
        <Pressable style={styles.sideItem} onPress={() => setView('home')}><Text style={styles.sideText}>Home</Text></Pressable>
        <Pressable style={[styles.sideItem, view === 'outages' && styles.active]} onPress={() => setView('outages')}><Text style={view === 'outages' ? styles.sideTextActive : styles.sideText}>Check Outages</Text></Pressable>
        <Pressable style={[styles.sideItem, view === 'complaint' && styles.active]} onPress={() => setView('complaint')}><Text style={view === 'complaint' ? styles.sideTextActive : styles.sideText}>Send Complaint</Text></Pressable>
        <Pressable style={[styles.sideItem, view === 'profile' && styles.active]} onPress={() => setView('profile')}><Text style={view === 'profile' ? styles.sideTextActive : styles.sideText}>Profile</Text></Pressable>
        <Pressable style={styles.logout} onPress={() => { onSignOut && onSignOut(); }}><Text style={styles.logoutText}>Sign Out</Text></Pressable>
      </View>

      <View style={styles.content}>
        {view === 'home' && (
          <ScrollView>
            <Text style={styles.h1}>Welcome, {citizen?.name || 'Citizen'}</Text>
            <Text style={styles.p}>Showing outages and support for your feeder: {citizen?.feeder} · {citizen?.substation}</Text>

            <View style={styles.assignedCard}>
              <Text style={styles.assignedTitle}>Assigned Officer</Text>
              {assignedOfficer ? (
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.assignedName}>{assignedOfficer.name}</Text>
                  <Text style={styles.assignedPhone}>{assignedOfficer.phone}</Text>
                  <Text style={styles.assignedMeta}>Officer for {assignedOfficer.feeder} · {assignedOfficer.substation}</Text>
                  <View style={{ flexDirection: 'row', marginTop: 10, gap: 8 }}>
                    <Pressable style={styles.contactBtn} onPress={() => alert(`Call ${assignedOfficer.phone}`)}><Text style={styles.contactBtnText}>Call Officer</Text></Pressable>
                    <Pressable style={styles.contactOutline} onPress={() => alert('Message sent to officer')}><Text style={styles.contactOutlineText}>Message</Text></Pressable>
                  </View>
                </View>
              ) : (
                <Text style={styles.descText}>No officer assigned for your substation yet. We will notify you when one is assigned.</Text>
              )}
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{filteredOutages.length}</Text>
                <Text style={styles.statLabel}>Active Outages (your feeder)</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{filteredOutages.length > 0 ? 'Open' : 'None'}</Text>
                <Text style={styles.statLabel}>Status</Text>
              </View>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.cardTitle}>What to do during an outage</Text>
              <Text style={styles.descText}>- Stay away from fallen lines and report hazards to the officer above.</Text>
              <Text style={styles.descText}>- Note the time and any visible damage; it helps crews diagnose faster.</Text>
              <Text style={styles.descText}>- Use the "Send Complaint" button to report persistent issues or request updates.</Text>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.cardTitle}>About POWERTRACK</Text>
              <Text style={styles.descText}>POWERTRACK helps citizens view outages for their feeder and contact the assigned electrical officer quickly. Data shown comes from officer reports and admin-managed assignments.</Text>
              <Text style={[styles.descText, { marginTop: 8 }]}>App version: 0.1 · Support: 1800-XXX-XXX</Text>
            </View>
          </ScrollView>
        )}

        {view === 'outages' && (
          <ScrollView>
            <Text style={styles.h1}>Outages</Text>
            <Text style={styles.sub}>Showing outages for {citizen?.feeder} · {citizen?.substation}</Text>
            {filteredOutages.length === 0 && <View style={styles.emptyState}><Text style={{ color: '#9aa4ab' }}>No active outages for your feeder.</Text></View>}
            {filteredOutages.map((o, i) => (
              <View key={i} style={styles.outageCard}><View style={styles.leftIcon}><Text>⚠️</Text></View><View><Text style={styles.outageTitle}>{o.title || 'Outage'}</Text><Text style={styles.outageSub}>{o.note || ''}</Text></View></View>
            ))}
          </ScrollView>
        )}

        {view === 'complaint' && (
          <ScrollView>
            <Text style={styles.h1}>Send Complaint</Text>
            <View style={styles.infoCard}><Text style={styles.descText}>Submit a complaint and it will be recorded for the assigned officer to review.</Text></View>

            {!showComplaintForm && (
              <View style={{ marginTop: 12 }}>
                <Pressable style={styles.addBtn} onPress={() => setShowComplaintForm(true)}><Text style={styles.addText}>Open Complaint Form</Text></Pressable>
              </View>
            )}

            {showComplaintForm && (
              <View style={[styles.addCard, { marginTop: 12 }]}>
                <Text style={styles.cardTitle}>Complaint Details</Text>
                <Text style={styles.label}>Name</Text>
                <Text style={styles.field}>{citizen?.name}</Text>

                <Text style={[styles.label, { marginTop: 8 }]}>Feeder</Text>
                <Text style={styles.field}>{citizen?.feeder}</Text>

                <Text style={[styles.label, { marginTop: 8 }]}>Substation</Text>
                <Text style={styles.field}>{citizen?.substation}</Text>

                <Text style={[styles.label, { marginTop: 8 }]}>Complaint</Text>
                <TextInput value={complaintMsg} onChangeText={setComplaintMsg} placeholder="Describe the issue / location" placeholderTextColor="#667" style={[styles.input, { backgroundColor: '#0f1112', color: '#fff' }]} multiline numberOfLines={4} />

                <View style={{ flexDirection: 'row', marginTop: 10, gap: 8 }}>
                  <Pressable style={styles.submitBtn} onPress={() => {
                    if (!complaintMsg.trim()) { alert('Please enter complaint details'); return; }
                    const obj = { id: Date.now(), name: citizen?.name || '', phone: citizen?.phone || '', subdivision: citizen?.subdivision || '', section: citizen?.section || '', feeder: citizen?.feeder || '', substation: citizen?.substation || '', message: complaintMsg.trim(), officerPhone: assignedOfficer?.phone || '', createdAt: new Date().toISOString() };
                    saveComplaint(obj);
                    alert('Complaint submitted');
                    setComplaintMsg('');
                    setShowComplaintForm(false);
                    setView('home');
                  }}><Text style={{ color: '#fff' }}>Submit</Text></Pressable>
                  <Pressable style={styles.contactOutline} onPress={() => { setShowComplaintForm(false); setComplaintMsg(''); }}><Text style={styles.contactOutlineText}>Cancel</Text></Pressable>
                </View>
              </View>
            )}
          </ScrollView>
        )}

        {view === 'profile' && (
          <ScrollView>
            <Text style={styles.h1}>Profile</Text>
            <View style={styles.profileCard}>
              <View style={styles.profileHeader}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{(editName||'C').slice(0,1).toUpperCase()}</Text></View>
                <View style={{ marginLeft: 12 }}>
                  <Text style={styles.profileName}>{editName || ''}</Text>
                  <Text style={styles.profileRole}>Customer</Text>
                </View>
              </View>

              <Text style={styles.gridLabel}>Phone</Text>
              <Text style={styles.gridValue}>{citizen?.phone}</Text>

              <Text style={[styles.gridLabel, { marginTop: 10 }]}>Email</Text>
              {isEditing ? (
                <TextInput value={editEmail} onChangeText={setEditEmail} placeholder="Email" placeholderTextColor="#667" style={styles.input} />
              ) : (
                <Text style={styles.gridValue}>{citizen?.email || '—'}</Text>
              )}

              <Text style={[styles.gridLabel, { marginTop: 10 }]}>Subdivision</Text>
              {isEditing ? (
                <Pressable style={styles.dropdown} onPress={() => { /* noop - keep simple */ }}><Text style={styles.selectedText}>{editSub || 'Select subdivision'}</Text></Pressable>
              ) : (
                <Text style={styles.gridValue}>{citizen?.subdivision}</Text>
              )}

              <Text style={[styles.gridLabel, { marginTop: 10 }]}>Section</Text>
              {isEditing ? (
                <Pressable style={styles.dropdown} onPress={() => { /* noop */ }}><Text style={styles.selectedText}>{editSection || 'Select section'}</Text></Pressable>
              ) : (
                <Text style={styles.gridValue}>{citizen?.section}</Text>
              )}

              <Text style={[styles.gridLabel, { marginTop: 10 }]}>Feeder</Text>
              {isEditing ? (
                <Pressable style={styles.dropdown} onPress={() => { /* noop */ }}><Text style={styles.selectedText}>{editFeeder || 'Select feeder'}</Text></Pressable>
              ) : (
                <Text style={styles.gridValue}>{citizen?.feeder}</Text>
              )}

              <Text style={[styles.gridLabel, { marginTop: 10 }]}>Substation</Text>
              <Text style={styles.gridValue}>{getSubstation(editSub || citizen?.subdivision, editSection || citizen?.section, editFeeder || citizen?.feeder) || citizen?.substation || '—'}</Text>

              {assignedOfficer && (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.gridLabel}>Assigned Officer</Text>
                  <Text style={styles.gridValue}>{assignedOfficer.name} · {assignedOfficer.phone}</Text>
                </View>
              )}

              <View style={{ marginTop: 14, flexDirection: 'row', gap: 8 }}>
                {!isEditing ? (
                  <Pressable style={styles.createBtn} onPress={() => setIsEditing(true)}><Text style={styles.createText}>Edit</Text></Pressable>
                ) : (
                  <>
                    <Pressable style={styles.createBtn} onPress={() => {
                      // save changes
                      try {
                        const raw = typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem('powertrack_citizens_v1') : null;
                        const list = raw ? JSON.parse(raw) : [];
                        const updated = list.map(c => {
                          if (c.phone === citizen?.phone) {
                            const substation = getSubstation(editSub || c.subdivision, editSection || c.section, editFeeder || c.feeder) || c.substation || '';
                            return { ...c, name: editName || c.name, email: editEmail || c.email, subdivision: editSub || c.subdivision, section: editSection || c.section, feeder: editFeeder || c.feeder, substation };
                          }
                          return c;
                        });
                        if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem('powertrack_citizens_v1', JSON.stringify(updated));
                        setIsEditing(false);
                        alert('Profile updated');
                      } catch (e) { alert('Failed to save'); }
                    }}><Text style={styles.createText}>Save</Text></Pressable>
                    <Pressable style={styles.deleteBtn} onPress={() => {
                      // cancel edits
                      setEditName(citizen?.name || ''); setEditEmail(citizen?.email || ''); setEditSub(citizen?.subdivision || ''); setEditSection(citizen?.section || ''); setEditFeeder(citizen?.feeder || ''); setIsEditing(false);
                    }}><Text style={styles.deleteText}>Cancel</Text></Pressable>
                  </>
                )}
              </View>
            </View>
          </ScrollView>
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
  cardTitle: { fontWeight: '800', marginBottom: 10, color: '#111827' },
  assignedCard: { backgroundColor: '#121314', padding: 16, borderRadius: 10, marginTop: 12, borderWidth: 1, borderColor: '#222' },
  assignedTitle: { color: '#ffbf00', fontWeight: '800' },
  assignedName: { color: '#fff', fontSize: 18, fontWeight: '800', marginTop: 6 },
  assignedPhone: { color: '#c7d0d6', marginTop: 4 },
  assignedMeta: { color: '#9aa4ab', marginTop: 6 },
  contactBtn: { backgroundColor: '#ffbf00', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  contactBtnText: { color: '#000', fontWeight: '700' },
  contactOutline: { borderWidth: 1, borderColor: '#ffbf00', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8 },
  contactOutlineText: { color: '#ffbf00', fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statCard: { flex: 1, backgroundColor: '#0f1112', padding: 12, borderRadius: 8, alignItems: 'center' },
  statNumber: { color: '#fff', fontSize: 20, fontWeight: '800' },
  statLabel: { color: '#9aa4ab', marginTop: 6, textAlign: 'center' },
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
  closeBtn: { backgroundColor: '#ffbf00', padding: 8, borderRadius: 6, alignItems: 'center' },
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
  infoCard: { backgroundColor: '#161719', padding: 12, borderRadius: 10, marginTop: 12 },
  descText: { color: '#c7d0d6' },
  emptyState: { marginTop: 24, alignItems: 'center' }
});

/* removed ChangePasswordSection per updated UX: profile is read-only until Edit is clicked */
