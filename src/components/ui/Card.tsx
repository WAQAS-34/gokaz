import React from 'react';
import { View, TouchableOpacity, ViewStyle } from 'react-native';
import { C } from '@/constants/theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}

export function Card({ children, style = {}, onPress }: Props) {
  const s: ViewStyle[] = [
    { backgroundColor: C.purpleMid, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.purpleLight },
    style,
  ];
  if (onPress) return <TouchableOpacity onPress={onPress} style={s}>{children}</TouchableOpacity>;
  return <View style={s}>{children}</View>;
}
