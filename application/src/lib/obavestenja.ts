import { Platform } from 'react-native';

type Obavestenja = typeof import('expo-notifications');

const KANAL = 'glajbme';

let modul: Obavestenja | null | undefined;

/**
 * Ucitava expo-notifications tek kad zatreba i bezbedno: u nekim okruzenjima (npr. Expo Go bez
 * potrebnih native modula) uvoz baca gresku koja bi inace srusila celu aplikaciju. Tada se
 * obavestenja jednostavno iskljuce, a aplikacija radi dalje.
 */
function ucitaj(): Obavestenja | null {
  if (modul !== undefined) return modul;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const m = require('expo-notifications') as Obavestenja;
    // Dok je aplikacija otvorena, obavestenje se ipak prikazuje (baner + lista)
    m.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
    modul = m;
  } catch (e) {
    console.warn('Obavestenja nisu dostupna u ovom okruzenju:', e instanceof Error ? e.message : e);
    modul = null;
  }
  return modul;
}

let spremno: Promise<boolean> | null = null;

/** Trazi dozvolu i pravi Android kanal. Vraca true ako smemo da saljemo obavestenja. */
export function pripremiObavestenja(): Promise<boolean> {
  spremno ??= (async () => {
    const n = ucitaj();
    if (!n) return false;
    try {
      if (Platform.OS === 'android') {
        await n.setNotificationChannelAsync(KANAL, {
          name: 'GlajbMe obaveštenja',
          importance: n.AndroidImportance.HIGH,
          vibrationPattern: [0, 200, 120, 200],
        });
      }
      const trenutno = await n.getPermissionsAsync();
      if (trenutno.granted) return true;
      if (!trenutno.canAskAgain) return false;
      return (await n.requestPermissionsAsync()).granted;
    } catch {
      return false;
    }
  })();
  return spremno;
}

/** Odmah prikazuje lokalno obavestenje (bez servera). Tiho ignorise ako nema dozvole ili podrske. */
export async function posaljiObavestenje(naslov: string, tekst: string) {
  if (!(await pripremiObavestenja())) return;
  const n = ucitaj();
  if (!n) return;
  try {
    await n.scheduleNotificationAsync({
      content: { title: naslov, body: tekst, ...(Platform.OS === 'android' ? { channelId: KANAL } : {}) },
      trigger: null,
    });
  } catch {
    /* obavestenje nije kriticno */
  }
}
