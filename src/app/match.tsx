import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/authContext';
import { useTheme } from '@/hooks/useTheme';
import { findAnonymousMatch } from '@/lib/api';

const SAMPLE_MATCHES = [
  {
    city: 'Tokyo, Japan',
    alias: 'Midnight Tea',
    initials: 'MT',
    color: '#EC4899',
    vibe: 'Rainy jazz & late-night street photography',
  },
  {
    city: 'Paris, France',
    alias: 'Velvet Sky',
    initials: 'VS',
    color: '#8B5CF6',
    vibe: 'Old bookstores, espresso & handwritten notes',
  },
  {
    city: 'Seoul, South Korea',
    alias: 'Cloud Nine',
    initials: 'CN',
    color: '#0EA5E9',
    vibe: 'Indie playlists & rooftop sunsets',
  },
  {
    city: 'Jaipur, India',
    alias: 'Rose Quartz',
    initials: 'RQ',
    color: '#F59E0B',
    vibe: 'Chai talks, poetry & starry skies',
  },
];

export default function AnonymousMatchScreen() {
  const colors = useTheme();
  const { accessToken } = useAuth();
  const [status, setStatus] = useState<'idle' | 'searching' | 'found'>('idle');
  const [match, setMatch] = useState<
    ((typeof SAMPLE_MATCHES)[number] & { conversationId?: string }) | null
  >(null);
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
        duration: status === 'searching' ? 1400 : 8000,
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

  const handleFindMatch = async () => {
    setStatus('searching');
    setMatch(null);

    if (accessToken) {
      try {
        const res = await findAnonymousMatch(accessToken);
        setMatch({
          conversationId: res.conversation_id,
          city: res.city,
          alias: res.alias,
          initials: res.initials,
          color: res.color,
          vibe: res.vibe,
        });
        setStatus('found');
        return;
      } catch {
        // Fallback to sample match if no other users or endpoint not deployed yet
      }
    }

    setTimeout(() => {
      const pick = SAMPLE_MATCHES[Math.floor(Math.random() * SAMPLE_MATCHES.length)];
      setMatch(pick);
      setStatus('found');
    }, 1400);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: '#130B29' }]} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Anonymous Match</Text>
          <Text style={styles.subtitle}>
            Spin the globe to connect with someone new around the world anonymously.
          </Text>
        </View>

        <View style={styles.globeStage}>
          <View style={styles.outerHalo} />
          <Animated.View style={[styles.orbitRing, { transform: [{ rotate }] }]}>
            <View style={styles.orbitDot} />
          </Animated.View>
          <View style={styles.globeCore}>
            <Ionicons name="earth" size={112} color="#93C5FD" />
          </View>

          {status === 'found' && match ? (
            <View style={[styles.pinBadge, { backgroundColor: '#EC4899' }]}>
              <Ionicons name="location" size={13} color="#FFFFFF" />
              <Text style={styles.pinText}>{match.city}</Text>
            </View>
          ) : null}
        </View>

        {status === 'searching' ? (
          <Text style={styles.searchingText}>Searching the globe for an anonymous match...</Text>
        ) : null}

        {status === 'found' && match ? (
          <View style={styles.matchCard}>
            <View style={styles.matchRow}>
              <View style={[styles.avatar, { backgroundColor: match.color }]}>
                <Text style={styles.avatarText}>{match.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.alias}>{match.alias}</Text>
                <Text style={styles.city}>Matched in {match.city}</Text>
              </View>
            </View>
            <Text style={styles.vibe}>{match.vibe}</Text>

            <View style={styles.btnRow}>
              <Pressable
                onPress={() =>
                  router.push(
                    match.conversationId
                      ? `/chats?conversationId=${match.conversationId}`
                      : '/chats'
                  )
                }
                style={[styles.primaryBtn, { backgroundColor: colors.accent }]}>
                <Text style={styles.primaryBtnText}>Start Chat</Text>
              </Pressable>
              <Pressable onPress={handleFindMatch} style={styles.secondaryBtn}>
                <Text style={styles.secondaryBtnText}>Spin Again</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            onPress={handleFindMatch}
            disabled={status === 'searching'}
            style={[
              styles.findBtn,
              { backgroundColor: colors.accent, opacity: status === 'searching' ? 0.65 : 1 },
            ]}>
            <Ionicons name="sparkles" size={17} color="#FFFFFF" />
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
    gap: 18,
  },
  headerText: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 20,
    color: '#DDD6FE',
  },
  globeStage: {
    width: 210,
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  outerHalo: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
  },
  orbitRing: {
    position: 'absolute',
    width: 194,
    height: 194,
    borderRadius: 97,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(196, 181, 253, 0.45)',
    alignItems: 'center',
  },
  orbitDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EC4899',
    marginTop: -5,
  },
  globeCore: {
    width: 146,
    height: 146,
    borderRadius: 73,
    backgroundColor: '#1E3A8A',
    borderWidth: 2,
    borderColor: 'rgba(147, 197, 253, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinBadge: {
    position: 'absolute',
    top: 12,
    right: 2,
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
    color: '#C4B5FD',
  },
  matchCard: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#4C1D95',
    backgroundColor: '#1E1142',
    padding: 16,
    gap: 12,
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
    fontSize: 16.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  city: {
    fontSize: 13,
    color: '#DDD6FE',
  },
  vibe: {
    color: '#E9D5FF',
    fontSize: 13.5,
    lineHeight: 19,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  findBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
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
    fontSize: 14.5,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#6D28D9',
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: '#EDE9FE',
    fontWeight: '700',
    fontSize: 14.5,
  },
});
