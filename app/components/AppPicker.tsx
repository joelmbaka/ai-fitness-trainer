import React, { useMemo, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';

export type AppPickerItem<T extends string = string> = {
  label: string;
  value: T;
};

interface AppPickerProps<T extends string = string> {
  items: AppPickerItem<T>[];
  selectedValue: T | '';
  onValueChange: (value: T) => void;
  placeholder?: string;
  modalTitle?: string;
  buttonStyle?: any;
  textStyle?: any;
  buttonClassName?: string;
  textClassName?: string;
  testID?: string;
}

function AppPicker<T extends string = string>({
  items,
  selectedValue,
  onValueChange,
  placeholder = 'Select an option',
  modalTitle,
  buttonStyle,
  textStyle,
  buttonClassName,
  textClassName,
  testID,
}: AppPickerProps<T>) {
  const [open, setOpen] = useState(false);

  const selectedLabel = useMemo(() => {
    const found = items.find((i) => i.value === selectedValue);
    return found?.label ?? '';
  }, [items, selectedValue]);

  const handleOpen = () => {
    setOpen(true);
    try { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
  };

  const handleSelect = (value: T) => {
    onValueChange(value);
    try { Haptics.selectionAsync(); } catch {}
    setOpen(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        testID={testID}
        onPress={handleOpen}
        className={`border border-[#ccc] rounded-[12px] bg-white py-3 px-[14px] flex-row items-center justify-between ${buttonClassName ?? ''}`}
        style={buttonStyle}
      >
        <Text
          className={`${textClassName ?? ''} ${!selectedLabel ? 'text-[#999]' : 'text-[#333]'} text-[16px]`}
          style={textStyle}
        >
          {selectedLabel || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color="#4a90e2" />
      </Pressable>

      <Modal visible={open} animationType="fade" transparent>
        <View className="flex-1 justify-end">
          <Pressable className="absolute inset-0" onPress={() => setOpen(false)}>
            <BlurView intensity={30} tint="dark" style={{ flex: 1 }} />
          </Pressable>

          <View className="bg-white pt-[10px] px-[16px] pb-[12px] rounded-t-[20px] shadow-lg" style={{ elevation: 10 }}>
            <View className="self-center w-[40px] h-[4px] rounded-[2px] bg-[#ddd] mb-2" />

            {modalTitle ? (
              <Text className="text-center text-[16px] font-semibold text-[#333] mb-[10px]">{modalTitle}</Text>
            ) : null}

            <ScrollView
              style={{ maxHeight: Platform.select({ ios: 420, android: 420, default: 420 }) as number }}
              contentContainerStyle={{ paddingVertical: 6 }}
              showsVerticalScrollIndicator={false}
            >
              {items.map((item) => {
                const selected = item.value === selectedValue;
                return (
                  <Pressable
                    key={item.value}
                    onPress={() => handleSelect(item.value)}
                    className={`py-[14px] px-[12px] rounded-[12px] items-center justify-center flex-row gap-2 mb-2 ${selected ? 'bg-[rgba(74,144,226,0.08)]' : ''}`}
                  >
                    <Text className={`flex-1 text-center text-[16px] ${selected ? 'text-[#4a90e2] font-semibold' : 'text-[#333]'}`}>{item.label}</Text>
                    {selected ? <Ionicons name="checkmark-circle" size={20} color="#4a90e2" /> : null}
                  </Pressable>
                );
              })}
              <View className="h-[6px]" />
            </ScrollView>

            <Pressable onPress={() => setOpen(false)} className="mt-[6px] self-center flex-row items-center gap-[6px] py-2 px-3 rounded-full bg-[rgba(74,144,226,0.08)]">
              <Ionicons name="close" size={18} color="#4a90e2" />
              <Text className="text-[#4a90e2] font-semibold">Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

export default AppPicker;
