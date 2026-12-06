import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

const KANAL = 'glajbme';

// Dok je aplikacija otvorena, obavestenje se ipak prikazuje (baner + lista)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let spremno: Promise<boolean> | null = null;

/** Trazi dozvolu i pravi Android kanal. Vraca true ako smemo da saljemo obavestenja. */
export function pripremiObavestenja(): Promise<boolean> {
  spremno ??= (async () => {
    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync(KANAL, {
          name: 'GlajbMe obaveštenja',
          importance: AndroidImportance.HIGH,
          vibrationPattern: [0, 200, 120, 200],
        });
      }
      const trenutno = await Notifications.getPermissionsAsync();
      if (trenutno.granted) return true;
      if (!trenutno.canAskAgain) return false;
      return (await Notifications.requestPermissionsAsync()).granted;
    } catch {
      return false;
    }
  })();
  return spremno;
}

/** Odmah prikazuje lokalno obavestenje (bez servera). Tiho ignorise ako nema dozvole. */
export async function posaljiObavestenje(naslov: string, tekst: string) {
  if (!(await pripremiObavestenja())) return;
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: naslov, body: tekst, ...(Platform.OS === 'android' ? { channelId: KANAL } : {}) },
      trigger: null,
    });
  } catch {
    /* obavestenje nije kriticno */
  }
}
