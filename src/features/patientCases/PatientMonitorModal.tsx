import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  createTimeline,
  ecgAmplitude,
  getRhythm,
  pulseAmplitude,
  type RhythmId,
} from '../ekgTraining/game/rhythmModel';
import type { PriorMeasurement } from './caseJourney';
import { measuredRate, monitorReadings, monitorReadout, type MonitorField } from './patientMonitorModel';

const colors = { ecg: '#89ed72', spo: '#f3dc65', co2: '#dc98f2', bp: '#67d5f6', text: '#dce4e8' };
type Props = {
  previous?: PriorMeasurement[];
  vitals: Record<string, string>;
  rhythm?: RhythmId;
  seed: number;
  onClose: () => void;
};
type TraceProps = { rhythm?: RhythmId; seed: number; paused: boolean; pleth: boolean; breaths?: number };

function Traces({ rhythm, seed, paused, pleth, breaths }: TraceProps) {
  const traceHeight = 126 + (pleth ? 48 : 0) + (breaths ? 48 : 0);
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  useEffect(() => {
    elapsed.current = 0;
  }, [rhythm, seed, breaths]);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const def = rhythm ? getRhythm(rhythm) : undefined;
    let end = 185,
      trace = def ? createTimeline(def, seed, -18, end) : undefined;
    let frame = 0,
      previous = 0,
      lastPaint = -Infinity;
    const render = (now: number) => {
      if (previous && !paused) elapsed.current += Math.min(0.1, (now - previous) / 1000);
      previous = now;
      if (now - lastPaint >= 32) {
        lastPaint = now;
        const w = Math.max(1, canvas.clientWidth),
          h = traceHeight,
          dpr = Math.min(2, window.devicePixelRatio || 1);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#060908';
        ctx.fillRect(0, 0, w, h);
        const t = elapsed.current,
          start = t - 4.8;
        if (def && t + 8 >= end) {
          end = t + 185;
          trace = createTimeline(def, seed, -18, end);
        }
        const visible = trace
          ? {
              beats: trace.beats.filter((b) => b.time >= start - 1.2 && b.time <= t + 0.7),
              pTimes: trace.pTimes.filter((p) => p.time >= start - 0.2 && p.time <= t + 0.2),
            }
          : undefined;
        const lane = (
          top: number,
          laneHeight: number,
          label: string,
          color: string,
          fn?: (time: number) => number,
        ) => {
          ctx.strokeStyle = '#25322d';
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(0, top + laneHeight - 1);
          ctx.lineTo(w, top + laneHeight - 1);
          ctx.stroke();
          ctx.font = '10px sans-serif';
          ctx.fillStyle = color;
          ctx.fillText(label, 5, top + 12);
          if (!fn) {
            ctx.fillStyle = '#87938e';
            ctx.font = '11px sans-serif';
            ctx.fillText('Kurve ikke angivet', 5, top + laneHeight / 2);
            return;
          }
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, top + 15, w, laneHeight - 16);
          ctx.clip();
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.lineJoin = 'round';
          ctx.beginPath();
          const samples = Math.max(1200, Math.ceil(w * 4));
          for (let j = 0; j <= samples; j++) {
            const x = (j / samples) * w,
              v = fn(start + (j / samples) * 4.8);
            const y =
              top + 15 + (laneHeight - 16) * 0.64 - Math.max(-1, Math.min(1.3, v)) * (laneHeight - 16) * 0.42;
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();
        };
        lane(0, 126, 'EKG · II', colors.ecg, def && visible ? (x) => ecgAmplitude(x, visible, def) : undefined);
        if (pleth && def && visible)
          lane(126, 48, 'SpO₂ · pleth', colors.spo, (x) => pulseAmplitude(x, visible, def));
        if (breaths)
          lane(126 + (pleth ? 48 : 0), 48, 'CO₂ · kapnografi', colors.co2, (x) => {
            const phase = ((((x * breaths) / 60) % 1) + 1) % 1;
            return phase < 0.12
              ? 0
              : phase < 0.22
                ? (phase - 0.12) * 8
                : phase < 0.66
                  ? 0.8 + (phase - 0.22) * 0.2
                  : phase < 0.73
                    ? (0.73 - phase) * 12.6
                    : 0;
          });
      }
      if (!paused) frame = window.requestAnimationFrame(render);
    };
    frame = window.requestAnimationFrame(render);
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => {
            if (paused) {
              window.cancelAnimationFrame(frame);
              lastPaint = -Infinity;
              frame = window.requestAnimationFrame(render);
            }
          });
    observer?.observe(canvas);
    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [rhythm, seed, paused, pleth, breaths, traceHeight]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Syntetiske kurver; ikke diagnostiske målinger"
      style={{ width: '100%', height: traceHeight, display: 'block' }}
    />
  );
}

function Reading({
  field,
  label,
  value,
  color,
}: {
  field: MonitorField;
  label: string;
  value?: string;
  color: string;
}) {
  const readout = monitorReadout(field, value);
  return (
    <View
      style={s.reading}
      testID={'defi-reading-' + field}
      accessible
      accessibilityLabel={label + ': ' + (value ?? 'Ikke angivet')}
    >
      <View style={[s.band, { backgroundColor: color }]}>
        <Text style={s.label}>{label}</Text>
      </View>
      <View style={s.digits}>
        <Text style={[s.value, { color }, readout.primary.length > 5 && s.longValue]}>{readout.primary}</Text>
        {readout.secondary !== undefined && (
          <>
            <View style={[s.pressureLine, { backgroundColor: color }]} />
            <Text style={[s.value, { color }]}>{readout.secondary}</Text>
          </>
        )}
        {!!readout.unit && <Text style={[s.unit, { color }]}>{readout.unit}</Text>}
        {!!readout.qualifier && <Text style={[s.qualifier, { color }]}>{readout.qualifier}</Text>}
      </View>
    </View>
  );
}

export default function PatientMonitorModal({ vitals, previous, rhythm, seed, onClose }: Props) {
  const [paused, setPaused] = useState(
    () =>
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const { height } = useWindowDimensions();
  const [history, setHistory] = useState(false);
  const values = monitorReadings(vitals);
  const definition = rhythm ? getRhythm(rhythm) : undefined;
  const pleth = Boolean(
    definition?.pulse === 'assumed' &&
      measuredRate(values.pulse) &&
      values.saturation &&
      /^\d+(?:[.,]\d+)?\s*%$/.test(values.saturation),
  );
  const breaths =
    values.co2 && /^\d+(?:[.,]\d+)?\s*(mmHg|kPa)$/i.test(values.co2) ? measuredRate(values.respiration) : undefined;
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (active && v) setPaused(true);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) => {
      if (v) setPaused(true);
    });
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <View style={s.overlay}>
        {Platform.OS === 'web' && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
              pointerEvents: 'none',
            }}
          />
        )}
        <Pressable
          testID="patient-monitor-backdrop"
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
          style={StyleSheet.absoluteFillObject}
        />
        <View
          testID="patient-monitor-shell"
          style={[s.shell, { maxHeight: Math.max(180, height - 28) }]}
          accessibilityViewIsModal
        >
          <View style={s.header}>
            <Feather name="activity" size={20} color={colors.bp} />
            <Text style={s.title}>Patientmonitor</Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Luk Defi" style={s.action}>
              <Feather name="x" size={23} color={colors.text} />
            </Pressable>
          </View>
          <ScrollView bounces={false} contentContainerStyle={s.body}>
            <View style={s.screen}>
              <View style={s.top}>
                <Text style={s.caption}>FLASHMEDIC · SIMULATION</Text>
                <Text style={s.caption}>{paused ? 'STATISK' : 'CASE'}</Text>
              </View>
              {Platform.OS === 'web' ? (
                <Traces rhythm={rhythm} seed={seed} paused={paused} pleth={pleth} breaths={breaths} />
              ) : (
                <View style={s.nativeNote}>
                  <Text style={s.caption}>Animerede kurver vises i webappen.</Text>
                </View>
              )}
              <View style={s.bottom} testID="defi-reading-strip">
                <Reading field="pulse" label="Puls" value={values.pulse} color={colors.ecg} />
                <View style={s.pressureColumn}>
                  <Reading field="pressure" label="NIBP" value={values.pressure} color={colors.bp} />
                </View>
                <View style={s.respColumn}>
                  <Reading field="co2" label="EtCO₂" value={values.co2} color={colors.co2} />
                  <View style={s.rfLine}>
                    <Text style={[s.rfLabel, { color: colors.co2 }]}>RF</Text>
                    <Text
                      testID="defi-reading-respiration"
                      accessibilityLabel={'RF: ' + (values.respiration ?? 'Ikke angivet')}
                      style={[s.rfValue, { color: colors.co2 }]}
                    >
                      {monitorReadout('respiration', values.respiration).primary}
                    </Text>
                    <Text style={[s.unit, { color: colors.co2 }]}>
                      {monitorReadout('respiration', values.respiration).unit}
                    </Text>
                  </View>
                  {!!monitorReadout('respiration', values.respiration).qualifier && (
                    <Text style={[s.qualifier, { color: colors.co2 }]}>
                      {monitorReadout('respiration', values.respiration).qualifier}
                    </Text>
                  )}
                </View>
                <Reading field="saturation" label="SpO₂" value={values.saturation} color={colors.spo} />
              </View>
              {!!values.temperature && (
                <View style={s.temperature}>
                  <Text style={s.caption}>Temp</Text>
                  <Text testID="defi-reading-temperature" style={s.temperatureValue}>
                    {values.temperature}
                  </Text>
                </View>
              )}
            </View>
            {!!previous?.length && (
              <>
                <Pressable
                  onPress={() => setHistory((v) => !v)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: history }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44 }}
                >
                  <Feather name="clock" size={16} color={colors.bp} />
                  <Text style={s.title}>Tidligere målinger</Text>
                  <Feather name={history ? 'chevron-up' : 'chevron-down'} size={16} color={colors.bp} />
                </Pressable>
                {history &&
                  previous.map((m) => (
                    <View key={m.at} style={{ paddingVertical: 6, gap: 3 }}>
                      <Text style={s.caption}>{m.at === 0 ? 'Første måling' : 'Trin ' + (m.at + 1)}</Text>
                      <Text style={{ color: colors.text, fontSize: 15, lineHeight: 22 }}>
                        {m.values.map(([k, v]) => k + ' ' + v).join('   ·   ')}
                      </Text>
                    </View>
                  ))}
              </>
            )}
            <Text style={s.caption}>
              Seneste kendte værdier. En streg betyder, at målingen mangler. De simulerede kurver kan ikke bekræfte
              en puls.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5,10,15,.70)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  shell: {
    zIndex: 1,
    width: '100%',
    maxWidth: 680,
    backgroundColor: '#252c32',
    borderColor: '#4b555e',
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 14, paddingRight: 5 },
  title: { flex: 1, color: '#f2f6f7', fontSize: 16, fontWeight: '700' },
  action: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 10, gap: 10 },
  screen: {
    backgroundColor: '#060908',
    borderColor: '#50585d',
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', padding: 8, gap: 4 },
  caption: { fontSize: 11, lineHeight: 15, color: '#aeb9c1' },
  bottom: { flexDirection: 'row', alignItems: 'stretch', borderTopWidth: 1, borderColor: '#25322d' },
  reading: { flex: 1, minWidth: 0 },
  pressureColumn: { flex: 1.35, minWidth: 0, borderLeftWidth: 1, borderColor: '#25322d' },
  respColumn: { flex: 1.3, minWidth: 0, borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#25322d' },
  band: { paddingHorizontal: 3, paddingVertical: 3 },
  label: { fontSize: 10, fontWeight: '800', color: '#060908', textAlign: 'center' },
  digits: { paddingHorizontal: 3, paddingTop: 5, paddingBottom: 3, alignItems: 'center', gap: 1 },
  value: { fontSize: 28, lineHeight: 31, fontWeight: '800', fontVariant: ['tabular-nums'], textAlign: 'center' },
  longValue: { fontSize: 13, lineHeight: 17 },
  unit: { fontSize: 10, fontWeight: '600', textAlign: 'center' },
  qualifier: { fontSize: 10, lineHeight: 13, textAlign: 'center' },
  pressureLine: { height: 1, width: 30, opacity: 0.8 },
  rfLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 3,
    paddingHorizontal: 3,
    paddingBottom: 5,
  },
  rfLabel: { fontSize: 10, fontWeight: '700' },
  rfValue: { fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  temperature: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 7,
    padding: 7,
    borderTopWidth: 1,
    borderColor: '#25322d',
  },
  temperatureValue: { color: colors.text, fontSize: 13, fontWeight: '700' },
  nativeNote: { height: 126, justifyContent: 'center', padding: 8 },
});
