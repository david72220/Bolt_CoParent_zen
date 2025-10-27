import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react-native';
import { Colors } from '@/constants/colors';

interface TimePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (time: string) => void;
  selectedTime?: string;
}

export default function TimePicker({ visible, onClose, onSelect, selectedTime }: TimePickerProps) {
  const parseTime = (timeStr?: string) => {
    if (!timeStr) {
      const now = new Date();
      return { hour: now.getHours(), minute: Math.floor(now.getMinutes() / 5) * 5 };
    }
    const [hour, minute] = timeStr.split(':').map(Number);
    return { hour, minute };
  };

  const initialTime = parseTime(selectedTime);
  const [selectedHour, setSelectedHour] = useState(initialTime.hour);
  const [selectedMinute, setSelectedMinute] = useState(initialTime.minute);

  const hourScrollRef = useRef<ScrollView>(null);
  const minuteScrollRef = useRef<ScrollView>(null);

  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

  const ITEM_HEIGHT = 50;

  useEffect(() => {
    if (visible) {
      setTimeout(() => {
        hourScrollRef.current?.scrollTo({
          y: selectedHour * ITEM_HEIGHT,
          animated: false,
        });
        minuteScrollRef.current?.scrollTo({
          y: (selectedMinute / 5) * ITEM_HEIGHT,
          animated: false,
        });
      }, 100);
    }
  }, [visible]);

  const handleConfirm = () => {
    const timeString = `${String(selectedHour).padStart(2, '0')}:${String(selectedMinute).padStart(2, '0')}`;
    onSelect(timeString);
    onClose();
  };

  const handleHourScroll = (event: any) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    if (index >= 0 && index < hours.length) {
      setSelectedHour(hours[index]);
    }
  };

  const handleMinuteScroll = (event: any) => {
    const y = event.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    if (index >= 0 && index < minutes.length) {
      setSelectedMinute(minutes[index]);
    }
  };

  const scrollToHour = (hour: number) => {
    setSelectedHour(hour);
    hourScrollRef.current?.scrollTo({
      y: hour * ITEM_HEIGHT,
      animated: true,
    });
  };

  const scrollToMinute = (minute: number) => {
    setSelectedMinute(minute);
    minuteScrollRef.current?.scrollTo({
      y: (minute / 5) * ITEM_HEIGHT,
      animated: true,
    });
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Select Time</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={Colors.text.secondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.pickerContainer}>
            <View style={styles.pickerColumn}>
              <Text style={styles.columnLabel}>Hour</Text>
              <View style={styles.scrollWrapper}>
                <View style={styles.selectionIndicator} />
                <ScrollView
                  ref={hourScrollRef}
                  style={styles.scrollView}
                  contentContainerStyle={[
                    styles.scrollContent,
                    { paddingVertical: ITEM_HEIGHT * 2 },
                  ]}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={ITEM_HEIGHT}
                  decelerationRate="fast"
                  onMomentumScrollEnd={handleHourScroll}
                >
                  {hours.map((hour) => (
                    <TouchableOpacity
                      key={hour}
                      style={[
                        styles.timeItem,
                        { height: ITEM_HEIGHT },
                      ]}
                      onPress={() => scrollToHour(hour)}
                    >
                      <Text
                        style={[
                          styles.timeText,
                          selectedHour === hour && styles.selectedTimeText,
                        ]}
                      >
                        {String(hour).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            <Text style={styles.separator}>:</Text>

            <View style={styles.pickerColumn}>
              <Text style={styles.columnLabel}>Minute</Text>
              <View style={styles.scrollWrapper}>
                <View style={styles.selectionIndicator} />
                <ScrollView
                  ref={minuteScrollRef}
                  style={styles.scrollView}
                  contentContainerStyle={[
                    styles.scrollContent,
                    { paddingVertical: ITEM_HEIGHT * 2 },
                  ]}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={ITEM_HEIGHT}
                  decelerationRate="fast"
                  onMomentumScrollEnd={handleMinuteScroll}
                >
                  {minutes.map((minute) => (
                    <TouchableOpacity
                      key={minute}
                      style={[
                        styles.timeItem,
                        { height: ITEM_HEIGHT },
                      ]}
                      onPress={() => scrollToMinute(minute)}
                    >
                      <Text
                        style={[
                          styles.timeText,
                          selectedMinute === minute && styles.selectedTimeText,
                        ]}
                      >
                        {String(minute).padStart(2, '0')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={handleConfirm}>
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  closeButton: {
    padding: 4,
  },
  pickerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 250,
    marginBottom: 20,
  },
  pickerColumn: {
    flex: 1,
    alignItems: 'center',
  },
  columnLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.secondary,
    marginBottom: 12,
  },
  scrollWrapper: {
    height: 250,
    width: '100%',
    position: 'relative',
  },
  selectionIndicator: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 50,
    marginTop: -25,
    backgroundColor: Colors.accent,
    borderRadius: 8,
    zIndex: 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
  },
  timeItem: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 100,
  },
  timeText: {
    fontSize: 24,
    color: Colors.text.light,
    fontWeight: '400',
  },
  selectedTimeText: {
    fontSize: 32,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  separator: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginHorizontal: 8,
    marginTop: 20,
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.secondary,
  },
  confirmButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
  },
});
