export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  bio: string;
  avatarColor: string;
  initials: string;
  followers: number;
  following: number;
}

export interface Story {
  id: string;
  name: string;
  initials: string;
  color: string;
  hasUnseen: boolean;
  isOwn?: boolean;
}

export interface Post {
  id: string;
  author: {
    name: string;
    handle: string;
    initials: string;
    avatarColor: string;
  };
  createdAt: string;
  caption: string;
  tag?: string;
  imageUrl?: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  isBookmarked: boolean;
}

export interface ActivityItem {
  id: string;
  type: 'like' | 'comment' | 'follow';
  actorName: string;
  actorInitials: string;
  actorColor: string;
  message: string;
  timeAgo: string;
}

export const CURRENT_USER: UserProfile = {
  id: 'me',
  name: 'Trishala',
  handle: '@trishala',
  bio: 'Building Blushby ✨ Sharing aesthetics, daily moments & good vibes.',
  avatarColor: '#F43F5E',
  initials: 'TR',
  followers: 1240,
  following: 318,
};

export const INITIAL_STORIES: Story[] = [
  { id: 's0', name: 'Your Story', initials: '+', color: '#F43F5E', hasUnseen: false, isOwn: true },
  { id: 's1', name: 'Aanya', initials: 'AA', color: '#EC4899', hasUnseen: true },
  { id: 's2', name: 'Rohan', initials: 'RO', color: '#8B5CF6', hasUnseen: true },
  { id: 's3', name: 'Meera', initials: 'ME', color: '#F59E0B', hasUnseen: true },
  { id: 's4', name: 'Kabir', initials: 'KA', color: '#10B981', hasUnseen: false },
  { id: 's5', name: 'Zoya', initials: 'ZO', color: '#3B82F6', hasUnseen: false },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'p1',
    author: {
      name: 'Aanya Sharma',
      handle: '@aanya.s',
      initials: 'AS',
      avatarColor: '#EC4899',
    },
    createdAt: '18m ago',
    caption: 'Golden hour coffee & slow mornings before the city wakes up. Nothing beats this calm.',
    tag: 'Lifestyle',
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    likes: 142,
    comments: 19,
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: 'p2',
    author: {
      name: 'Rohan Verma',
      handle: '@rohanv',
      initials: 'RV',
      avatarColor: '#8B5CF6',
    },
    createdAt: '2h ago',
    caption: 'Weekend photo walk around the old town. Loving the warm pastel tones on every corner.',
    tag: 'Photography',
    imageUrl: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=900&q=80',
    likes: 289,
    comments: 34,
    isLiked: true,
    isBookmarked: true,
  },
  {
    id: 'p3',
    author: {
      name: 'Meera Nair',
      handle: '@meeranair',
      initials: 'MN',
      avatarColor: '#F59E0B',
    },
    createdAt: '5h ago',
    caption: 'Just finished redesigning my desk setup with soft warm lighting and fresh blooms 🌸',
    tag: 'Aesthetic',
    likes: 96,
    comments: 12,
    isLiked: false,
    isBookmarked: false,
  },
];

export const TRENDING_TOPICS = [
  { id: 't1', label: 'Aesthetic', postsCount: '12.4k posts' },
  { id: 't2', label: 'Photography', postsCount: '8.9k posts' },
  { id: 't3', label: 'DailyVibes', postsCount: '21.1k posts' },
  { id: 't4', label: 'TravelDiaries', postsCount: '6.3k posts' },
  { id: 't5', label: 'Minimal', postsCount: '4.7k posts' },
  { id: 't6', label: 'Creators', postsCount: '15.2k posts' },
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'a1',
    type: 'like',
    actorName: 'Aanya Sharma',
    actorInitials: 'AS',
    actorColor: '#EC4899',
    message: 'liked your recent post',
    timeAgo: '4m',
  },
  {
    id: 'a2',
    type: 'follow',
    actorName: 'Kabir Mehta',
    actorInitials: 'KM',
    actorColor: '#10B981',
    message: 'started following you',
    timeAgo: '27m',
  },
  {
    id: 'a3',
    type: 'comment',
    actorName: 'Meera Nair',
    actorInitials: 'MN',
    actorColor: '#F59E0B',
    message: 'commented: "Love the Blushby aesthetic!"',
    timeAgo: '1h',
  },
  {
    id: 'a4',
    type: 'like',
    actorName: 'Zoya Khan',
    actorInitials: 'ZK',
    actorColor: '#3B82F6',
    message: 'liked your story',
    timeAgo: '3h',
  },
];

