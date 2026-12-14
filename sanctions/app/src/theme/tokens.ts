import { TaskStatus, TaskPriority } from '../types/portal';

export const COLORS = {
  navy950: '#06101F',
  navy900: '#081528',
  navy850: '#0C1F3C',
  navy800: '#112A52',
  blue700: '#1348B8',
  blue600: '#155EEF',
  blue500: '#2970FF',
  blue400: '#5390FF',
  sky400: '#38BDF8',
  blue100: '#DBEAFE',
  blue50: '#EFF6FF',
  bgApp: '#F4F7FB',
  bgDesktop: '#E9EFF7',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E5EAF2',
  borderStrong: '#D1D9E6',
  text900: '#0F172A',
  text700: '#334155',
  text500: '#64748B',
  text400: '#94A3B8',
  white: '#FFFFFF',
  red500: '#EF4444',
  amber500: '#F59E0B',
  green600: '#16A34A',
};

export const STATUS_THEME: Record<
  TaskStatus,
  { color: string; bg: string; chartColor: string; label: string }
> = {
  Assigned: {
    color: '#2563EB',
    bg: '#DBEAFE',
    chartColor: '#2563EB',
    label: 'Assigned',
  },
  'In Progress': {
    color: '#1D4ED8',
    bg: '#E0EDFF',
    chartColor: '#60A5FA',
    label: 'In Progress',
  },
  Submitted: {
    color: '#0D9488',
    bg: '#CCFBF1',
    chartColor: '#14B8A6',
    label: 'Submitted',
  },
  'Under Review': {
    color: '#D97706',
    bg: '#FEF3C7',
    chartColor: '#FBBF24',
    label: 'Under Review',
  },
  Approved: {
    color: '#16A34A',
    bg: '#DCFCE7',
    chartColor: '#22C55E',
    label: 'Approved',
  },
  Rework: {
    color: '#DC2626',
    bg: '#FEE2E2',
    chartColor: '#EF4444',
    label: 'Rework',
  },
};

export const PRIORITY_THEME: Record<TaskPriority, { color: string; bg: string }> = {
  Low: { color: '#475569', bg: '#F1F5F9' },
  Medium: { color: '#2563EB', bg: '#DBEAFE' },
  High: { color: '#D97706', bg: '#FEF3C7' },
  Urgent: { color: '#DC2626', bg: '#FEE2E2' },
};
