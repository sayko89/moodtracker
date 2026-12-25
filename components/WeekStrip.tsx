import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { HistoryEntry } from '@/types';
import { getLastSevenDays } from '@/utils/analytics';

export default function WeekStrip({ history }: { history: HistoryEntry[] }) {
  const days = getLastSevenDays(history);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Last 7 Days</Text>
      <View style={styles.row}>
        {days.map((day, index) => {
          const isToday = index === days.length - 1;
          return (
            <View
              key={day.date}
              style={styles.day}
              accessible
              accessibilityLabel={`${day.date}: ${day.mood ? day.mood.label : 'no check-in'}`}
            >
              <View
                style={[
                  styles.circle,
                  day.mood && { backgroundColor: day.mood.color },
                  isToday && styles.today,
                ]}
              >
                <Text style={day.mood ? styles.emoji : styles.empty}>
                  {day.mood ? day.mood.emoji : '·'}
                </Text>
              </View>
              <Text style={[styles.weekday, isToday && styles.weekdayToday]}>{day.weekday}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#7C6FF7',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
    fontFamily: 'Inter_700Bold',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  day: {
    alignItems: 'center',
  },
  circle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F4F2FC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  today: {
    borderColor: '#7C6FF7',
  },
  emoji: {
    fontSize: 18,
  },
  empty: {
    fontSize: 18,
    color: '#B9B0DD',
  },
  weekday: {
    fontSize: 11,
    color: '#777',
    fontFamily: 'Inter_500Medium',
    marginTop: 5,
  },
  weekdayToday: {
    color: '#7C6FF7',
  },
});
