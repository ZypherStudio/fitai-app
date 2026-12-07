import { HealthMetrics } from '../types';

/**
 * Parses an Apple Health export.xml file locally in the browser (no server upload).
 * Extracts latest day's steps, active calories, resting heart rate, and latest body mass.
 */
export async function parseAppleHealthXml(file: File): Promise<{
  metrics: HealthMetrics;
  latestWeightKg: number | null;
}> {
  const text = await file.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, 'text/xml');
  const records = Array.from(doc.getElementsByTagName('Record'));

  const stepsByDay: Record<string, number> = {};
  const activeCalByDay: Record<string, number> = {};
  let latestRestingHr: number | null = null;
  let latestWeightKg: number | null = null;

  for (const rec of records) {
    const type = rec.getAttribute('type') || '';
    const value = parseFloat(rec.getAttribute('value') || '0');
    const startDate = (rec.getAttribute('startDate') || '').slice(0, 10);
    if (!startDate || isNaN(value)) continue;

    if (type === 'HKQuantityTypeIdentifierStepCount') {
      stepsByDay[startDate] = (stepsByDay[startDate] || 0) + value;
    } else if (type === 'HKQuantityTypeIdentifierActiveEnergyBurned') {
      activeCalByDay[startDate] = (activeCalByDay[startDate] || 0) + value;
    } else if (type === 'HKQuantityTypeIdentifierRestingHeartRate') {
      latestRestingHr = Math.round(value);
    } else if (type === 'HKQuantityTypeIdentifierBodyMass') {
      latestWeightKg = Math.round(value * 10) / 10;
    }
  }

  const allDays = Object.keys(stepsByDay).sort();
  const latestDay = allDays[allDays.length - 1];

  return {
    metrics: {
      steps: latestDay ? Math.round(stepsByDay[latestDay] || 0) : 0,
      activeCalories: latestDay ? Math.round(activeCalByDay[latestDay] || 0) : 0,
      restingHr: latestRestingHr,
      liveHr: null,
      lastSynced: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      source: 'apple-xml',
    },
    latestWeightKg,
  };
}

/**
 * Connects to a real Bluetooth Low Energy (BLE) Heart Rate Monitor / Smartwatch
 * via the browser's Web Bluetooth API.
 */
export async function connectBleHeartRate(
  onHeartRate: (bpm: number) => void
): Promise<{ deviceName: string; disconnect: () => void }> {
  const nav = navigator as Navigator & {
    bluetooth?: {
      requestDevice: (opts: { filters: { services: string[] }[] }) => Promise<{
        name?: string;
        gatt?: {
          connect: () => Promise<{
            disconnect: () => void;
            getPrimaryService: (s: string) => Promise<{
              getCharacteristic: (c: string) => Promise<{
                startNotifications: () => Promise<void>;
                addEventListener: (
                  ev: string,
                  cb: (e: { target: { value: DataView } }) => void
                ) => void;
              }>;
            }>;
          }>;
        };
      }>;
    };
  };

  if (!nav.bluetooth) {
    throw new Error('Bu tarayıcı Web Bluetooth desteklemiyor (Chrome / Edge / Android kullanın).');
  }

  const device = await nav.bluetooth.requestDevice({
    filters: [{ services: ['heart_rate'] }],
  });

  const server = await device.gatt?.connect();
  if (!server) throw new Error('Cihaz GATT sunucusuna bağlanılamadı.');

  const service = await server.getPrimaryService('heart_rate');
  const characteristic = await service.getCharacteristic('heart_rate_measurement');
  await characteristic.startNotifications();

  characteristic.addEventListener('characteristicvaluechanged', (event) => {
    const value = event.target.value;
    const flags = value.getUint8(0);
    const is16Bit = flags & 0x1;
    const bpm = is16Bit ? value.getUint16(1, true) : value.getUint8(1);
    onHeartRate(bpm);
  });

  return {
    deviceName: device.name || 'BLE Nabız Cihazı',
    disconnect: () => server.disconnect(),
  };
}

/**
 * Native Capacitor HealthKit bridge check (used when packaged as iOS app).
 */
export function isCapacitorNativeIos(): boolean {
  const win = window as Window & { Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string } };
  return Boolean(win.Capacitor?.isNativePlatform?.() && win.Capacitor?.getPlatform?.() === 'ios');
}
