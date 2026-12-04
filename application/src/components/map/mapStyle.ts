import type { MapStyleElement } from 'react-native-maps';

// Svetli stil: bez poslovnih tačaka interesovanja, da mapa ostane čista kao u dizajnu.
export const lightMapStyle: MapStyleElement[] = [
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#d9ead3' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#b9dcec' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { elementType: 'geometry', stylers: [{ color: '#eef1ee' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#4a5d6e' }] },
];

export const darkMapStyle: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#0b1d2e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8fa6b8' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1d2e' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#10301f' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1c3a55' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9fb3c4' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#03121f' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#21405f' }] },
];
