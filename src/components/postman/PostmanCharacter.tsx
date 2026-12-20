import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

interface PostmanCharacterProps {
  sending?: boolean;
}

export function PostmanCharacter({ sending = false }: PostmanCharacterProps) {
  const [floatAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: sending ? 380 : 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: sending ? 380 : 1600,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, sending]);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -7],
  });

  const translateX = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, sending ? 10 : 0],
  });

  return (
    <Animated.View style={[styles.stage, { transform: [{ translateY }, { translateX }] }]}>
      <View style={styles.shadow} />

      {/* Floating envelope */}
      <View style={styles.floatingEnvelope}>
        <Ionicons name="mail" size={20} color="#EC4899" />
      </View>

      {/* Cap */}
      <View style={styles.capCrown}>
        <View style={styles.capBadge} />
      </View>
      <View style={styles.capBrim} />

      {/* Face */}
      <View style={styles.head}>
        <View style={styles.eyesRow}>
          <View style={styles.eye} />
          <View style={styles.eye} />
        </View>
        <View style={styles.cheeksRow}>
          <View style={styles.cheek} />
          <View style={styles.smile} />
          <View style={styles.cheek} />
        </View>
      </View>

      {/* Coat & Mailbag */}
      <View style={styles.torsoWrap}>
        <View style={styles.mailbag}>
          <View style={styles.mailbagFlap} />
        </View>
        <View style={styles.coat}>
          <View style={styles.belt} />
        </View>
        <View style={styles.heldLetter}>
          <Ionicons name="mail-outline" size={16} color="#7C3AED" />
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: 150,
    height: 136,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  shadow: {
    position: 'absolute',
    bottom: 4,
    width: 86,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
  },
  floatingEnvelope: {
    position: 'absolute',
    top: 8,
    right: 12,
    width: 34,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#FFF1F2',
    borderWidth: 1.5,
    borderColor: '#EC4899',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '12deg' }],
  },
  capCrown: {
    width: 44,
    height: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  capBadge: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#FDE047',
  },
  capBrim: {
    width: 52,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#5B21B6',
    marginBottom: -3,
    zIndex: 2,
  },
  head: {
    width: 44,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FDE68A',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    zIndex: 1,
  },
  eyesRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  eye: {
    width: 4.5,
    height: 4.5,
    borderRadius: 2.5,
    backgroundColor: '#1F1633',
  },
  cheeksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cheek: {
    width: 6,
    height: 4,
    borderRadius: 3,
    backgroundColor: '#FDA4AF',
  },
  smile: {
    width: 10,
    height: 5,
    borderBottomWidth: 2,
    borderBottomColor: '#1F1633',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  torsoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -2,
  },
  mailbag: {
    width: 22,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#F472B6',
    borderWidth: 1.5,
    borderColor: '#BE185D',
    marginRight: -8,
    zIndex: 2,
    overflow: 'hidden',
  },
  mailbagFlap: {
    height: 10,
    backgroundColor: '#FBCFE8',
  },
  coat: {
    width: 56,
    height: 48,
    borderRadius: 18,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
  },
  belt: {
    height: 4,
    backgroundColor: '#DDD6FE',
  },
  heldLetter: {
    width: 28,
    height: 22,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#8B5CF6',
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
});
