import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  FlatList,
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

import { Spacing } from '@/constants/theme';
import { useAuth } from '@/context/authContext';
import { useTheme } from '@/hooks/useTheme';
import {
  fetchConversationDetail,
  fetchConversations,
  leaveAnonymousChat,
  sendChatMessage,
} from '@/lib/api';

interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
}

interface Conversation {
  id: string;
  name: string;
  initials: string;
  color: string;
  preview: string;
  timeAgo: string;
  unread: boolean;
  isAnonymous?: boolean;
  messages: ChatMessage[];
}

const INITIAL_CHATS: Conversation[] = [
  {
    id: 'c-1',
    name: 'Aanya',
    initials: 'AA',
    color: '#EC4899',
    preview: 'Loved the lavender envelope you sent!',
    timeAgo: '4m ago',
    unread: true,
    messages: [
      { id: 'm1', from: 'them', text: 'Hey! Just opened your letter.' },
      { id: 'm2', from: 'them', text: 'Loved the lavender envelope you sent!' },
    ],
  },
  {
    id: 'c-2',
    name: 'Rohan',
    initials: 'RO',
    color: '#8B5CF6',
    preview: 'Which city are you writing from?',
    timeAgo: '1h ago',
    unread: false,
    messages: [
      { id: 'm3', from: 'me', text: 'Sending rainy evening vibes!' },
      { id: 'm4', from: 'them', text: 'Which city are you writing from?' },
    ],
  },
];

export default function ChatsScreen() {
  const colors = useTheme();
  const { accessToken } = useAuth();
  const { conversationId } = useLocalSearchParams<{ conversationId?: string }>();
  const [chats, setChats] = useState<Conversation[]>(INITIAL_CHATS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [androidKbHeight, setAndroidKbHeight] = useState(0);
  const activeId = selectedId === '' ? null : (selectedId ?? conversationId ?? null);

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

    fetchConversations(accessToken)
      .then((list) => {
        if (cancelled) return;
        setChats(
          list.map((item) => ({
            id: item.id,
            name: item.peer_name,
            initials: item.peer_initials,
            color: item.peer_color,
            preview: item.latest_message || 'Say hello!',
            timeAgo: item.latest_at
              ? new Date(item.latest_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '',
            unread: item.unread_count > 0,
            isAnonymous: item.is_anonymous,
            messages: [],
          }))
        );
      })
      .catch(() => {
        // Keep sample chats if backend chats route is not deployed yet
      });

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  useEffect(() => {
    if (!accessToken || !activeId || activeId.startsWith('c-')) return;
    let cancelled = false;

    fetchConversationDetail(accessToken, activeId)
      .then((detail) => {
        if (cancelled) return;
        setChats((prev) => {
          const exists = prev.some((c) => c.id === detail.id);
          const mapped: Conversation = {
            id: detail.id,
            name: detail.peer_name,
            initials: detail.peer_initials,
            color: detail.peer_color,
            preview: detail.messages[detail.messages.length - 1]?.text || 'Say hello!',
            timeAgo: 'Now',
            unread: false,
            isAnonymous: detail.is_anonymous,
            messages: detail.messages.map((m) => ({
              id: m.id,
              from: m.from_me ? 'me' : 'them',
              text: m.text,
            })),
          };
          if (!exists) return [mapped, ...prev];
          return prev.map((c) => (c.id === detail.id ? mapped : c));
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [accessToken, activeId]);

  const activeChat = chats.find((item) => item.id === activeId) || null;

  const handleOpenChat = (chat: Conversation) => {
    setSelectedId(chat.id);
    setChats((prev) =>
      prev.map((item) => (item.id === chat.id ? { ...item, unread: false } : item))
    );
  };

  const handleSendReply = async () => {
    const text = draft.trim();
    if (!text || !activeChat) return;

    setDraft('');

    if (accessToken && !activeChat.id.startsWith('c-')) {
      try {
        const sent = await sendChatMessage(accessToken, activeChat.id, text);
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === activeChat.id
              ? {
                  ...chat,
                  preview: sent.text,
                  timeAgo: 'Just now',
                  messages: [
                    ...chat.messages,
                    { id: sent.id, from: 'me', text: sent.text },
                  ],
                }
              : chat
          )
        );
        return;
      } catch {
        // Fallback to optimistic update
      }
    }

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat.id
          ? {
              ...chat,
              preview: text,
              timeAgo: 'Just now',
              messages: [...chat.messages, { id: `m-${Date.now()}`, from: 'me', text }],
            }
          : chat
      )
    );
  };

  const handleBackFromChat = () => {
    if (activeChat?.isAnonymous) {
      setChats((prev) => prev.filter((item) => item.id !== activeChat.id));
      if (accessToken && !activeChat.id.startsWith('c-')) {
        leaveAnonymousChat(accessToken, activeChat.id).catch(() => {});
      }
    }
    setSelectedId('');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          {activeChat ? (
            <Pressable
              onPress={handleBackFromChat}
              hitSlop={10}
              accessibilityLabel="Back to chats"
              style={styles.backIconBtn}>
              <Ionicons name="arrow-back" size={22} color={colors.text} />
            </Pressable>
          ) : null}
          <Text style={[styles.title, { color: colors.text }]}>
            {activeChat ? activeChat.name : 'Chats'}
          </Text>
        </View>
      </View>

      {activeChat ? (
        <KeyboardAvoidingView
          style={[styles.flex, Platform.OS === 'android' ? { paddingBottom: androidKbHeight } : null]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}>
          <ScrollView contentContainerStyle={styles.thread}>
            {activeChat.messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.bubble,
                  msg.from === 'me'
                    ? [styles.bubbleMe, { backgroundColor: colors.accent }]
                    : [styles.bubbleThem, { backgroundColor: colors.card, borderColor: colors.border }],
                ]}>
                <Text
                  style={{
                    color: msg.from === 'me' ? '#FFFFFF' : colors.text,
                    fontSize: 14,
                    lineHeight: 20,
                  }}>
                  {msg.text}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View style={[styles.composerBar, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder={`Message ${activeChat.name}...`}
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.replyInput,
                { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}
            />
            <Pressable
              onPress={handleSendReply}
              style={[styles.sendBtn, { backgroundColor: colors.accent }]}>
              <Text style={styles.sendBtnText}>Send</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleOpenChat(item)}
              style={[
                styles.row,
                {
                  borderBottomColor: colors.border,
                  backgroundColor: item.unread ? colors.backgroundElement : colors.background,
                },
              ]}>
              <View style={[styles.avatar, { backgroundColor: item.color }]}>
                <Text style={styles.avatarText}>{item.initials}</Text>
              </View>
              <View style={styles.body}>
                <View style={styles.rowTop}>
                  <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                  <Text style={[styles.time, { color: colors.textSecondary }]}>{item.timeAgo}</Text>
                </View>
                <Text
                  numberOfLines={1}
                  style={[
                    styles.preview,
                    {
                      color: item.unread ? colors.text : colors.textSecondary,
                      fontWeight: item.unread ? '600' : '400',
                    },
                  ]}>
                  {item.preview}
                </Text>
              </View>
              {item.unread ? <View style={[styles.unreadDot, { backgroundColor: colors.accent }]} /> : null}
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No conversations yet. Send a letter or try Anonymous Match!
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backIconBtn: {
    padding: 4,
    borderRadius: 999,
  },
  thread: {
    padding: Spacing.three,
    gap: 10,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bubbleThem: {
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  replyInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
  sendBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  sendBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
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
  body: {
    flex: 1,
    gap: 3,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  time: {
    fontSize: 12,
  },
  preview: {
    fontSize: 13.5,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  empty: {
    padding: 36,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
