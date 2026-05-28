/** Caller passes `useRouter()` — structural typing only */
export interface ProtocolNavigation {
  push(href: { pathname: string; params?: Record<string, string | undefined> }): void;
  replace(href: { pathname: string; params?: Record<string, string | undefined> }): void;
}

/** Serialized for URL params */
export type ProtocolStepKind = 'b' | 'g' | 'a' | 'i';

export interface ProtocolStepEnc {
  kind: ProtocolStepKind;
  /** Breathing technique id when kind === 'b' */
  tid?: string;
  name: string;
  dur: string;
  cat: string;
  /** Target seconds for affirmation / intention */
  sec?: number;
}

export interface PreEventPayload {
  steps: ProtocolStepEnc[];
  i: number;
  eventType: string;
}

export function encodePreEventPayload(p: PreEventPayload): string {
  return encodeURIComponent(JSON.stringify(p));
}

export function decodePreEventPayload(raw: string | string[] | undefined): PreEventPayload | null {
  const s = Array.isArray(raw) ? raw[0] : raw;
  if (!s || typeof s !== 'string') return null;
  try {
    return JSON.parse(decodeURIComponent(s)) as PreEventPayload;
  } catch {
    return null;
  }
}

export function navigateToCurrentProtocolStep(router: ProtocolNavigation, payload: PreEventPayload): void {
  const step = payload.steps[payload.i];
  if (!step) return;
  const pe = encodePreEventPayload(payload);

  switch (step.kind) {
    case 'b':
      if (!step.tid) return;
      router.push({ pathname: '/session', params: { techniqueId: step.tid, pe } });
      break;
    case 'g':
      router.push({ pathname: '/grounding', params: { pe } });
      break;
    case 'a':
      router.push({ pathname: '/affirmation', params: { pe, eventType: payload.eventType } });
      break;
    case 'i':
      router.push({ pathname: '/intention', params: { pe } });
      break;
    default:
      break;
  }
}

/** Call when the current protocol screen has finished its step (session complete, grounding done, etc.). */
export function advancePreEventProtocol(router: ProtocolNavigation, payload: PreEventPayload): void {
  const nextI = payload.i + 1;
  if (nextI >= payload.steps.length) {
    router.replace({
      pathname: '/pre-event',
      params: { completion: '1', eventType: payload.eventType },
    });
    return;
  }
  navigateToCurrentProtocolStep(router, { ...payload, i: nextI });
}

export function baseProtocolSteps(timeAvailable: number): ProtocolStepEnc[] {
  switch (timeAvailable) {
    case 2:
      return [{ kind: 'b', tid: 'sigh', name: 'Physiological Sigh', dur: '60s', cat: 'Breath' }];
    case 5:
      return [
        { kind: 'b', tid: 'sigh', name: 'Physiological Sigh', dur: '60s', cat: 'Breath' },
        { kind: 'g', name: '5-4-3-2-1 Grounding', dur: '2min', cat: 'Ground' },
        { kind: 'a', name: 'Affirmation', dur: '90s', cat: 'Mind', sec: 90 },
      ];
    case 10:
      return [
        { kind: 'b', tid: 'box', name: 'Box Breathing', dur: '3min', cat: 'Breath' },
        { kind: 'g', name: '5-4-3-2-1 Grounding', dur: '3min', cat: 'Ground' },
        { kind: 'a', name: 'Affirmation', dur: '2min', cat: 'Mind', sec: 120 },
        { kind: 'i', name: 'Intention setting', dur: '2min', cat: 'Focus', sec: 120 },
      ];
    default:
      return [{ kind: 'b', tid: 'sigh', name: 'Physiological Sigh', dur: '60s', cat: 'Breath' }];
  }
}

export function applyMoodToFirstStep(steps: ProtocolStepEnc[], mood: number | null): ProtocolStepEnc[] {
  const m = mood ?? 3;
  const out = [...steps];
  if (out.length === 0) return out;
  if (m >= 1 && m <= 2) {
    out[0] = { kind: 'b', tid: 'sigh', name: 'Physiological Sigh', dur: '60s', cat: 'Breath' };
  } else if (m >= 4 && m <= 5) {
    out[0] = { kind: 'b', tid: 'box', name: 'Box Breathing', dur: '3min', cat: 'Breath' };
  }
  return out;
}

export function buildProtocolSteps(timeAvailable: number, mood: number | null): ProtocolStepEnc[] {
  return applyMoodToFirstStep(baseProtocolSteps(timeAvailable), mood);
}
