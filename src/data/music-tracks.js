export const MUSIC_TRACKS = [
  {
    id: 'happy-celebration',
    name: 'Happy Celebration',
    emoji: '🎂',
    description: 'Upbeat, cheerful birthday vibe',
    category: 'celebration',
    // We'll use placeholder URLs - user can add real MP3s later
    url: '/music/happy-celebration.mp3',
  },
  {
    id: 'gentle-piano',
    name: 'Gentle Piano',
    emoji: '🎵',
    description: 'Soft, emotional piano melody',
    category: 'emotional',
    url: '/music/gentle-piano.mp3',
  },
  {
    id: 'upbeat-party',
    name: 'Upbeat Party',
    emoji: '💃',
    description: 'Energetic party music',
    category: 'celebration',
    url: '/music/upbeat-party.mp3',
  },
  {
    id: 'romantic-strings',
    name: 'Romantic Strings',
    emoji: '🌹',
    description: 'Beautiful string orchestra',
    category: 'romantic',
    url: '/music/romantic-strings.mp3',
  },
  {
    id: 'festive-bells',
    name: 'Festive Bells',
    emoji: '🎄',
    description: 'Holiday bells and chimes',
    category: 'festive',
    url: '/music/festive-bells.mp3',
  },
  {
    id: 'dreamy-ambient',
    name: 'Dreamy Ambient',
    emoji: '✨',
    description: 'Ethereal ambient soundscape',
    category: 'ambient',
    url: '/music/dreamy-ambient.mp3',
  },
  {
    id: 'acoustic-joy',
    name: 'Acoustic Joy',
    emoji: '🎸',
    description: 'Warm acoustic guitar melody',
    category: 'celebration',
    url: '/music/acoustic-joy.mp3',
  },
  {
    id: 'lullaby',
    name: 'Sweet Lullaby',
    emoji: '🌙',
    description: 'Gentle, soothing lullaby',
    category: 'ambient',
    url: '/music/lullaby.mp3',
  },
];

export function getTrackById(trackId) {
  return MUSIC_TRACKS.find(t => t.id === trackId);
}

export function getTracksByCategory(category) {
  return MUSIC_TRACKS.filter(t => t.category === category);
}
