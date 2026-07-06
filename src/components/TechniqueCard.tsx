/**
 * List row for a single breathing technique on the technique-selection screen.
 * Shows an icon, name, description, and a lock overlay for Pro-only techniques.
 */
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { BreathingTechnique } from '../constants/breathing';
import { colors } from '../constants/theme';
import {
  Icon478Breathing,
  Icon55Breathing,
  IconBoxBreathing,
  IconGenericTechnique,
  IconPhysiologicalSigh,
} from './icons/TechniqueIcons';

interface TechniqueCardProps {
  item: BreathingTechnique;
  locked: boolean; // true when the technique requires Pro and hasn't been unlocked
  onPress: () => void;
}

/** Maps a technique id to its icon component; falls back to a generic icon. */
function techniqueIcon(id: string, color: string): React.JSX.Element {
  switch (id) {
    case 'box':
      return <IconBoxBreathing color={color} />;
    case '478':
      return <Icon478Breathing color={color} />;
    case 'sigh':
      return <IconPhysiologicalSigh color={color} />;
    case '55':
      return <Icon55Breathing color={color} />;
    default:
      return <IconGenericTechnique color={color} />;
  }
}

export default function TechniqueCard({ item, locked, onPress }: TechniqueCardProps): React.JSX.Element {
  const accent = colors.companionAccent;
  return (
    <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={styles.card}>
      <View style={[styles.iconWrap, locked && styles.iconLocked]}>
        {/* Pro-only items always show a generic icon (real technique icon revealed after unlock) */}
        {item.pro ? <IconGenericTechnique color={accent} /> : techniqueIcon(item.id, accent)}
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.desc}>{item.description}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.companionBgCard,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.companionAccentBg,
    borderWidth: 0.5,
    borderColor: colors.companionAccentBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLocked: { opacity: 0.45 },
  textBlock: { flex: 1, minWidth: 0 },
  title: { fontSize: 10, fontWeight: '600', color: colors.companionText },
  desc: { fontSize: 7.5, color: 'rgba(0,0,0,0.35)', marginTop: 2 },
  chevron: { fontSize: 12, color: 'rgba(0,0,0,0.2)' },
});
