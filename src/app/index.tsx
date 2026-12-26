import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PostmanCharacter } from '@/components/postman/PostmanCharacter';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/authContext';
import { useTheme } from '@/hooks/useTheme';
import {
  acceptInboxLetter,
  fetchInboxLetters,
  fetchSentLetters,
  openInboxLetter,
  recallSentLetter,
  sendLetter,
} from '@/lib/api';

const LETTER_COLORS = [
  { id: 'ivory', label: 'Ivory Cream', bg: '#FFFDF7', text: '#1F1633' },
  { id: 'blush', label: 'Blush Rose', bg: '#FFF1F5', text: '#4C1D3D' },
  { id: 'lavender', label: 'Lavender Mist', bg: '#F5F0FF', text: '#2E1065' },
  { id: 'mint', label: 'Sky Mint', bg: '#ECFDF5', text: '#064E3B' },
  { id: 'midnight', label: 'Midnight Ink', bg: '#1F1633', text: '#F8FAFC' },
];

const ENVELOPE_COLORS = [
  { id: 'kraft', label: 'Warm Kraft', bg: '#F3E3D0' },
  { id: 'rose', label: 'Rose Gold', bg: '#FCE7F3' },
  { id: 'plum', label: 'Plum Velvet', bg: '#EDE9FE' },
  { id: 'pearl', label: 'Pearl White', bg: '#F8FAFC' },
  { id: 'peach', label: 'Soft Peach', bg: '#FFEDD5' },
];

const SHINE_EFFECTS = [
  { id: 'none', label: 'No Shine' },
  { id: 'shimmer', label: 'Soft Shimmer' },
  { id: 'starlight', label: 'Starlight Foil' },
  { id: 'iridescent', label: 'Iridescent Glow' },
] as const;

const MOOD_STAMPS = [
  { id: 'love', label: '💌 Love Note' },
  { id: 'midnight', label: '🌙 Midnight Thought' },
  { id: 'coffee', label: '☕ Coffee Vibe' },
  { id: 'wish', label: '✨ Secret Wish' },
] as const;

type ShineEffect = (typeof SHINE_EFFECTS)[number]['id'];
type HomeView = 'compose' | 'inbox' | 'sent';

interface RecipientProfile {
  name: string;
  handle: string;
  initials: string;
  color: string;
  location: string;
  bio: string;
}

interface LetterItem {
  id: string;
  peer: string;
  recipient?: RecipientProfile;
  message: string;
  letterColor: (typeof LETTER_COLORS)[number];
  envelopeColor: (typeof ENVELOPE_COLORS)[number];
  shine: ShineEffect;
  timeAgo: string;
  opened?: boolean;
  status?: 'in_transit' | 'delivered' | 'recalled';
}

const SAMPLE_RECIPIENTS: RecipientProfile[] = [
  {
    name: 'Min-ji Park',
    handle: '@minji_seoul',
    initials: 'MP',
    color: '#8B5CF6',
    location: 'Seoul, South Korea',
    bio: 'Coffee lover, vinyl records & late-night walks.',
  },
  {
    name: 'Sora Tanaka',
    handle: '@sora_tyo',
    initials: 'ST',
    color: '#EC4899',
    location: 'Tokyo, Japan',
    bio: 'Film photography, matcha & rainy playlists.',
  },
  {
    name: 'Luca Moretti',
    handle: '@luca_milano',
    initials: 'LM',
    color: '#0EA5E9',
    location: 'Milan, Italy',
    bio: 'Architecture student who collects postcards.',
  },
];

const INITIAL_INBOX: LetterItem[] = [
  {
    id: 'in-1',
    peer: 'Secret Admirer · Kyoto',
    message:
      'Just finished an evening walk by the river and thought I would drop a quiet hello into the world.',
    letterColor: LETTER_COLORS[1],
    envelopeColor: ENVELOPE_COLORS[1],
    shine: 'shimmer',
    timeAgo: '12m ago',
    opened: false,
  },
  {
    id: 'in-2',
    peer: 'Stargazer · Lisbon',
    message: 'Sending a little starlight across the ocean. What song is on repeat for you?',
    letterColor: LETTER_COLORS[2],
    envelopeColor: ENVELOPE_COLORS[2],
    shine: 'starlight',
    timeAgo: '2h ago',
    opened: true,
  },
];

const INITIAL_SENT: LetterItem[] = [
  {
    id: 'sent-1',
    peer: 'Min-ji Park',
    recipient: SAMPLE_RECIPIENTS[0],
    message: 'Sending warm coffee-shop vibes from my desk today.',
    letterColor: LETTER_COLORS[0],
    envelopeColor: ENVELOPE_COLORS[0],
    shine: 'iridescent',
    timeAgo: '5m ago',
    status: 'in_transit',
  },
];

export default function HomeScreen() {
  const colors = useTheme();
  const { accessToken } = useAuth();
  const [view, setView] = useState<HomeView>('compose');
  const [letterColor, setLetterColor] = useState(LETTER_COLORS[1]);
  const [envelopeColor, setEnvelopeColor] = useState(ENVELOPE_COLORS[1]);
  const [shine, setShine] = useState<ShineEffect>('shimmer');
  const [mood, setMood] = useState<(typeof MOOD_STAMPS)[number]>(MOOD_STAMPS[0]);
  const [message, setMessage] = useState('');
  const [showPreview, setShowPreview] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [inbox, setInbox] = useState<LetterItem[]>(INITIAL_INBOX);
  const [sent, setSent] = useState<LetterItem[]>(INITIAL_SENT);
  const [openedId, setOpenedId] = useState<string | null>(null);
  const [expandedRecipientId, setExpandedRecipientId] = useState<string | null>(null);
  const [androidKbHeight, setAndroidKbHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setAndroidKbHeight(Math.max(0, e.endCoordinates.height - 56));
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKbHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    let cancelled = false;
    const findColor = <T extends { id: string }>(list: T[], id: string, fallback: T) =>
      list.find((c) => c.id === id) || fallback;

    Promise.all([fetchInboxLetters(accessToken), fetchSentLetters(accessToken)])
      .then(([inboxData, sentData]) => {
        if (cancelled) return;
        setInbox(
          inboxData.map((item) => ({
            id: item.id,
            peer: item.sender
              ? `${item.sender.full_name || item.sender.username}${item.sender.country ? ` · ${item.sender.country}` : ''}`
              : 'Secret Postman',
            message: item.message,
            letterColor: findColor(LETTER_COLORS, item.letter_color, LETTER_COLORS[1]),
            envelopeColor: findColor(ENVELOPE_COLORS, item.envelope_color, ENVELOPE_COLORS[1]),
            shine: item.shine_effect || 'shimmer',
            timeAgo: new Date(item.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            opened: item.is_opened,
          }))
        );
        setSent(
          sentData.map((item) => ({
            id: item.id,
            peer: item.recipient?.full_name || item.recipient?.username || 'Awaiting Match',
            recipient: item.recipient
              ? {
                  name: item.recipient.full_name || item.recipient.username,
                  handle: `@${item.recipient.username}`,
                  initials: (item.recipient.full_name || item.recipient.username)
                    .slice(0, 2)
                    .toUpperCase(),
                  color: '#8B5CF6',
                  location: item.recipient.country || 'World',
                  bio: item.recipient.bio || 'Blushby member',
                }
              : {
                  name: 'Awaiting Match',
                  handle: '@postman_queue',
                  initials: 'PM',
                  color: '#EC4899',
                  location: 'In Postman Bag',
                  bio: 'The Postman will deliver this as soon as a recipient joins.',
                },
            message: item.message,
            letterColor: findColor(LETTER_COLORS, item.letter_color, LETTER_COLORS[0]),
            envelopeColor: findColor(ENVELOPE_COLORS, item.envelope_color, ENVELOPE_COLORS[0]),
            shine: item.shine_effect || 'shimmer',
            timeAgo: new Date(item.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            status: item.status,
          }))
        );
      })
      .catch(() => {
        // Keep sample data if letters endpoint is not deployed yet
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const unreadCount = inbox.filter((item) => !item.opened).length;

  const handleSend = async () => {
    setFeedback(null);
    const trimmed = message.trim();
    if (!trimmed) {
      setFeedback({ type: 'error', text: 'Write a personal message before handing it to the Postman.' });
      return;
    }

    setIsSending(true);
    try {
      if (accessToken) {
        const created = await sendLetter(accessToken, {
          message: trimmed,
          letter_color: letterColor.id,
          envelope_color: envelopeColor.id,
          shine_effect: shine,
          mood_stamp: mood.id,
        });
        const newItem: LetterItem = {
          id: created.id,
          peer: created.recipient?.full_name || created.recipient?.username || 'Awaiting Match',
          recipient: created.recipient
            ? {
                name: created.recipient.full_name || created.recipient.username,
                handle: `@${created.recipient.username}`,
                initials: (created.recipient.full_name || created.recipient.username)
                  .slice(0, 2)
                  .toUpperCase(),
                color: '#8B5CF6',
                location: created.recipient.country || 'World',
                bio: created.recipient.bio || 'Blushby member',
              }
            : {
                name: 'Awaiting Match',
                handle: '@postman_queue',
                initials: 'PM',
                color: '#EC4899',
                location: 'In Postman Bag',
                bio: 'The Postman will deliver this as soon as a recipient joins.',
              },
          message: created.message,
          letterColor,
          envelopeColor,
          shine,
          timeAgo: 'Just now',
          status: created.status,
        };
        setSent((prev) => [newItem, ...prev]);
        setMessage('');
        setView('sent');
        setFeedback({
          type: 'success',
          text: 'Letter handed to the Postman! You can recall it while it is in transit.',
        });
        return;
      }
    } catch {
      // Fallback to local state if endpoint is unavailable
    } finally {
      setIsSending(false);
    }

    const assignedRecipient =
      SAMPLE_RECIPIENTS[Math.floor(Math.random() * SAMPLE_RECIPIENTS.length)];
    const newLetter: LetterItem = {
      id: `sent-${Date.now()}`,
      peer: assignedRecipient.name,
      recipient: assignedRecipient,
      message: trimmed,
      letterColor,
      envelopeColor,
      shine,
      timeAgo: 'Just now',
      status: 'in_transit',
    };
    setSent((prev) => [newLetter, ...prev]);
    setMessage('');
    setView('sent');
    setFeedback({
      type: 'success',
      text: 'Letter handed to the Postman! You can recall it while it is in transit.',
    });
  };

  const handleOpenInbox = async (id: string) => {
    setOpenedId((prev) => (prev === id ? null : id));
    setInbox((prev) => prev.map((item) => (item.id === id ? { ...item, opened: true } : item)));
    if (accessToken && !id.startsWith('in-')) {
      try {
        await openInboxLetter(accessToken, id);
      } catch {
        // Ignore optimistic error
      }
    }
  };

  const handleAcceptLetter = async (id: string) => {
    if (accessToken && !id.startsWith('in-')) {
      try {
        const res = await acceptInboxLetter(accessToken, id);
        router.push(`/chats?conversationId=${res.conversation_id}`);
        return;
      } catch (error) {
        setFeedback({
          type: 'error',
          text: error instanceof Error ? error.message : 'Failed to accept letter.',
        });
        return;
      }
    }
    router.push('/chats');
  };

  const handleRecall = async (id: string) => {
    const target = sent.find((item) => item.id === id);
    if (!target) return;
    if (target.status !== 'in_transit') {
      setFeedback({ type: 'error', text: 'Delivered letters cannot be recalled.' });
      return;
    }
    if (accessToken && !id.startsWith('sent-')) {
      try {
        const res = await recallSentLetter(accessToken, id);
        setSent((prev) =>
          prev.map((item) =>
            item.id === id
              ? { ...item, status: (res.status as LetterItem['status']) || 'recalled' }
              : item
          )
        );
        setFeedback({ type: 'success', text: res.detail });
        return;
      } catch (error) {
        setFeedback({
          type: 'error',
          text: error instanceof Error ? error.message : 'Failed to recall letter.',
        });
        return;
      }
    }
    setSent((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'recalled' } : item))
    );
    setFeedback({
      type: 'success',
      text: 'Letter recalled! The Postman stopped delivery before it reached the recipient.',
    });
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={[styles.flex, Platform.OS === 'android' ? { paddingBottom: androidKbHeight } : null]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={[styles.heroCard, { backgroundColor: '#3B1764', borderColor: '#6D28D9' }]}>
            <PostmanCharacter sending={isSending} />
            <Text style={[styles.heroTitle, { color: '#FFFFFF' }]}>Blushby Postman</Text>
            <Text style={[styles.heroSub, { color: '#F5D0FE' }]}>
              Craft a customized letter and hand it to the Postman, or open letters delivered to you.
            </Text>

            <View style={styles.actionRow}>
              <Pressable
                onPress={() => {
                  setView('compose');
                  setFeedback(null);
                }}
                style={[
                  styles.actionPill,
                  {
                    backgroundColor: view === 'compose' ? colors.accent : colors.backgroundElement,
                  },
                ]}>
                <Text
                  style={[
                    styles.actionPillText,
                    { color: view === 'compose' ? '#FFFFFF' : colors.text },
                  ]}>
                  Send Letter
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setView('inbox');
                  setFeedback(null);
                }}
                style={[
                  styles.actionPill,
                  {
                    backgroundColor: view === 'inbox' ? colors.accent : colors.backgroundElement,
                  },
                ]}>
                <Text
                  style={[
                    styles.actionPillText,
                    { color: view === 'inbox' ? '#FFFFFF' : colors.text },
                  ]}>
                  Receive {unreadCount > 0 ? `(${unreadCount})` : ''}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setView('sent');
                  setFeedback(null);
                }}
                style={[
                  styles.actionPill,
                  {
                    backgroundColor: view === 'sent' ? colors.accent : colors.backgroundElement,
                  },
                ]}>
                <Text
                  style={[
                    styles.actionPillText,
                    { color: view === 'sent' ? '#FFFFFF' : colors.text },
                  ]}>
                  Sent ({sent.length})
                </Text>
              </Pressable>
            </View>
          </View>

          {feedback ? (
            <View
              style={[
                styles.alertBox,
                {
                  backgroundColor: feedback.type === 'error' ? '#FEF2F2' : '#ECFDF5',
                  borderColor: feedback.type === 'error' ? '#FECACA' : '#A7F3D0',
                },
              ]}>
              <Text
                style={{
                  color: feedback.type === 'error' ? '#DC2626' : '#059669',
                  fontSize: 13,
                  fontWeight: '600',
                }}>
                {feedback.text}
              </Text>
            </View>
          ) : null}

          {view === 'compose' ? (
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.label, { color: colors.text }]}>Letter Paper Color</Text>
              <View style={styles.swatchRow}>
                {LETTER_COLORS.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => setLetterColor(item)}
                    style={[
                      styles.swatch,
                      {
                        backgroundColor: item.bg,
                        borderColor: letterColor.id === item.id ? colors.accent : colors.border,
                        borderWidth: letterColor.id === item.id ? 2.5 : 1,
                      },
                    ]}
                  />
                ))}
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Envelope Color</Text>
              <View style={styles.swatchRow}>
                {ENVELOPE_COLORS.map((item) => (
                  <Pressable
                    key={item.id}
                    onPress={() => setEnvelopeColor(item)}
                    style={[
                      styles.swatch,
                      {
                        backgroundColor: item.bg,
                        borderColor: envelopeColor.id === item.id ? colors.accent : colors.border,
                        borderWidth: envelopeColor.id === item.id ? 2.5 : 1,
                      },
                    ]}
                  />
                ))}
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Shine Effect</Text>
              <View style={styles.chipRow}>
                {SHINE_EFFECTS.map((effect) => {
                  const active = shine === effect.id;
                  return (
                    <Pressable
                      key={effect.id}
                      onPress={() => setShine(effect.id)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? colors.accentSoft : colors.backgroundElement,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? colors.accent : colors.textSecondary },
                        ]}>
                        {effect.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Mood Stamp</Text>
              <View style={styles.chipRow}>
                {MOOD_STAMPS.map((item) => {
                  const active = mood.id === item.id;
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => setMood(item)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? colors.accentSoft : colors.backgroundElement,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? colors.accent : colors.textSecondary },
                        ]}>
                        {item.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: colors.text }]}>Your Message</Text>
              <TextInput
                value={message}
                onChangeText={setMessage}
                placeholder="Write something thoughtful for someone out there..."
                placeholderTextColor={colors.textSecondary}
                multiline
                maxLength={500}
                textAlignVertical="top"
                style={[
                  styles.textarea,
                  {
                    color: colors.text,
                    backgroundColor: colors.backgroundElement,
                    borderColor: colors.border,
                  },
                ]}
              />

              <View style={styles.buttonRow}>
                <Pressable
                  onPress={() => setShowPreview((prev) => !prev)}
                  style={[styles.secondaryBtn, { borderColor: colors.border }]}>
                  <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
                    {showPreview ? 'Hide Preview' : 'Preview'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleSend}
                  disabled={isSending}
                  style={[styles.primaryBtn, { backgroundColor: colors.accent }]}>
                  <Text style={styles.primaryBtnText}>
                    {isSending ? 'Sending...' : 'Send via Postman'}
                  </Text>
                </Pressable>
              </View>

              {showPreview ? (
                <View style={[styles.envelopePreview, { backgroundColor: envelopeColor.bg }]}>
                  <View style={styles.waxSeal}>
                    <Ionicons name="heart" size={13} color="#FFFFFF" />
                  </View>
                  <View style={[styles.paperPreview, { backgroundColor: letterColor.bg }]}>
                    <View style={styles.previewMetaRow}>
                      <Text style={styles.airmailLabel}>BLUSHBY AIRMAIL</Text>
                      <Text style={[styles.shineBadgeText, { textTransform: 'none' }]}>
                        {mood.label}
                      </Text>
                    </View>
                    {shine !== 'none' ? (
                      <View style={styles.shineBadge}>
                        <Ionicons name="sparkles" size={12} color="#7C3AED" />
                        <Text style={styles.shineBadgeText}>{shine}</Text>
                      </View>
                    ) : null}
                    <Text style={[styles.paperText, { color: letterColor.text }]}>
                      {message.trim() || 'Your customized letter preview appears here...'}
                    </Text>
                    <Text style={[styles.paperMeta, { color: letterColor.text }]}>
                      {envelopeColor.label} Envelope
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}

          {view === 'inbox' ? (
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Letters Delivered to You</Text>
              {inbox.map((item) => {
                const isOpen = openedId === item.id;
                return (
                  <View key={item.id} style={[styles.letterCard, { borderColor: colors.border }]}>
                    <View style={styles.letterHeader}>
                      <View style={styles.flex}>
                        <Text style={[styles.peerName, { color: colors.text }]}>{item.peer}</Text>
                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                          {item.timeAgo}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleOpenInbox(item.id)}
                        style={[styles.smallBtn, { backgroundColor: colors.accentSoft }]}>
                        <Text style={[styles.smallBtnText, { color: colors.accent }]}>
                          {isOpen ? 'Close' : item.opened ? 'Read' : 'Open'}
                        </Text>
                      </Pressable>
                    </View>
                    {isOpen ? (
                      <View style={[styles.envelopePreview, { backgroundColor: item.envelopeColor.bg }]}>
                        <View style={[styles.paperPreview, { backgroundColor: item.letterColor.bg }]}>
                          <Text style={[styles.paperText, { color: item.letterColor.text }]}>
                            {item.message}
                          </Text>
                          <Pressable
                            onPress={() => handleAcceptLetter(item.id)}
                            style={[styles.acceptBtn, { backgroundColor: colors.accent }]}>
                            <Text style={styles.acceptBtnText}>Accept &amp; Chat</Text>
                          </Pressable>
                        </View>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : null}

          {view === 'sent' ? (
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Sent Letters &amp; Recall</Text>
              {sent.map((item) => {
                const showProfile = expandedRecipientId === item.id;
                const rec = item.recipient;
                return (
                  <View key={item.id} style={[styles.letterCard, { borderColor: colors.border }]}>
                    <View style={styles.letterHeader}>
                      {rec ? (
                        <View style={[styles.recipientAvatar, { backgroundColor: rec.color }]}>
                          <Text style={styles.recipientInitials}>{rec.initials}</Text>
                        </View>
                      ) : null}
                      <View style={styles.flex}>
                        <Text style={[styles.peerName, { color: colors.text }]}>
                          To {rec ? `${rec.name} (${rec.handle})` : item.peer}
                        </Text>
                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                          {rec ? `${rec.location} · ` : ''}Sent {item.timeAgo} ·{' '}
                          {item.status === 'in_transit'
                            ? 'In Transit'
                            : item.status === 'recalled'
                              ? 'Recalled'
                              : 'Delivered'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.sentActionsRow}>
                      {rec ? (
                        <Pressable
                          onPress={() =>
                            setExpandedRecipientId((prev) => (prev === item.id ? null : item.id))
                          }
                          style={[styles.smallBtn, { backgroundColor: colors.accentSoft }]}>
                          <Text style={[styles.smallBtnText, { color: colors.accent }]}>
                            {showProfile ? 'Hide Profile' : 'View Profile'}
                          </Text>
                        </Pressable>
                      ) : null}
                      {item.status === 'in_transit' ? (
                        <Pressable
                          onPress={() => handleRecall(item.id)}
                          style={[styles.smallBtn, { backgroundColor: '#FEF2F2' }]}>
                          <Text style={[styles.smallBtnText, { color: '#DC2626' }]}>Recall Letter</Text>
                        </Pressable>
                      ) : null}
                    </View>

                    {showProfile && rec ? (
                      <View
                        style={[
                          styles.profileSnippet,
                          { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                        ]}>
                        <Text style={[styles.profileSnippetTitle, { color: colors.text }]}>
                          {rec.name} · {rec.handle}
                        </Text>
                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                          {rec.location}
                        </Text>
                        <Text style={[styles.metaText, { color: colors.text }]}>{rec.bio}</Text>
                      </View>
                    ) : null}

                    <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                      {item.message}
                    </Text>
                  </View>
                );
              })}
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    padding: Spacing.three,
    gap: 14,
    paddingBottom: 32,
  },
  heroCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  heroSub: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  actionPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  actionPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  alertBox: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  textarea: {
    minHeight: 100,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    fontSize: 14.5,
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  primaryBtn: {
    flex: 1.4,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  envelopePreview: {
    borderRadius: 16,
    padding: 14,
    paddingTop: 22,
    position: 'relative',
  },
  waxSeal: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#EC4899',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  previewMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  airmailLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: '#7C3AED',
  },
  paperPreview: {
    borderRadius: 12,
    padding: 14,
    minHeight: 100,
    gap: 10,
  },
  shineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(139, 92, 246, 0.14)',
  },
  shineBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7C3AED',
    textTransform: 'capitalize',
  },
  paperText: {
    fontSize: 14,
    lineHeight: 20,
  },
  paperMeta: {
    fontSize: 11.5,
    opacity: 0.65,
    fontWeight: '600',
  },
  letterCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  letterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  peerName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  smallBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  acceptBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  acceptBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '700',
  },
  recipientAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recipientInitials: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  sentActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  profileSnippet: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 3,
  },
  profileSnippetTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
});
