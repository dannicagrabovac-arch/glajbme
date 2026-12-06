import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

const AnimiranPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
  /** na koliko se smanji dok je pritisnut */
  scale?: number;
};

/** Pressable koji se meko smanji kad ga dodirnes (glatko, bez odskakanja), za sve elemente sa kojima se interaguje. */
export function PressableScale({ style, scale = 0.97, onPressIn, onPressOut, ...rest }: Props) {
  const vrednost = useSharedValue(1);
  // upis u .value ide kroz funkciju (React Compiler ne dozvoljava direktan upis u render-u)
  const postavi = (cilj: number, trajanje: number) => {
    'worklet';
    vrednost.set(withTiming(cilj, { duration: trajanje }));
  };
  const animirano = useAnimatedStyle(() => ({ transform: [{ scale: vrednost.value }] }));

  return (
    <AnimiranPressable
      {...rest}
      onPressIn={(e) => {
        postavi(scale, 90);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        postavi(1, 140);
        onPressOut?.(e);
      }}
      style={[style, animirano]}
    />
  );
}
