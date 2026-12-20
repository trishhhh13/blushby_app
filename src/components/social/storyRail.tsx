import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { type Story } from '@/data/mockSocial';
import { useTheme } from '@/hooks/useTheme';

interface StoryRailProps {
  stories: Story[];
  onPressStory?: (story: Story) => void;
}

export function StoryRail({ stories, onPressStory }: StoryRailProps) {
  const colors = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={[styles.wrapper, { borderBottomColor: colors.border }]}>
      {stories.map((story) => (
        <TouchableOpacity
          key={story.id}
          activeOpacity={0.75}
          onPress={() => onPressStory?.(story)}
          style={styles.storyItem}>
          <View
            style={[
              styles.ring,
              {
                borderColor: story.hasUnseen ? colors.accent : colors.border,
                borderStyle: story.isOwn ? 'dashed' : 'solid',
              },
            ]}>
            <View style={[styles.avatar, { backgroundColor: story.isOwn ? colors.accentSoft : story.color }]}>
              <Text
                style={[
                  styles.initials,
                  { color: story.isOwn ? colors.accent : '#FFFFFF', fontSize: story.isOwn ? 22 : 16 },
                ]}>
                {story.initials}
              </Text>
            </View>
          </View>
          <Text numberOfLines={1} style={[styles.name, { color: colors.textSecondary }]}>
            {story.name}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  container: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: 14,
  },
  storyItem: {
    alignItems: 'center',
    width: 68,
    gap: 6,
  },
  ring: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontWeight: '700',
  },
  name: {
    fontSize: 12,
    fontWeight: '500',
  },
});

