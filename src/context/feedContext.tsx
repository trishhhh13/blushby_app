import React, { createContext, useContext, useMemo, useState } from 'react';

import { CURRENT_USER, INITIAL_POSTS, type Post } from '@/data/mockSocial';

interface FeedContextValue {
  posts: Post[];
  toggleLike: (postId: string) => void;
  toggleBookmark: (postId: string) => void;
  createPost: (caption: string, tag?: string) => void;
}

const FeedContext = createContext<FeedContextValue | null>(null);

export function FeedProvider({ children }: { children: React.ReactNode }) {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);

  const value = useMemo<FeedContextValue>(() => {
    const toggleLike = (postId: string) => {
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                isLiked: !post.isLiked,
                likes: post.isLiked ? post.likes - 1 : post.likes + 1,
              }
            : post
        )
      );
    };

    const toggleBookmark = (postId: string) => {
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId ? { ...post, isBookmarked: !post.isBookmarked } : post
        )
      );
    };

    const createPost = (caption: string, tag?: string) => {
      const trimmed = caption.trim();
      if (!trimmed) return;

      const newPost: Post = {
        id: `p-${Date.now()}`,
        author: {
          name: CURRENT_USER.name,
          handle: CURRENT_USER.handle,
          initials: CURRENT_USER.initials,
          avatarColor: CURRENT_USER.avatarColor,
        },
        createdAt: 'Just now',
        caption: trimmed,
        tag: tag?.trim() || undefined,
        likes: 0,
        comments: 0,
        isLiked: false,
        isBookmarked: false,
      };

      setPosts((prev) => [newPost, ...prev]);
    };

    return { posts, toggleLike, toggleBookmark, createPost };
  }, [posts]);

  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed() {
  const ctx = useContext(FeedContext);
  if (!ctx) {
    throw new Error('useFeed must be used within a FeedProvider');
  }
  return ctx;
}

