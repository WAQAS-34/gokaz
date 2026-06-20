import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { C, F } from "@/constants/theme";

interface Option {
  label: string;
  value: string;
}

interface Props {
  label: string;
  value: string;
  placeholder: string;
  options: Option[];
  onChange: (value: string) => void;
  style?: ViewStyle;
  width?:any
}

export function Dropdown({
  label,
  value,
  placeholder,
  options,
  onChange,
  style,
  width="65%"
}: Props) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  function select(value: string) {
    onChange(value);
    setOpen(false);
  }

  return (
    <View style={[{zIndex: open ? 20 : 1 ,width:width}, style]}>
      <View >

        <TouchableOpacity
          onPress={() => setOpen((current) => !current)}
          activeOpacity={0.85}
          style={{
            flex: 1,
            minHeight: 50,
            paddingHorizontal: 14,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#ECE8F2",
            backgroundColor: C.white,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              flex: 1,
              fontFamily: F.regular,
            fontSize: 14,
              color: selected ? C.navy : C.darkGray,
            }}
          >
            {selected?.label ?? placeholder}
          </Text>
          <Ionicons
            name={open ? "chevron-up" : "chevron-down"}
            size={20}
            color={C.navy}
          />
        </TouchableOpacity>


      {open && (
        <View
          style={{
            position: "absolute",
            top: 50,
            left: 0,
            right: 0,
            zIndex: 30,
            marginTop: 8,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#ECE8F2",
            backgroundColor: C.white,
            overflow: "hidden",
            maxHeight: 220,
            shadowColor: "#170A3D",
            shadowOpacity: 0.12,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          }}
        >
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={options.length > 4}
          >
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                onPress={() => select(option.value)}
                activeOpacity={0.85}
                style={{
                  minHeight: 44,
                  paddingHorizontal: 18,
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: option.value === value ? "#F8F4FF" : C.white,
                }}
              >
                <Text
                  style={{
                    flex: 1,
                    fontFamily: F.regular,
                    fontSize: 14,
                    color: option.value === value ? C.purple : C.navy,
                  }}
                >
                  {option.label}
                </Text>
                {option.value === value && (
                  <Ionicons name="checkmark" size={18} color={C.purple} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
      </View>
    </View>
  );
}
