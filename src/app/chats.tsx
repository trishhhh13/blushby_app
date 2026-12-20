import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

interface Conversation {
  id: string;
  name: string;
  initials: string;
  color: string;
  preview: string;
  timeAgo: string;
  unread: boolean;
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
  },
  {
    id: 'c-2',
    name: 'Rohan',
    initials: 'RO',
    color: '#8B5CF6',
    preview: 'Which city are you writing from?',
    timeAgo: '1h ago',
    unread: false,
  },
];

export default function ChatsScreen() {
  const colors = useTheme();
  const [chats, setChats] = useState<Conversation[]>(INITIAL_CHATS);
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const handleOpenChat = (chat: Conversation) => {
    setSelectedName(chat.name);
    setChats((prev) =>
      prev.map((item) => (item.id === chat.id ? { ...item, unread: false } : item))
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>Chats</Text>
      </View>

      {selectedName ? (
        <View style={[styles.banner, { backgroundColor: colors.accentSoft }]}>
          <Text style={[styles.bannerText, { color: colors.accent }]}>
            Opened conversation with {selectedName} — messaging screen connects here.
          </Text>
        </View>
      ) : null}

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  banner: {
    margin: Spacing.three,
    padding: 12,
    borderRadius: 12,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '600',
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
