/**
 * Breathing technique definitions for the Breathe tab and session screen.
 */

export const techniques = [
  {
    id: 'box',
    name: 'Box Breathing',
    description: 'Focus and calm',
    phases: [
      { label: 'Inhale', duration: 4 },
      { label: 'Hold', duration: 4 },
      { label: 'Exhale', duration: 4 },
      { label: 'Hold', duration: 4 },
    ],
    rounds: 5,
    pro: false,
    icon: 'box',
  },
  {
    id: '478',
    name: '4-7-8 Breathing',
    description: 'Sleep and deep relaxation',
    phases: [
      { label: 'Inhale', duration: 4 },
      { label: 'Hold', duration: 7 },
      { label: 'Exhale', duration: 8 },
    ],
    rounds: 4,
    pro: false,
    icon: 'moon',
  },
  {
    id: 'sigh',
    name: 'Physiological Sigh',
    description: 'Fastest stress reset',
    phases: [
      { label: 'Inhale', duration: 2 },
      { label: 'Inhale again', duration: 1 },
      { label: 'Exhale', duration: 8 },
    ],
    rounds: 5,
    pro: false,
    icon: 'wave',
  },
  {
    id: '55',
    name: '5-5 Breathing',
    description: 'Balance and grounding',
    phases: [
      { label: 'Inhale', duration: 5 },
      { label: 'Exhale', duration: 5 },
    ],
    rounds: 6,
    pro: false,
    icon: 'sine',
  },
  {
    id: 'wimhof',
    name: 'Wim Hof',
    description: 'Energy and resilience',
    phases: [
      { label: 'Inhale', duration: 2 },
      { label: 'Exhale', duration: 2 },
    ],
    rounds: 30,
    pro: true,
    icon: 'power',
  },
  {
    id: 'coherent',
    name: 'Coherent Breathing',
    description: 'Heart rate balance',
    phases: [
      { label: 'Inhale', duration: 5 },
      { label: 'Exhale', duration: 6 },
    ],
    rounds: 10,
    pro: true,
    icon: 'heart',
  },
  {
    id: 'custom',
    name: 'Custom',
    description: 'Set your own rhythm',
    phases: [],
    rounds: 5,
    pro: true,
    icon: 'sliders',
  },
] as const;

export type BreathingTechnique = (typeof techniques)[number];
