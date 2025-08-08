import React, { useState, useEffect, useRef } from 'react';
import { FaTimes, FaHeart, FaComment, FaShare, FaBookmark } from 'react-icons/fa';
import { BsThreeDots } from 'react-icons/bs';

const MobilePostViewer = ({ posts, initialIndex = 0, onClose, currentUser }) => {
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [savedPosts, setSavedPosts] = useState(new Set());
  const [comments, setComments] = useState({});
  const scrollContainerRef = useRef(null);

  // Sanitize post data to prevent object rendering errors
  const sanitizePost = (post) => {
    return {
      ...post,
      likes: typeof post.likes === 'number' ? post.likes : (Array.isArray(post.likes) ? post.likes.length : 0),
      user: post.user || { name: 'Unknown User', profileImage: null },
      caption: typeof post.caption === 'string' ? post.caption : '',
      createdAt: post.createdAt || new Date().toISOString()
    };
  };

  // Scroll to initial post on mount
  useEffect(() => {
    if (scrollContainerRef.current && initialIndex > 0) {
      const postHeight = window.innerHeight;
      scrollContainerRef.current.scrollTo({
        top: initialIndex * postHeight,
        behavior: 'smooth'
      });
    }
  }, [initialIndex]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyPress);
    return () => document.removeEventListener('keydown', handleKeyPress);
  }, [onClose]);

  const handleLike = (postId) => {
    setLikedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
    // TODO: Add API call to like/unlike post
  };

  const handleSave = (postId) => {
    setSavedPosts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
    // TODO: Add API call to save/unsave post
  };

  const handleComment = (postId, commentText) => {
    if (commentText.trim()) {
      setComments(prev => ({
        ...prev,
        [postId]: commentText
      }));
      // TODO: Add API call to post comment
      console.log('Comment on post', postId, ':', commentText);
    }
  };

  const formatTime = (timestamp) => {
    try {
      const date = new Date(timestamp);
      const now = new Date();
      const diffInSeconds = Math.floor((now - date) / 1000);
      
      if (diffInSeconds < 60) return 'just now';
      if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
      if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
      if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
      return `${Math.floor(diffInSeconds / 604800)}w`;
    } catch {
      return 'recently';
    }
  };

  const PostCard = ({ post, index }) => {
    const [comment, setComment] = useState('');
    const [showHeartAnimation, setShowHeartAnimation] = useState(false);
    const [lastTap, setLastTap] = useState(0);
    const sanitizedPost = sanitizePost(post);
    const postId = sanitizedPost.id || `post-${index}`;

    const handleDoubleTap = () => {
      const now = Date.now();
      const DOUBLE_PRESS_DELAY = 300;
      
      if (lastTap && (now - lastTap) < DOUBLE_PRESS_DELAY) {
        // Double tap detected
        if (!likedPosts.has(postId)) {
          handleLike(postId);
          setShowHeartAnimation(true);
          setTimeout(() => setShowHeartAnimation(false), 1000);
        }
      } else {
        setLastTap(now);
      }
    };

    const handleCommentSubmit = () => {
      if (comment.trim()) {
        handleComment(postId, comment);
        setComment('');
      }
    };

    return (
      <div className="h-screen bg-black flex flex-col relative">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/50 to-transparent p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src={sanitizedPost.user?.profileImage || `https://ui-avatars.com/api/?name=${sanitizedPost.user?.name || 'User'}&background=random`}
                alt={sanitizedPost.user?.name || 'User'}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-white">
                  {sanitizedPost.user?.name || 'Unknown User'}
                </span>
                <span className="text-xs text-white/80">
                  {formatTime(sanitizedPost.createdAt)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors duration-200">
                <BsThreeDots className="text-white text-lg" />
              </button>
              <button 
                className="p-2 hover:bg-white/10 rounded-full transition-colors duration-200"
                onClick={onClose}
              >
                <FaTimes className="text-white text-lg" />
              </button>
            </div>
          </div>
        </div>

        {/* Media */}
        <div 
          className="flex-1 flex items-center justify-center relative"
          onClick={handleDoubleTap}
        >
          {sanitizedPost.imageUrl ? (
            <img 
              src={sanitizedPost.imageUrl} 
              alt="Post content"
              className="max-w-full max-h-full object-contain"
            />
          ) : sanitizedPost.videoUrl ? (
            <video 
              src={sanitizedPost.videoUrl}
              controls
              className="max-w-full max-h-full object-contain"
              autoPlay
              muted
              loop
              playsInline
            />
          ) : (
            <div className="flex items-center justify-center text-white text-lg">
              <p>No media available</p>
            </div>
          )}
          
          {/* Heart Animation for Double Tap */}
          {showHeartAnimation && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-red-500 text-8xl pointer-events-none z-10 animate-ping">
              <FaHeart className="animate-bounce" />
            </div>
          )}
        </div>

        {/* Bottom Section */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
          {/* Actions */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-4">
              <button 
                className={`text-2xl transition-all duration-200 hover:scale-110 ${likedPosts.has(postId) ? 'text-red-500' : 'text-white'}`}
                onClick={() => handleLike(postId)}
              >
                <FaHeart />
              </button>
              <button className="text-2xl text-white hover:scale-110 transition-all duration-200">
                <FaComment />
              </button>
              <button className="text-2xl text-white hover:scale-110 transition-all duration-200">
                <FaShare />
              </button>
            </div>
            <button 
              className={`text-2xl transition-all duration-200 hover:scale-110 ${savedPosts.has(postId) ? 'text-yellow-400' : 'text-white'}`}
              onClick={() => handleSave(postId)}
            >
              <FaBookmark />
            </button>
          </div>

          {/* Likes count */}
          <div className="mb-2">
            <span className="font-semibold text-sm text-white">
              {sanitizedPost.likes} likes
            </span>
          </div>

          {/* Caption */}
          {sanitizedPost.caption && (
            <div className="mb-3">
              <span className="font-semibold text-sm text-white mr-2">
                {sanitizedPost.user?.name || 'Unknown User'}
              </span>
              <span className="text-sm text-white leading-relaxed">
                {sanitizedPost.caption}
              </span>
            </div>
          )}

          {/* Comment Input */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2">
            <input
              type="text"
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleCommentSubmit()}
              className="flex-1 bg-transparent text-white placeholder-white/70 text-sm outline-none"
            />
            {comment.trim() && (
              <button 
                onClick={handleCommentSubmit}
                className="text-blue-400 hover:text-blue-300 font-semibold text-sm transition-colors duration-200"
              >
                Post
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Safety check for posts - after all hooks
  if (!posts || posts.length === 0) {
    return (
      <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
        <div className="text-white text-center">
          <p>No posts to display</p>
          <button 
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-white text-black rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50">
      <div 
        ref={scrollContainerRef}
        className="h-full overflow-y-auto snap-y snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style jsx>{`
          div::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        
        {posts.map((post, index) => (
          <div key={post.id || `post-${index}`} className="snap-start">
            <PostCard post={post} index={index} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MobilePostViewer;