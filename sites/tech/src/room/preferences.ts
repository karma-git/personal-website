export const styles = ['original','emerald','neon','miami','japan','cyprus'];

function read(key: string) {
  try { return localStorage.getItem('room.' + key) } catch { return null }
}
function write(key: string, value: string) {
  try { localStorage.setItem('room.' + key, value) } catch {}
}
function backup() {
  try {
    return document.cookie.split('; ').find(pair => pair.startsWith('roomPrefs='))?.slice(10).split('.') ?? [];
  } catch { return [] }
}

function validStyle(value?: string | null) {
  return value && styles.includes(value) ? value : undefined;
}
function validSound(value?: string | null) {
  return value === 'on' || value === 'off' ? value : undefined;
}

const [style, sound] = backup();
export const preferences = {
  style: validStyle(read('style')) ?? validStyle(style),
  sound: validSound(read('sound')) ?? validSound(sound),
};

function renew() {
  const {style, sound} = preferences;
  if (!style && !sound) return;
  try {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = 'roomPrefs=' + (style ?? '') + '.' + (sound ?? '') +
      '; Max-Age=34560000; Path=/; SameSite=Lax' + secure;
  } catch {}
}
if (preferences.style) write('style', preferences.style);
if (preferences.sound) write('sound', preferences.sound);
renew();

export function saveSound(on: boolean) {
  preferences.sound = on ? 'on' : 'off';
  write('sound', preferences.sound);
  renew();
}
export function saveStyle(id: string) {
  if (!validStyle(id)) return;
  preferences.style = id;
  write('style', id);
  renew();
}
