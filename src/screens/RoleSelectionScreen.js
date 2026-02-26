import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';

const roles = [
  { id: 'citizen', title: 'Citizen', subtitle: "Report issues & track complaints", icon: '👥' },
  { id: 'officer', title: 'Electrical Officer', subtitle: 'Manage & resolve electrical issues', icon: '⚡' },
  { id: 'admin', title: 'Admin', subtitle: 'Full system administration', icon: '🛡️' },
];

export default function RoleSelectionScreen({ onSelectRole }) {
  const [hovered, setHovered] = useState(null);

  return (
    <View style={styles.container}>
      <View style={styles.headerWrap}>
        <Text style={styles.heading}>Select Your Role</Text>
        <Text style={styles.subheading}>Choose how you'd like to use PowerTrack</Text>
      </View>

      <View style={styles.list}>
        {roles.map((r) => (
          <Pressable
            key={r.id}
            onPress={() => onSelectRole && onSelectRole(r.id)}
            onHoverIn={() => setHovered(r.id)}
            onHoverOut={() => setHovered(null)}
            style={({ pressed }) => [
              styles.card,
              hovered === r.id && styles.cardHover,
              pressed && styles.cardPressed,
            ]}
          >
            <View style={[styles.iconWrap, hovered === r.id && styles.iconWrapHover]}>
              <Text style={[styles.iconText, hovered === r.id && styles.iconTextHover]}>{r.icon}</Text>
            </View>

            <View style={styles.meta}>
              <Text style={styles.cardTitle}>{r.title}</Text>
              <Text style={styles.cardSubtitle}>{r.subtitle}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0c0d',
    alignItems: 'center',
    paddingTop: Platform.OS === 'web' ? 48 : 36,
  },
  headerWrap: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  heading: {
    color: '#ffbf00',
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  subheading: {
    color: '#8b98a6',
    fontSize: 16,
  },
  list: {
    width: '70%',
    maxWidth: 760,
    minWidth: 320,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 12,
    backgroundColor: '#161719',
    borderWidth: 1,
    borderColor: '#2b2e31',
    marginVertical: 8,
  },
  cardHover: {
    borderColor: '#ffbf00',
    backgroundColor: '#1b1c1d',
  },
  cardPressed: {
    opacity: 0.9,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#2b2e31',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  iconWrapHover: {
    backgroundColor: '#2f2200',
  },
  iconText: {
    fontSize: 22,
    color: '#ffdf80',
  },
  iconTextHover: {
    color: '#ffbf00',
  },
  meta: {
    flex: 1,
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: '#8b98a6',
    marginTop: 4,
  },
});
