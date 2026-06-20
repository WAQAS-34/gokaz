import React from "react";
import {
  View,
  Text,
  TextInput,
  KeyboardTypeOptions,
  ViewStyle,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C, F } from "@/constants/theme";

type InputIcon = keyof typeof Ionicons.glyphMap | ImageSourcePropType;

interface Props {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  secure?: boolean;
  keyboard?: KeyboardTypeOptions;
  icon?: InputIcon;
  style?: ViewStyle;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  iconColor?:string

}


export function Input({
  label,
  value,
  onChange,
  placeholder,
  secure = false,
  keyboard = "default",
  icon,
  style,
  rightIcon,
  onRightPress,
  iconColor
}: Props) {
  return (
    <View style={{ marginBottom: 14 }}>
      {label && (
        <Text
          style={{
            fontFamily: F.semi,
            fontSize: 12,
            color: C.darkGray,
            marginBottom: 6,
            letterSpacing: 0.8,
          }}
        >
          {label}
        </Text>
      )}
      <View
        style={[
          {
            flexDirection: "row",
            alignItems: "center",
            borderRadius: 12,
            paddingHorizontal: 14,
            borderWidth: 1,
            minHeight: 50,
             backgroundColor: C.white, borderColor: C.lightGray
          },

          style,
        ]}
      >
        {icon ? (
          typeof icon === "string" ? (
            <Ionicons name={icon} size={20} color={iconColor|| C.darkGray} style={{ marginRight: 10 }} />
          ) : (
            <Image source={icon} style={{ width: 20, height: 20, marginRight: 10 }} resizeMode="contain" />
          )
        ) : null}
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={C.darkGray}
          secureTextEntry={secure}
          keyboardType={keyboard}
          autoCapitalize="none"
          style={{
            flex: 1,
            fontFamily: F.regular,
            color: C.black,
            fontSize: 14,
            paddingVertical: 8,
          }}
        />
        {rightIcon && (
          <TouchableOpacity
          onPress={onRightPress}
          hitSlop={20}
          disabled={!onRightPress}
          >
            <Ionicons name={rightIcon} size={20} color={C.black} />
          </TouchableOpacity>
        ) }
      </View>
    </View>
  );
}
