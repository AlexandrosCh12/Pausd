/**
 * Design tokens: colors, spacing, radius, typography, and shared style presets.
 */

// ─── Colors ────────────────────────────────────────────────────────────────
// Naming convention: `crisis*` / `companion*` keys are scoped to their
// respective UI mode; unprefixed keys (textPrimary, accent, white05, etc.)
// are shared across the app or are older tokens predating the mode split.

export const colors = {
  crisisBg: '#0A0A0A',
  crisisText: '#FFFFFF',
  crisisTextMuted: 'rgba(255,255,255,0.28)',
  crisisTextHint: 'rgba(255,255,255,0.14)',
  crisisCard: 'rgba(255,255,255,0.06)',
  crisisAccent: '#7854C8',
  crisisBorder: 'rgba(255,255,255,0.08)',
  companionBg: '#F7F5F0',
  companionBgCard: 'rgba(0,0,0,0.04)',
  companionText: '#1A1A1A',
  companionTextMuted: 'rgba(0,0,0,0.35)',
  companionTextHint: 'rgba(0,0,0,0.18)',
  companionAccent: '#7854C8',
  companionAccentBg: 'rgba(120,84,200,0.1)',
  companionAccentBorder: 'rgba(120,84,200,0.2)',
  companionBorder: 'rgba(0,0,0,0.07)',
  companionTabBorder: 'rgba(0,0,0,0.06)',
  sessionBg: '#0A0A0A',
  sessionAccent: '#7854C8',
  background: '#0A0A0A',
  backgroundTeen: '#110820',
  accent: '#7854C8',
  accentPink: '#F9A8D4',
  accentCool: '#8BB8FC',
  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255,255,255,0.44)',
  textMuted: 'rgba(255,255,255,0.28)',
  textHint: 'rgba(255,255,255,0.18)',
  cardBg: 'rgba(255,255,255,0.05)',
  cardBgDeep: 'rgba(255,255,255,0.04)',
  accentBg: 'rgba(120,84,200,0.08)',
  accentBgStrong: 'rgba(120,84,200,0.15)',
  accentBorder: 'rgba(120,84,200,0.25)',
  accentBorderStrong: 'rgba(120,84,200,0.4)',
  divider: 'rgba(255,255,255,0.06)',
  rule: 'rgba(120,84,200,0.15)',
  /** Legacy aliases — prefer semantic tokens above */
  cardBorder: 'rgba(255,255,255,0.09)',
  overlayBackdrop: 'rgba(0,0,0,0.7)',
  white05: 'rgba(255,255,255,0.05)',
  white06: 'rgba(255,255,255,0.06)',
  white08: 'rgba(255,255,255,0.08)',
  white09: 'rgba(255,255,255,0.09)',
  white10: 'rgba(255,255,255,0.10)',
  white15: 'rgba(255,255,255,0.15)',
  white20: 'rgba(255,255,255,0.20)',
  white33: 'rgba(255,255,255,0.33)',
  white35: 'rgba(255,255,255,0.35)',
  white40: 'rgba(255,255,255,0.40)',
  white44: 'rgba(255,255,255,0.44)',
  white85: 'rgba(255,255,255,0.85)',
  accent08: 'rgba(120,84,200,0.08)',
  accent12: 'rgba(120,84,200,0.12)',
  accent15: 'rgba(120,84,200,0.15)',
  accent20: 'rgba(120,84,200,0.20)',
  accent25: 'rgba(120,84,200,0.25)',
  accent30: 'rgba(120,84,200,0.30)',
  accent40: 'rgba(120,84,200,0.40)',
  accent44: 'rgba(120,84,200,0.44)',
  accent60: 'rgba(120,84,200,0.6)',
  accent65: 'rgba(120,84,200,0.65)',
  accent80: 'rgba(120,84,200,0.8)',
  accent09: 'rgba(120,84,200,0.09)',
  accent18: 'rgba(120,84,200,0.18)',
  accentRing10: 'rgba(120,84,200,0.10)',
  accentRing20: 'rgba(120,84,200,0.20)',
  accentRing35: 'rgba(120,84,200,0.35)',
  bigNumTint: 'rgba(120,84,200,0.1)',
  buttonOnAccent: '#0A0A0A',
  modalBorder: 'rgba(120,84,200,0.2)',
  proCompactBorder: 'rgba(120,84,200,0.25)',
  manageRowBorder: 'rgba(255,255,255,0.08)',
  dividerHairline: 'rgba(255,255,255,0.06)',
  modalCloseBg: 'rgba(255,255,255,0.08)',
  quoteItalic: 'rgba(255,255,255,0.8)',
  footnoteMuted: 'rgba(255,255,255,0.33)',
  chevronDim: 'rgba(255,255,255,0.22)',
  tabInactive: 'rgba(255,255,255,0.22)',
  manageLabel: 'rgba(255,255,255,0.8)',
  featureDesc: 'rgba(255,255,255,0.4)',
  faceInactive: 'rgba(255,255,255,0.25)',
  durationMuted: 'rgba(255,255,255,0.33)',
  subtitleMuted: 'rgba(255,255,255,0.4)',
  versionMuted: 'rgba(255,255,255,0.3)',
  cardBorderSoft: 'rgba(255,255,255,0.08)',
  accentSelectionBg: 'rgba(120,84,200,0.1)',
  accentSelectionBorder: 'rgba(120,84,200,0.4)',
  accentSelectionBorderSoft: 'rgba(120,84,200,0.3)',
  radioRing: 'rgba(255,255,255,0.2)',
  progressInactive: 'rgba(255,255,255,0.15)',
  progressDone: 'rgba(120,84,200,0.44)',
  accentBadgeBorder: 'rgba(120,84,200,0.44)',
  greetingThin: 'rgba(255,255,255,0.5)',
  trustLine: 'rgba(255,255,255,0.14)',
  toolIcon: 'rgba(255,255,255,0.4)',
  toolLabel: 'rgba(255,255,255,0.4)',
  pinkBorder25: 'rgba(249,168,212,0.25)',
};

// ─── Spacing ───────────────────────────────────────────────────────────────

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

// ─── Radius ──────────────────────────────────────────────────────────────

export const radius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  full: 9999,
};

// ─── Typography ──────────────────────────────────────────────────────────

export const typography = {
  heroThin: { fontSize: 13, fontWeight: '300' as const, letterSpacing: 0.3 },
  heroBold: { fontSize: 32, fontWeight: '800' as const, lineHeight: 34, letterSpacing: -1 },
  pageTitle: { fontSize: 22, fontWeight: '700' as const },
  sectionHeading: { fontSize: 18, fontWeight: '600' as const },
  /** @deprecated use sectionHeading */
  heading: { fontSize: 18, fontWeight: '600' as const },
  cardTitle: { fontSize: 13, fontWeight: '600' as const },
  cardTitleSm: { fontSize: 11, fontWeight: '600' as const },
  body: { fontSize: 12 },
  label: { fontSize: 8, textTransform: 'uppercase' as const, letterSpacing: 1.3 },
  labelSm: { fontSize: 9, textTransform: 'uppercase' as const, letterSpacing: 1.1 },
  small: { fontSize: 9 },
  tiny: { fontSize: 8 },
};

// ─── Shared presets ────────────────────────────────────────────────────────

export const cardStyle = {
  backgroundColor: colors.cardBg,
  borderRadius: radius.lg,
  padding: spacing.md,
} as const;

export const toolButtonStyle = {
  backgroundColor: colors.cardBgDeep,
  borderRadius: 11,
  paddingVertical: 9,
  paddingHorizontal: 4,
  alignItems: 'center' as const,
};
