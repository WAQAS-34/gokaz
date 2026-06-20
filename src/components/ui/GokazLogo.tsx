import React from 'react';
import { Image } from 'react-native';

interface Props {
  size?: number;
}

const LOGO_ASPECT_RATIO = 4794 / 988;
const logo = require('@/assets/images/logo.png');

export function GokazLogo({ size = 28 }: Props) {
  return (
    <Image
      source={logo}
      style={{
        width: size * LOGO_ASPECT_RATIO,
        height: size,
      }}
      resizeMode="contain"
      accessibilityLabel="Gokaz"
    />
  );
}
