/**
 * PreEventScreen — companion-mode wizard for building a personalized "pre-event
 * protocol" (event type -> time available -> mood -> generated step chain), then
 * launches the chain via preEventChain.ts and shows a completion screen on return.
 */
import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import MoodFaces from '@/src/components/MoodFaces';
import {
  EVENT_TYPE_LABELS,
  PRE_EVENT_AFFIRMATIONS,
  PRE_EVENT_COMPLETION_LINES,
  moodLabelFromScore,
} from '@/src/constants/preEvent';
import { colors, radius, spacing } from '@/src/constants/theme';
import {
  buildProtocolSteps,
  navigateToCurrentProtocolStep,
  type PreEventPayload,
  type ProtocolStepEnc,
} from '@/src/utils/preEventChain';

type EventId = 'exam' | 'interview' | 'presentation' | 'hard_conversation' | 'first_date' | 'other';

const TIME_OPTIONS: { minutes: number; label: string; desc: string }[] = [
  { minutes: 2, label: '2 minutes', desc: 'Quick reset · breathing only' },
  { minutes: 5, label: '5 minutes', desc: 'Breathe + ground + affirmation' },
  { minutes: 10, label: '10 minutes', desc: 'Full protocol · deep prep' },
];

const EVENT_OPTIONS: { id: EventId; label: string }[] = [
  { id: 'exam', label: 'Exam' },
  { id: 'interview', label: 'Interview' },
  { id: 'presentation', label: 'Presentation' },
  { id: 'hard_conversation', label: 'Hard conversation' },
  { id: 'first_date', label: 'First date' },
  { id: 'other', label: 'Other' },
];

interface ProgressDotsProps {
  active: number;
}

/** Step indicator dots for the pre-event wizard. */
function ProgressDots({ active }: ProgressDotsProps): React.JSX.Element {
  return (
    <View style={styles.dotsRow}>
      {[0, 1, 2, 3].map((i) => {
        const stepNum = i + 1;
        const isActive = active === stepNum;
        const isDone = active > stepNum;
        return (
          <View
            key={i}
            style={[
              styles.dot,
              isActive && styles.dotActive,
              isDone && styles.dotDone,
              !isActive && !isDone && styles.dotInactive,
            ]}
          />
        );
      })}
    </View>
  );
}

interface EventIconProps {
  id: EventId;
  selected: boolean;
}

/** Icon for each event type option. */
function EventIcon({ id, selected }: EventIconProps): React.JSX.Element {
  const stroke = selected ? colors.companionAccent : colors.companionText;
  const sw = 1.6;
  switch (id) {
    case 'exam':
      return (
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 19l7-7 3 3-7 7-3-3zM18 13l-6.5 6.5M12 19l-4-11 11 4-3 3-4-4z"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'interview':
      return (
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20 7h-9M14 11h9M9 7v13l-4-2V9l4-2z"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'presentation':
      return (
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
          <Path
            d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM21 12h-4"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'hard_conversation':
      return (
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
          <Path
            d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8z"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'first_date':
      return (
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
          <Path
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-8.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case 'other':
    default:
      return (
        <Svg width={28} height={28} viewBox="0 0 24 24" fill="none">
          <Circle cx={12} cy={12} r={9} stroke={stroke} strokeWidth={sw} />
          <Path d="M12 7v5l3 2" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </Svg>
      );
  }
}

/** Back chevron in the wizard header. */
function ChevronBack(): React.JSX.Element {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18l-6-6 6-6" stroke={colors.companionText} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Large checkmark on the protocol completion step. */
function CompletionCheck(): React.JSX.Element {
  return (
    <Svg width={72} height={72} viewBox="0 0 72 72" fill="none">
      <Circle cx={36} cy={36} r={34} stroke={colors.accentBorder} strokeWidth={2} fill={colors.accent12} />
      <Path
        d="M22 37l10 10 18-22"
        stroke={colors.accent}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Multi-step pre-event wizard: 1) event type, 2) time available, 3) mood, 4) protocol preview, 5) completion. */
export default function PreEventScreen(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ completion?: string; eventType?: string }>();

  const [step, setStep] = React.useState<number>(1); // wizard step 1-5 (5 = completion, reached only via deep-link)
  const [eventType, setEventType] = React.useState<EventId | null>(null);
  const [timeAvailable, setTimeAvailable] = React.useState<number | null>(null); // minutes selected in step 2
  const [currentMood, setCurrentMood] = React.useState<number | null>(null); // 1-5 mood score selected in step 3

  // Deep-link into completion step when returning from protocol.
  React.useEffect(() => {
    const c = typeof params.completion === 'string' ? params.completion : params.completion?.[0];
    const et = typeof params.eventType === 'string' ? params.eventType : params.eventType?.[0];
    if (c === '1' && et) {
      setStep(5);
      setEventType(et as EventId);
    }
  }, [params.completion, params.eventType]);

  // Generated chain of protocol steps (breathing/grounding/affirmation/intention), adjusted for mood.
  const protocolSteps = React.useMemo((): ProtocolStepEnc[] => {
    if (timeAvailable === null || currentMood === null) return [];
    return buildProtocolSteps(timeAvailable, currentMood);
  }, [timeAvailable, currentMood]);

  const goBackHeader = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step <= 1) router.back();
    else setStep((s) => s - 1);
  };

  const onSelectEvent = async (id: EventId) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEventType(id);
  };

  const onSelectTime = async (m: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeAvailable(m);
  };

  const onSelectMood = async (score: number) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentMood(score);
  };

  const startProtocol = async () => {
    if (!eventType || timeAvailable === null || currentMood === null || protocolSteps.length === 0) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // Kick off the chain at index 0; each subsequent screen calls advancePreEventProtocol
    // (see src/utils/preEventChain.ts) to move to the next step or back here on completion.
    const payload: PreEventPayload = {
      steps: protocolSteps,
      i: 0,
      eventType,
    };
    navigateToCurrentProtocolStep(router, payload);
  };

  const restartFlow = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setStep(1);
    setEventType(null);
    setTimeAvailable(null);
    setCurrentMood(null);
    router.replace('/pre-event');
  };

  const finishToHome = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace('/(tabs)/index');
  };

  const routeEt =
    typeof params.eventType === 'string' ? params.eventType : params.eventType?.[0];
  // Falls back to the eventType route param when the wizard state was reset (e.g. fresh mount after deep-link).
  const resolvedEventId = (eventType ?? routeEt ?? 'other') as EventId;
  const etKey = resolvedEventId;
  const affirm = PRE_EVENT_AFFIRMATIONS[etKey] ?? PRE_EVENT_AFFIRMATIONS.other;
  const completionLine = PRE_EVENT_COMPLETION_LINES[etKey] ?? PRE_EVENT_COMPLETION_LINES.other;
  const eventLabel = EVENT_TYPE_LABELS[etKey] ?? EVENT_TYPE_LABELS.other;
  const moodLabel = moodLabelFromScore(currentMood);

  if (step === 5 && (eventType || routeEt)) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.completionScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.completionInner}>
            <CompletionCheck />
            <Text style={styles.completionTitle}>You&apos;re ready.</Text>
            <Text style={styles.completionSub}>{completionLine}</Text>
            <View style={styles.quoteCard}>
              <Text style={styles.quoteItalic}>{affirm}</Text>
            </View>
            <TouchableOpacity activeOpacity={0.85} style={styles.ctaPrimary} onPress={finishToHome}>
              <Text style={styles.ctaPrimaryText}>Go get it →</Text>
            </TouchableOpacity>
            <TouchableOpacity activeOpacity={0.85} style={styles.ctaSecondary} onPress={restartFlow}>
              <Text style={styles.ctaSecondaryText}>Do it again</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {step <= 3 ? (
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={goBackHeader} style={styles.backHit} hitSlop={12} accessibilityRole="button">
              <ChevronBack />
            </TouchableOpacity>
            <ProgressDots active={step} />
            <View style={styles.headerSpacer} />
          </View>
        ) : (
          <View style={styles.headerRowCenter}>
            <ProgressDots active={step} />
          </View>
        )}

        {step === 1 ? (
          <>
            <Text style={styles.title}>What&apos;s coming up?</Text>
            <Text style={styles.subtitle}>We&apos;ll build your prep around it.</Text>
            <View style={styles.grid}>
              {EVENT_OPTIONS.map((item) => {
                const selected = eventType === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.85}
                    onPress={() => onSelectEvent(item.id)}
                    style={[styles.eventCard, selected && styles.eventCardSelected]}
                  >
                    <EventIcon id={item.id} selected={selected} />
                    <Text style={[styles.eventLabel, selected && styles.eventLabelSelected]}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.ctaPrimary, !eventType && styles.ctaDisabled]}
              disabled={!eventType}
              onPress={async () => {
                if (!eventType) return;
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setStep(2);
              }}
            >
              <Text style={styles.ctaPrimaryText}>Continue →</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={styles.title}>How long do you have?</Text>
            <Text style={styles.subtitle}>We&apos;ll fit your prep into the time.</Text>
            <View style={styles.timeStack}>
              {TIME_OPTIONS.map((opt) => {
                const selected = timeAvailable === opt.minutes;
                return (
                  <TouchableOpacity
                    key={opt.minutes}
                    activeOpacity={0.85}
                    onPress={() => onSelectTime(opt.minutes)}
                    style={[styles.timeCard, selected && styles.timeCardSelected]}
                  >
                    <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                      {selected ? <View style={styles.radioInner} /> : null}
                    </View>
                    <View style={styles.timeTextCol}>
                      <Text style={styles.timeLabel}>{opt.label}</Text>
                      <Text style={styles.timeDesc}>{opt.desc}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.ctaPrimary, timeAvailable === null && styles.ctaDisabled]}
              disabled={timeAvailable === null}
              onPress={async () => {
                if (timeAvailable === null) return;
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setStep(3);
              }}
            >
              <Text style={styles.ctaPrimaryText}>Continue →</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text style={styles.title}>How are you feeling right now?</Text>
            <Text style={styles.subtitle}>We&apos;ll adjust your protocol.</Text>
            <View style={styles.moodWrap}>
              <MoodFaces activeScore={currentMood} onSelect={onSelectMood} />
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.ctaPrimary, currentMood === null && styles.ctaDisabled]}
              disabled={currentMood === null}
              onPress={async () => {
                if (currentMood === null) return;
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                setStep(4);
              }}
            >
              <Text style={styles.ctaPrimaryText}>Build my protocol →</Text>
            </TouchableOpacity>
          </>
        ) : null}

        {step === 4 ? (
          <>
            <Text style={styles.title}>Your {timeAvailable}-min prep</Text>
            <Text style={styles.subtitle}>
              Built for your {eventLabel} · {moodLabel}
            </Text>
            <View style={styles.protocolList}>
              {protocolSteps.map((s, idx) => (
                <View key={`${s.name}-${idx}`} style={styles.stepCard}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{idx + 1}</Text>
                  </View>
                  <View style={styles.stepMid}>
                    <Text style={styles.stepName}>{s.name}</Text>
                    <Text style={styles.stepDur}>{s.dur}</Text>
                  </View>
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{s.cat}</Text>
                  </View>
                </View>
              ))}
            </View>
            <TouchableOpacity activeOpacity={0.85} style={styles.ctaPrimary} onPress={startProtocol}>
              <Text style={styles.ctaPrimaryText}>Start protocol →</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.companionBg },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, paddingTop: 8, gap: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerRowCenter: { alignItems: 'center', marginBottom: 8 },
  backHit: { padding: 4 },
  headerSpacer: { width: 28 },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 3, borderRadius: 2, backgroundColor: colors.progressInactive },
  dotActive: { width: 24, backgroundColor: colors.accent },
  dotDone: { width: 8, backgroundColor: colors.progressDone },
  dotInactive: { width: 8 },
  title: {
    color: colors.companionText,
    fontSize: 22,
    fontWeight: '600',
    marginTop: 8,
  },
  subtitle: {
    color: colors.companionTextMuted,
    fontSize: 11,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
    marginTop: 8,
  },
  eventCard: {
    width: '48%',
    backgroundColor: colors.companionBgCard,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 8,
  },
  eventCardSelected: {
    backgroundColor: colors.accentSelectionBg,
    borderWidth: 0.5,
    borderColor: colors.accentSelectionBorder,
  },
  eventLabel: {
    color: colors.companionText,
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  eventLabelSelected: { color: colors.companionAccent },
  timeStack: { gap: 10, marginTop: 8 },
  timeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.companionBgCard,
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  timeCardSelected: {
    backgroundColor: colors.accent08,
    borderWidth: 0.5,
    borderColor: colors.accentSelectionBorderSoft,
  },
  radioOuter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.radioRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: { borderColor: colors.accent },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.accent,
  },
  timeTextCol: { flex: 1 },
  timeLabel: { color: colors.companionText, fontSize: 11, fontWeight: '600' },
  timeDesc: { color: colors.companionTextMuted, fontSize: 9, marginTop: 2 },
  moodWrap: {
    minHeight: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 16,
  },
  protocolList: { gap: 10, marginTop: 8 },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.companionBgCard,
    borderRadius: 11,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  stepNum: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.accent15,
    borderWidth: 1,
    borderColor: colors.accent30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: colors.accent, fontSize: 9, fontWeight: '600' },
  stepMid: { flex: 1 },
  stepName: { color: colors.companionText, fontSize: 10, fontWeight: '600' },
  stepDur: { color: colors.durationMuted, fontSize: 8, marginTop: 2 },
  tag: {
    backgroundColor: colors.accent12,
    borderWidth: 1,
    borderColor: colors.accent30,
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  tagText: { color: colors.accent, fontSize: 9 },
  ctaPrimary: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  ctaPrimaryText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  ctaDisabled: { opacity: 0.4 },
  completionScroll: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 24 },
  completionInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    minHeight: 400,
  },
  completionTitle: { color: colors.companionText, fontSize: 20, fontWeight: '600', marginTop: 12 },
  completionSub: { color: colors.companionTextMuted, fontSize: 11, textAlign: 'center', paddingHorizontal: 12 },
  quoteCard: {
    backgroundColor: colors.companionBgCard,
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    width: '100%',
  },
  quoteItalic: {
    color: colors.quoteItalic,
    fontSize: 10,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 15,
  },
  ctaSecondary: {
    width: '100%',
    backgroundColor: colors.white06,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  ctaSecondaryText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 },
});
