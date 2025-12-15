export interface Envelope {
  id: number;
  project_id: number;
  payload: string; // Base64 encoded payload
  event_id?: string;
  sent_at?: string; // ISO datetime string
  dsn?: string;
}

export interface EnvelopeItem {
  type: string;
  length: number;
  payload: string;
}

export interface EnvelopeResponse {
  id: number;
  project_id: number;
  event_id?: string;
  sent_at?: string; // ISO datetime string
  dsn?: string;
  items?: EnvelopeItem[];
}