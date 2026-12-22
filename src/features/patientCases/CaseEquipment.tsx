import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ColorTokens as C, Radii } from '../../../constants/theme';
import SyringeExercise from '../drugCalc/SyringeExercise';
import { syringeSpec } from '../drugCalc/syringeGeometry';
import type { Step } from './caseEngine';

const strengths: Record<string, string> = {
  'target-dose-elev': '4 mg/ml',
  'target-dose-behandler': '4 mg/ml',
  'target-dose-paramediciner': '100 mikrogram/ml',
};
export function practiceStrength(id: string, s: Step) {
  if (id === 'drug-02' && s.id === 'q3' && s.kind === 'number') return '10 mg/ml';
  return s.id === 'volume' && (s.kind === 'number' || s.kind === 'model') ? strengths[id] : undefined;
}
export function PracticeSyringe({
  strength,
  volume,
  onChange,
  disabled,
}: {
  strength: string;
  volume: number;
  onChange: (volume: number) => void;
  disabled: boolean;
}) {
  const spec = syringeSpec(strength === '10 mg/ml' ? 1 : 5);
  return (
    <View style={styles.group}>
      <View
        style={styles.label}
        accessible
        accessibilityLabel={'Øvelsesampul. Styrke ' + strength + '. Kun til træning.'}
      >
        <Text style={styles.tag}>ØVELSESAMPUL</Text>
        <Text style={styles.strength}>{strength}</Text>
        <Text style={styles.caution}>Kun til træning</Text>
      </View>
      <SyringeExercise spec={spec} value={volume} onChange={onChange} disabled={disabled} />
      <Text style={styles.hint}>
        {spec.capacity} ml sprøjte · {spec.increment.toLocaleString('da-DK')} ml pr. lille streg
      </Text>
    </View>
  );
}
const styles = StyleSheet.create({
  group: { gap: 6 },
  label: {
    borderRadius: Radii.sm,
    alignSelf: 'center',
    paddingHorizontal: 26,
    paddingVertical: 9,
    backgroundColor: '#edf6f5',
    borderLeftWidth: 7,
    borderLeftColor: '#14b8a6',
  },
  tag: { fontWeight: '700', fontSize: 12, letterSpacing: 1, color: '#235455' },
  strength: { fontSize: 21, fontWeight: '800', color: '#11292b' },
  caution: { color: '#163c40', fontSize: 13 },
  hint: { fontSize: 13, lineHeight: 18, textAlign: 'center', color: C.text.secondary },
});
