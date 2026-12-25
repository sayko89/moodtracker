import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getMoodById } from '@/data/moods';

interface SuggestionCardProps {
  moodId: string;
}

export default function SuggestionCard({ moodId }: SuggestionCardProps) {
  const [index, setIndex] = useState(0);
  const mood = getMoodById(moodId);
  if (!mood) return null;

  const suggestion = mood.suggestions[index % mood.suggestions.length];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Shows another suggestion"
      onPress={() => setIndex((i) => i + 1)}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: mood.darkColor },
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconBadge, { backgroundColor: mood.color }]}>
        <Text style={styles.iconText}>💡</Text>
      </View>
      <View style={styles.textBlock}>
        <Text style={styles.label}>Smart Suggestion</Text>
        <Text style={styles.suggestion}>{suggestion}</Text>
        <Text style={styles.hint}>Tap for another</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.75,
  },
  hint: {
    fontSize: 11,
    color: '#777',
    fontFamily: 'Inter_400Regular',
    marginTop: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 18,
  },
  textBlock: {
    flex: 1,
  },
  label: {
    fontSize: 10,
    color: '#AAA',
    fontFamily: 'Inter_500Medium',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 3,
  },
  suggestion: {
    fontSize: 13,
    color: '#2D2D2D',
    fontFamily: 'Inter_400Regular',
    lineHeight: 18,
  },
});
