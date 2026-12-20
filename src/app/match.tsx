import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SAMPLE_MATCHES = [
  { city: 'Tokyo, Japan', alias: 'Midnight Tea', initials: 'MT', color: '#EC4899' },
  { city: 'Paris, France', alias: 'Velvet Sky', initials: 'VS', color: '#8B5CF6' },
  { city: 'Seoul, South Korea', alias: 'Cloud Nine', initials: 'CN', color: '#0EA5E9' },
  { city: 'Jaipur, India', alias: 'Rose Quartz', initials: 'RQ', color: '#F59E0B' },
];

export default function AnonymousMatchScreen() {
  const colors = useTheme();
  const [status, setStatus] = useState<'idle' | 'searching' | 'found'>('idle');
  const [match, setMatch] = useState<(typeof SAMPLE_MATCHES)[number] | null>(null);
  const [spinAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (status === 'found') {
      spinAnim.stopAnimation();
      return;
    }

    spinAnim.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: status === 'searching' ? 1400 : 7500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spinAnim, status]);

  const rotate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleFindMatch = () => {
    setStatus('searching');
    setMatch(null);
    setTimeout(() => {
      const pick = SAMPLE_MATCHES[Math.floor(Math.random() * SAMPLE_MATCHES.length)];
      setMatch(pick);
      setStatus('found');
    }, 1600);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Anonymous Match</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Spin the globe to connect with someone new around the world anonymously.
        </Text>

        <View style={styles.globeStage}>
          <Animated.View style={[styles.globe, { transform: [{ rotate }] }]}>
            <View style={styles.continentOne} />
            <View style={styles.continentTwo} />
            <View style={styles.continentThree} />
            <View style={styles.equator} />
          </Animated.View>

          {status === 'found' && match ? (
            <View style={[styles.pinBadge, { backgroundColor: colors.accent }]}>
              <Ionicons name="location" size={13} color="#FFFFFF" />
              <Text style={styles.pinText}>{match.city}</Text>
            </View>
          ) : null}
        </View>

        {status === 'searching' ? (
          <Text style={[styles.searchingText, { color: colors.accent }]}>
            Searching the globe for an anonymous match...
          </Text>
        ) : null}

        {status === 'found' && match ? (
          <View style={[styles.matchCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.matchRow}>
              <View style={[styles.avatar, { backgroundColor: match.color }]}>
                <Text style={styles.avatarText}>{match.initials}</Text>
              </View>
              <View>
                <Text style={[styles.alias, { color: colors.text }]}>{match.alias}</Text>
                <Text style={[styles.city, { color: colors.textSecondary }]}>
                  Matched in {match.city}
                </Text>
              </View>
            </View>

            <View style={styles.btnRow}>
              <Pressable
                onPress={() => router.push('/chats')}
                style={[styles.primaryBtn, { backgroundColor: colors.accent }]}>
                <Text style={styles.primaryBtnText}>Start Anonymous Chat</Text>
              </Pressable>
              <Pressable
                onPress={handleFindMatch}
                style={[styles.secondaryBtn, { borderColor: colors.border }]}>
                <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Spin Again</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={handleFindMatch}
            disabled={status === 'searching'}
            style={[
              styles.primaryBtn,
              styles.findBtn,
              { backgroundColor: colors.accent, opacity: status === 'searching' ? 0.65 : 1 },
            ]}>
            <Text style={styles.primaryBtnText}>
              {status === 'searching' ? 'Matching...' : 'Find Anonymous Match'}
            </Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    flex: 1,
    padding: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 20,
  },
  globeStage: {
    width: 190,
    height: 190,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  globe: {
    width: 164,
    height: 164,
    borderRadius: 82,
    backgroundColor: '#60A5FA',
    borderWidth: 3,
    borderColor: '#DBEAFE',
    overflow: 'hidden',
    position: 'relative',
  },
  continentOne: {
    position: 'absolute',
    top: 26,
    left: 22,
    width: 46,
    height: 40,
    borderRadius: 18,
    backgroundColor: '#6EE7B7',
  },
  continentTwo: {
    position: 'absolute',
    top: 34,
    right: 18,
    width: 52,
    height: 46,
    borderRadius: 22,
    backgroundColor: '#A7F3D0',
  },
  continentThree: {
    position: 'absolute',
    bottom: 22,
    left: 56,
    width: 54,
    height: 36,
    borderRadius: 16,
    backgroundColor: '#6EE7B7',
  },
  equator: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  pinBadge: {
    position: 'absolute',
    top: 16,
    right: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pinText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  searchingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  matchCard: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  alias: {
    fontSize: 16,
    fontWeight: '700',
  },
  city: {
    fontSize: 13,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  findBtn: {
    paddingHorizontal: 24,
  },
  primaryBtn: {
    flex: 1.4,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
});
