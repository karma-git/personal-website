// The R2 domain and cache guardrails are managed in infrastructure/terraform/cloudflare.
export const mediaBase = 'https://media.andrewhorbach.com/after-hours-media/v1/';

const roomBase = mediaBase + 'room/';
export const hokusai = roomBase + 'hokusai-530cef0c7f.jpg';
export const themeTracks: Readonly<Record<string, string>> = {
  emerald: roomBase + 'emerald-dc8038fae3.mp3',
  neon: roomBase + 'neon-c9f9d51dbf.mp3',
  miami: roomBase + 'miami-e3b3f3c7ec.mp3',
  japan: roomBase + 'japan-bf85ca2ee1.mp3',
};
