import { useCallback, useEffect } from 'react';
import { Image, Pressable, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useAuth } from '../features/auth/AuthProvider';
import { BrandMark } from './Brand';
import { useMenuImage } from './menuImage';

const WIDTH = 52;
const HEIGHT = 60;

/** Topo do menu: a imagem escolhida em Configurações ou, sem ela, a logo. */
export function MenuLogo() {
  const { user } = useAuth();
  const uri = useMenuImage(user?.id);

  if (uri) return <MenuPicture key={uri} uri={uri} />;
  return (
    <View className="h-10 w-10 items-center justify-center rounded-xl bg-dev-secondary">
      <BrandMark size={21} />
    </View>
  );
}

/** Entra deslizando do topo. Tocar repete a entrada. */
function MenuPicture({ uri }: { uri: string }) {
  const offset = useSharedValue(-HEIGHT * 2);

  const enter = useCallback(() => {
    offset.set(-HEIGHT * 2);
    offset.set(withSpring(0, { damping: 11, stiffness: 80 }));
  }, [offset]);

  useEffect(enter, [enter]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.get() }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Imagem do menu"
      onPress={enter}
    >
      <Animated.View style={style}>
        <Image
          source={{ uri }}
          resizeMode="contain"
          style={{ width: WIDTH, height: HEIGHT }}
        />
      </Animated.View>
    </Pressable>
  );
}
