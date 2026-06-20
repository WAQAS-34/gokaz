import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle, View } from 'react-native';
import { C, F } from '@/constants/theme';

type Variant = 'primary' | 'orange' | 'purple' | 'danger' | 'outline';

interface Props {
  title?: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  children?:any
}

const BG: Record<Variant, string> = {
  primary: C.purple,
  orange: C.orange,
  purple: C.purple,
  danger: C.error,
  outline: 'transparent',
};

export function Btn({ title, onPress, variant = 'primary', loading = false, disabled = false, style = {},children }: Props) {
  const bg = BG[variant];
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        {
          height: 54, borderRadius: 12,
          alignItems: 'center', justifyContent: 'center',
          backgroundColor: bg,
          opacity: disabled || loading ? 0.6 : 1,
        },
        isOutline && { borderWidth: 1.5, borderColor: C.orange },
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={C.white} />
        : <View>
          {
            title&&(
          <Text style={{ fontFamily: F.bold, fontSize: 15, color: isOutline ? C.orange : C.white }}>{title}</Text>

            )
          }

          {children}
        </View>
      }
    </TouchableOpacity>
  );
}
