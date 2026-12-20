import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { type Post } from '@/data/mockSocial';
import { useTheme } from '@/hooks/useTheme';

interface PostCardProps {
  post: Post;
  onToggleLike: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

export function PostCard({ post, onToggleLike, onToggleBookmark }: PostCardProps) {
  const colors = useTheme();

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${post.author.name} on Blushby: "${post.caption}"`,
      });
    } catch {
      // Ignore dismissed share sheet
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: post.author.avatarColor }]}>
          <Text style={styles.avatarText}>{post.author.initials}</Text>
        </View>
        <View style={styles.authorMeta}>
          <View style={styles.nameRow}>
            <Text style={[styles.authorName, { color: colors.text }]}>{post.author.name}</Text>
            <Text style={[styles.dot, { color: colors.textSecondary }]}>•</Text>
            <Text style={[styles.time, { color: colors.textSecondary }]}>{post.createdAt}</Text>
          </View>
          <Text style={[styles.handle, { color: colors.textSecondary }]}>{post.author.handle}</Text>
        </View>
        {post.tag ? (
          <View style={[styles.tagPill, { backgroundColor: colors.accentSoft }]}>
            <Text style={[styles.tagText, { color: colors.accent }]}>#{post.tag}</Text>
          </View>
        ) : null}
      </View>

      <Text style={[styles.caption, { color: colors.text }]}>{post.caption}</Text>

      {post.imageUrl ? (
        <Image
          source={{ uri: post.imageUrl }}
          style={[styles.postImage, { backgroundColor: colors.backgroundElement }]}
          contentFit="cover"
          transition={200}
        />
      ) : null}

      <View style={styles.actions}>
        <View style={styles.leftActions}>
          <Pressable
            onPress={() => onToggleLike(post.id)}
            hitSlop={8}
            style={styles.actionButton}>
            <Ionicons
              name={post.isLiked ? 'heart' : 'heart-outline'}
              size={22}
              color={post.isLiked ? colors.like : colors.textSecondary}
            />
            <Text
              style={[
                styles.actionCount,
                { color: post.isLiked ? colors.like : colors.textSecondary },
              ]}>
              {post.likes}
            </Text>
          </Pressable>

          <Pressable hitSlop={8} style={styles.actionButton}>
            <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
            <Text style={[styles.actionCount, { color: colors.textSecondary }]}>
              {post.comments}
            </Text>
          </Pressable>

          <Pressable onPress={handleShare} hitSlop={8} style={styles.actionButton}>
            <Ionicons name="paper-plane-outline" size={20} color={colors.textSecondary} />
          </Pressable>
        </View>

        <Pressable onPress={() => onToggleBookmark(post.id)} hitSlop={8}>
          <Ionicons
            name={post.isBookmarked ? 'bookmark' : 'bookmark-outline'}
            size={21}
            color={post.isBookmarked ? colors.accent : colors.textSecondary}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  authorMeta: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  authorName: {
    fontSize: 15,
    fontWeight: '700',
  },
  dot: {
    fontSize: 12,
  },
  time: {
    fontSize: 12,
  },
  handle: {
    fontSize: 13,
  },
  tagPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
  },
  caption: {
    fontSize: 15,
    lineHeight: 22,
  },
  postImage: {
    width: '100%',
    height: 240,
    borderRadius: 16,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionCount: {
    fontSize: 13,
    fontWeight: '600',
  },
});

