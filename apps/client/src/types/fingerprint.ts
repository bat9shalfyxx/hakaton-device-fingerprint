export interface FingerprintData {
  user_agent: string;
  screen_width: number;
  screen_height: number;
  device_pixel_ratio: number;
  hardware_concurrency: number | null;
  device_memory: number | null;
  platform: string;
  language: string;
  timezone: string;
  touch_support: boolean;
}

export interface VisitPayload {
  event_slug?: string; // Опционально, если прямой заход
  fingerprint_data: FingerprintData;
}

export interface VisitResponse {
  status: string;
  visit_id: number;
  fingerprint_hash: string;
}