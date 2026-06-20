import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  ActivityIndicator, StyleSheet, Keyboard,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { C, F } from '@/constants/theme';
import { SearchSuggestion } from '@/services/mapbox';
import { useAddressSearch } from '@/hooks/useMapbox';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  label: string;
  dotColor: string;
  value: string;
  proximity?: [number, number];
  onSelect: (suggestion: SearchSuggestion) => void;
  onClear?: () => void;
}

export function AddressAutocomplete({ label, dotColor, value, proximity, onSelect, onClear }: Props) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const { suggestions, isSearching, search, retrieve, clear } = useAddressSearch();

  useEffect(() => {
    setQuery(value);
  }, [value]);

  async function handleChange(text: string) {
    setQuery(text);
    if (!text.trim()) {
      clear();
      setOpen(false);
      onClear?.();
      return;
    }
    setOpen(true);
    await search(text, proximity);
  }

  async function handleSelect(suggestion: SearchSuggestion) {
    Keyboard.dismiss();
    setOpen(false);
    clear();
    const full = await retrieve(suggestion);
    setQuery(full.full_address);
    onSelect(full);
  }

  function handleClear() {
    setQuery('');
    clear();
    setOpen(false);
    onClear?.();
    inputRef.current?.focus();
  }

  return (
   <View>
      <View style={styles.row}>
        <View style={styles.fieldCol}>
          <Text style={styles.label}>{label}</Text>
          <View style={styles.inputBox}>
          <TextInput
            ref={inputRef}
            value={query}
            onChangeText={handleChange}
            onFocus={() => query && suggestions.length > 0 && setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
            placeholder="Rechercher une adresse"
            placeholderTextColor="#999"
            style={styles.input}
            numberOfLines={1}
            // ellipsizeMode="tail"
          />

            {isSearching
          ? <ActivityIndicator size="small" color={C.purple} style={styles.clearBtn} />
          : query.length > 0 && (
            <TouchableOpacity onPress={handleClear} style={styles.clearBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <MaterialIcons name="close" size={18} color="#999" />
            </TouchableOpacity>
          )
        }
        </View>

          {open && suggestions.length > 0 && (
            <ScrollView
              style={styles.dropdown}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
            >
              {suggestions.map((item) => (
                <TouchableOpacity
                  key={item.mapbox_id}
                  style={styles.suggestion}
                  onPress={() => handleSelect(item)}
                >
                  <Text style={styles.suggestionName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.suggestionAddress} numberOfLines={1}>{item.full_address}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
      </View>

        <TouchableOpacity
          style={[styles.gpsBtn, ]}
          // onPress={onLocate}
          activeOpacity={0.7}
        >
          <Ionicons name="locate" size={25} color={dotColor} />
        </TouchableOpacity>
   </View>

    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  inputWrap: { flex: 1, marginRight: 4 },
  label: { fontFamily: F.semi, color: C.navy, fontSize: 13, marginBottom: 4 },
  input: { flex: 1, fontFamily: F.regular, color: '#333', fontSize: 14 },
  clearBtn: { marginRight: 12 },

    gpsBtn: {
    width: 40,
    height: 40,
    borderRadius: 40,
    borderWidth: 1.5,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf:"flex-end",
    borderColor:C.grayCard
  },
  dropdown: {
    marginTop: 4,
    backgroundColor: C.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E0F5',
    maxHeight: 220,
    zIndex: 999,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    position:"absolute",
    shadowOffset: { width: 0, height: 4 },
    top: 70,
    left: 0,
    right: 0,
  },
    inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 10,
    paddingLeft: 12,

    height: 46,
  },
    fieldCol: { flex: 1, position: 'relative' },

  suggestion: { padding: 12, borderBottomWidth: 0.5, borderBottomColor: '#F0EBF8' },
  suggestionName: { fontFamily: F.semi, color: '#333', fontSize: 13 },
  suggestionAddress: { fontFamily: F.regular, color: '#888', fontSize: 11, marginTop: 2 },
});
