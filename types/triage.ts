export type Priority = 'P1' | 'P2' | 'P3' | 'P4';

export type Category =
  | 'Hardware'
  | 'Software / Application'
  | 'Network / Connectivity'
  | 'Access & Identity'
  | 'Email & Collaboration'
  | 'Security Incident'
  | 'Cloud Services'
  | 'Printing'
  | 'Data / Storage'
  | 'Other';

export interface TriageInput {
  issueDescription: string;
  affectedUserCount: '1' | '2-5' | '6-20' | '20+';
  userType: 'Standard' | 'VIP/Executive' | 'External';
}

export interface TriageOutput {
  id: string;
  timestamp: string;
  input: TriageInput;
  priority: Priority;
  priorityRationale: string;
  category: Category;
  subcategory: string;
  summary: string;
  impactAssessment: string;
  resolutionSteps: string[];
  estimatedResolutionTime: string;
  requiresEscalation: boolean;
  escalationReason?: string;
  assignedTier: 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Vendor';
  formattedTicket: string;
}
