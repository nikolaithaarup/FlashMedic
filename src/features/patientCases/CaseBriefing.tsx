import { firstImpression } from './firstImpression';
import React, { useEffect, useMemo, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ColorTokens as C, Radii } from '../../../constants/theme';
import type { PatientCase } from './caseEngine';
import { casePlayback, clipFor } from './caseRecording';
import { segmentLabel, type CaseSegment } from './caseJourney';

type AudioProps = { segment?: CaseSegment; enabled: boolean; toggle: () => void };

export function CaseSound({ segment, enabled, toggle }: AudioProps) {
  const [status, setStatus] = useState<'playing' | 'idle' | 'error'>('idle');
  const url = Platform.OS === 'web' ? clipFor(segment) : undefined;
  const player = useMemo(() => casePlayback((src) => new Audio(src), setStatus), []);
  const id = segment?.id;
  const optional = segment?.kind === 'debrief';
  useEffect(() => {
    setStatus('idle');
    if (!enabled || !url) return;
    if (!optional) player.play(url);
    const stop = () => {
      player.stop();
      setStatus('idle');
    };
    const sub = AppState.addEventListener('change', (next) => {
      if (next !== 'active') stop();
    });
    const hide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', stop);
    return () => {
      player.stop();
      sub.remove();
      window.removeEventListener('pagehide', stop);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [enabled, url, id, optional, player]);
  if (!segment) return null;
  return (
    <View style={s.sound}>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: enabled }}
        accessibilityLabel="Oplæsning"
        onPress={() => {
          player.stop();
          toggle();
        }}
        style={s.control}
      >
        <Feather name={enabled ? 'volume-2' : 'volume-x'} color={C.accent.focus} size={19} />
        <Text style={s.muted}>{enabled ? 'Lyd til' : 'Lyd fra'}</Text>
      </Pressable>
      {enabled && (
        <Pressable
          accessibilityRole="button"
          disabled={!url}
          accessibilityState={{ disabled: !url }}
          style={[s.control, !url && { opacity: 0.55 }]}
          accessibilityLabel="Afspil igen"
          onPress={() => {
            if (url) player.play(url);
          }}
        >
          <Feather name="rotate-ccw" color={C.accent.focus} size={17} />
          <Text style={s.muted}>{optional && status === 'idle' ? 'Afspil' : 'Gentag'}</Text>
        </Pressable>
      )}
      {enabled && (!url || status === 'error') && (
        <Text accessibilityLiveRegion="polite" style={s.muted}>
          {url ? 'Lyd utilgængelig' : 'Ingen optagelse'}
        </Text>
      )}
    </View>
  );
}

type Props = { item: PatientCase; current: CaseSegment; history: CaseSegment[]; onNext: () => void };
export function CaseBriefing({ item, current, history, onNext }: Props) {
  const first = current.kind === 'dispatch';
  return (
    <View style={s.brief} testID="case-briefing">
      <View style={s.rail}>
        {(item.dispatch ? ['Melding', 'Ankomst', 'Undersøgelse'] : ['Opgave', 'Øvelse']).map((label, i) => {
          const active = i === (item.dispatch && !first ? 1 : 0);
          return (
            <React.Fragment key={label}>
              {i > 0 && <View style={s.rule} />}
              <Text style={[s.muted, active && s.highlight]}>{label}</Text>
            </React.Fragment>
          );
        })}
      </View>
      <View style={s.message}>
        <View style={s.row}>
          <Feather
            name={first ? 'radio' : item.dispatch ? 'map-pin' : 'clipboard'}
            color={C.accent.focus}
            size={20}
          />
          <Text style={s.highlight}>{segmentLabel(item, current).toLocaleUpperCase('da-DK')}</Text>
        </View>
        <Text accessibilityRole="header" style={s.headline}>
          {item.title}
        </Text>
        <Text accessibilityLiveRegion="polite" style={s.scene}>
          {current.text}
        </Text>
      </View>
      {!first && firstImpression(item) && (
        <View style={s.previous}>
          <Text style={s.highlight}>Sig det til din makker</Text>
          <Text style={s.body}>{firstImpression(item)}</Text>
        </View>
      )}
      {!!history.length && (
        <View style={s.previous}>
          <Text style={s.muted}>Melding</Text>
          <Text style={s.body}>{history[0].text}</Text>
        </View>
      )}
      <Pressable
        testID="brief-next"
        accessibilityRole="button"
        style={({ pressed }) => [s.next, pressed && { opacity: 0.82 }]}
        onPress={onNext}
      >
        <Text style={s.button}>
          {first ? 'Gå til ankomst' : item.dispatch ? 'Undersøg patienten' : 'Start øvelsen'}
        </Text>
        <Feather name="arrow-right" size={18} color={C.background.base} />
      </Pressable>
      <Text style={s.muted}>
        {item.difficulty} · {item.steps.length} opgaver
      </Text>
      <Text style={s.note}>
        {item.dispatch
          ? first
            ? 'Du styrer tempoet. Dine svar ændrer ikke det planlagte forløb.'
            : 'Det mundtlige svar giver ingen point. Der optages ikke lyd.'
          : 'Fiktiv øvelse. Følg altid lokale instrukser i praksis.'}
      </Text>
    </View>
  );
}

export function PriorFindings({ item, history }: { item: PatientCase; history: CaseSegment[] }) {
  return (
    <View style={s.log}>
      {history.map((segment) => (
        <View style={s.entry} key={segment.id}>
          <Text style={s.highlight}>
            {segmentLabel(item, segment)}
            {segment.kind === 'update' ? ' · ' + (segment.after + 1) : ''}
          </Text>
          <Text style={s.body}>{segment.text}</Text>
        </View>
      ))}
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  sound: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', maxWidth: 215 },
  control: { flexDirection: 'row', minHeight: 44, alignItems: 'center', gap: 6 },
  brief: { width: '100%', maxWidth: 620, alignSelf: 'center', gap: 15, paddingTop: 12 },
  rail: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  rule: { height: 1, backgroundColor: C.border.default, flex: 1 },
  message: {
    backgroundColor: C.surface.tool,
    borderWidth: 1,
    borderColor: C.border.default,
    borderRadius: Radii.md,
    padding: 20,
    gap: 12,
  },
  headline: { fontSize: 24, lineHeight: 30, fontWeight: '700', color: C.text.primary },
  scene: { fontSize: 18, lineHeight: 27, color: C.text.primary },
  body: { fontSize: 15, lineHeight: 22, color: C.text.primary },
  muted: { fontSize: 13, lineHeight: 18, color: C.text.secondary, flexShrink: 1 },
  highlight: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: C.accent.focus, letterSpacing: 0.4 },
  next: {
    minHeight: 50,
    backgroundColor: C.accent.focus,
    borderRadius: Radii.md,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: { fontSize: 16, fontWeight: '700', color: C.background.base },
  note: { fontSize: 13, lineHeight: 19, color: C.text.secondary },
  previous: { paddingLeft: 14, borderLeftWidth: 2, borderLeftColor: C.border.default, gap: 5 },
  log: { gap: 10, paddingBottom: 8 },
  entry: { borderLeftColor: C.border.default, borderLeftWidth: 2, paddingLeft: 12, gap: 4 },
});
