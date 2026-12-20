/* Local-only data layer for Team Onboarding. Stores the applicant in the
   shared snapshot store (minicookies_snapshot in localStorage, baselined by
   src/data/projectSnapshot.json) under the team_onboarding table.
   Zero Supabase calls, zero network requests. */

import { readTable, writeTable } from '@/lib/snapshotStore';
import { safeTrim } from '@/lib/strings';

export const TEAM_ROLES = [
  'Account Manager',
  'Stream Chatter',
  'Off-Platform Chatter',
  'Personal Coach',
  'Profile Operator',
  'Tech Support',
] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

export const TIMEZONES = [
  'UTC', 'GMT', 'CET', 'EET',
  'EST', 'EDT', 'CST', 'CDT', 'MST', 'MDT', 'PST', 'PDT',
  'AKST', 'HST', 'BRT', 'ART', 'WAT', 'CAT', 'EAT',
  'IST', 'GST', 'SGT', 'HKT', 'JST', 'KST',
  'AWST', 'ACST', 'AEST', 'NZST',
];

export type TeamMemberStatus = 'draft' | 'pending' | 'approved' | 'rejected';

export interface TeamOnboardingRecord {
  id: string;
  fullName: string;
  requestedRole: TeamRole | '';
  location: string;
  timezone: string;
  telegram: string;
  whatsapp: string;
  discord: string;
  status: TeamMemberStatus;
  /** Actual granted roles — stays empty until an Admin approves. */
  roles: string[];
  /** Strict dd/mm/yyyy. */
  submittedAt: string;
  adminNote: string;
  created_at: string;
  updated_at: string;
}

function asRecord(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
}

export function fmtDMY(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return (
    String(date.getDate()).padStart(2, '0') +
    '/' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '/' +
    date.getFullYear()
  );
}

export function normalizeTeamRecord(raw: unknown): TeamOnboardingRecord {
  const source = asRecord(raw);
  const now = new Date().toISOString();
  const status = (['draft', 'pending', 'approved', 'rejected'] as const).find(
    (entry) => entry === source.status
  );
  return {
    id: safeTrim(source.id) || 'team-applicant',
    fullName: safeTrim(source.fullName),
    requestedRole: TEAM_ROLES.find((role) => role === source.requestedRole) ?? '',
    location: safeTrim(source.location),
    timezone: safeTrim(source.timezone),
    telegram: safeTrim(source.telegram),
    whatsapp: safeTrim(source.whatsapp),
    discord: safeTrim(source.discord),
    status: status ?? 'draft',
    roles: Array.isArray(source.roles)
      ? source.roles.map((entry) => safeTrim(entry)).filter(Boolean)
      : [],
    submittedAt: safeTrim(source.submittedAt),
    adminNote: safeTrim(source.adminNote),
    created_at: safeTrim(source.created_at) || now,
    updated_at: safeTrim(source.updated_at) || now,
  };
}

export function loadTeamMember(): TeamOnboardingRecord | null {
  const row = readTable<Record<string, unknown>>('team_onboarding')[0];
  return row ? normalizeTeamRecord(row) : null;
}

export function saveTeamMember(patch: Partial<TeamOnboardingRecord>): TeamOnboardingRecord {
  const now = new Date().toISOString();
  const base = loadTeamMember();
  const next = normalizeTeamRecord({
    ...(base ?? {}),
    ...patch,
    id: base?.id || 'team-applicant',
    created_at: base?.created_at || now,
    updated_at: now,
  });
  writeTable('team_onboarding', [next as unknown as Record<string, unknown>]);
  return next;
}

/** Reopens a pending/rejected application as an editable draft. */
export function reopenTeamApplication(): TeamOnboardingRecord {
  return saveTeamMember({ status: 'draft' });
}
