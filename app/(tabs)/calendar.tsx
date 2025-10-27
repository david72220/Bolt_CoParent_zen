import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal, TextInput, ActivityIndicator, Alert, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { Plus, Clock, User, Check, X, Calendar as CalendarIcon, Trash2, ChevronDown } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { CalendarService, CalendarEvent } from '@/services/calendar';
import DatePicker from '@/components/calendar/DatePicker';
import TimePicker from '@/components/calendar/TimePicker';
import { useTranslation } from '@/hooks/useTranslation';
import { ChildrenService, Child } from '@/services/children';

export default function CalendarScreen() {
  const { user, partnership, partnerProfile } = useApp();
  const { t } = useTranslation();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [children, setChildren] = useState<Child[]>([]);
  const [showChildPicker, setShowChildPicker] = useState(false);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineEventId, setDeclineEventId] = useState<string | null>(null);
  const [declineComment, setDeclineComment] = useState('');
  const [decliningEvent, setDecliningEvent] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    event_time: '',
    child_name: '',
    parent_id: user?.id || '',
  });

  useEffect(() => {
    if (partnership) {
      loadEvents();
      loadChildren();
      const subscription = CalendarService.subscribeToEvents(
        partnership.id,
        handleEventUpdate
      );

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [partnership]);

  useEffect(() => {
    if (user?.id) {
      setFormData(prev => ({ ...prev, parent_id: user.id }));
    }
  }, [user]);

  const loadChildren = async () => {
    if (!partnership) return;
    try {
      const data = await ChildrenService.getChildren(partnership.id);
      setChildren(data);
    } catch (error) {
      console.error('Error loading children:', error);
    }
  };

  const loadEvents = async () => {
    if (!partnership) return;

    try {
      setLoading(true);
      const data = await CalendarService.getEvents(partnership.id);
      setEvents(data.map(event => ({
        ...event,
        is_mine: event.parent_id === user?.id,
      })));
    } catch (error) {
      console.error('Error loading events:', error);
      Alert.alert(t('common.error'), t('calendar.eventForm.errorCreate'));
    } finally {
      setLoading(false);
    }
  };

  const handleEventUpdate = (updatedEvent: any) => {
    if (updatedEvent._deleted) {
      setEvents(prev => prev.filter(e => e.id !== updatedEvent.id));
    } else {
      setEvents(prev => {
        const exists = prev.find(e => e.id === updatedEvent.id);
        if (exists) {
          return prev.map(e =>
            e.id === updatedEvent.id
              ? { ...updatedEvent, is_mine: updatedEvent.parent_id === user?.id }
              : e
          );
        } else {
          return [...prev, { ...updatedEvent, is_mine: updatedEvent.parent_id === user?.id }];
        }
      });
    }
  };

  const handleCreateEvent = async () => {
    if (!partnership || !user) return;

    if (!formData.title || !formData.event_date || !formData.event_time || !formData.child_name) {
      Alert.alert(t('common.error'), t('calendar.eventForm.requiredFields'));
      return;
    }

    try {
      setSubmitting(true);
      const newEvent = await CalendarService.createEvent(
        partnership.id,
        user.id,
        {
          title: formData.title,
          description: formData.description || undefined,
          event_date: formData.event_date,
          event_time: formData.event_time,
          parent_id: formData.parent_id,
          child_name: formData.child_name,
        }
      );

      setEvents(prev => [...prev, { ...newEvent, is_mine: newEvent.parent_id === user.id }]);
      setShowAddModal(false);
      setFormData({
        title: '',
        description: '',
        event_date: '',
        event_time: '',
        child_name: '',
        parent_id: user.id,
      });
      Alert.alert(t('common.success'), t('calendar.eventForm.success'));
    } catch (error: any) {
      console.error('Error creating event:', error);
      Alert.alert(t('common.error'), t('calendar.eventForm.errorCreate'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async (eventId: string) => {
    try {
      await CalendarService.updateEventStatus(eventId, 'confirmed');
      await loadEvents();
      Alert.alert(t('common.success'), 'Event approved successfully');
    } catch (error) {
      console.error('Error approving event:', error);
      Alert.alert(t('common.error'), t('calendar.eventForm.errorApprove'));
    }
  };

  const handleDecline = (eventId: string) => {
    setDeclineEventId(eventId);
    setDeclineComment('');
    setShowDeclineModal(true);
  };

  const handleDeclineConfirm = async () => {
    if (!declineEventId) return;

    if (!declineComment.trim()) {
      Alert.alert(t('common.error'), 'Please provide a reason for declining');
      return;
    }

    try {
      setDecliningEvent(true);

      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      let reformulatedComment = declineComment;

      if (supabaseUrl) {
        try {
          const reformulateResponse = await fetch(
            `${supabaseUrl}/functions/v1/reformulate-message`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${supabaseAnonKey}`,
              },
              body: JSON.stringify({ message: declineComment }),
            }
          );

          if (reformulateResponse.ok) {
            const reformulateData = await reformulateResponse.json();
            reformulatedComment = reformulateData.reformulated || declineComment;
          }
        } catch (reformulateError) {
          console.error('Error reformulating comment:', reformulateError);
        }
      }

      await CalendarService.updateEventStatus(
        declineEventId,
        'declined',
        declineComment,
        reformulatedComment
      );

      await loadEvents();
      setShowDeclineModal(false);
      setDeclineEventId(null);
      setDeclineComment('');
      Alert.alert(t('common.success'), 'Event declined successfully');
    } catch (error) {
      console.error('Error declining event:', error);
      Alert.alert(t('common.error'), t('calendar.eventForm.errorDecline'));
    } finally {
      setDecliningEvent(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    Alert.alert(
      t('common.delete'),
      t('calendar.eventForm.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await CalendarService.deleteEvent(eventId);
            } catch (error) {
              console.error('Error deleting event:', error);
              Alert.alert(t('common.error'), t('calendar.eventForm.errorDelete'));
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return Colors.success;
      case 'pending':
        return Colors.warning;
      case 'declined':
        return Colors.error;
      default:
        return Colors.text.light;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (!partnership) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <CalendarIcon size={64} color={Colors.text.light} />
          <Text style={styles.emptyTitle}>{t('calendar.noPartnership')}</Text>
          <Text style={styles.emptyText}>
            {t('calendar.connectMessage')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>{t('calendar.title')}</Text>
          <Text style={styles.headerSubtitle}>{t('calendar.subtitle')}</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
        >
          <Plus size={24} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.legendText}>{user?.name || t('calendar.you')}</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.secondary }]} />
          <Text style={styles.legendText}>{partnerProfile?.name || 'Partner'}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : events.length === 0 ? (
          <View style={styles.emptyHistory}>
            <CalendarIcon size={40} color={Colors.text.light} />
            <Text style={styles.emptyHistoryText}>
              {t('calendar.noEvents')}
            </Text>
          </View>
        ) : (
          events.map((event) => (
            <View key={event.id} style={styles.eventCard}>
              <View
                style={[
                  styles.eventSidebar,
                  { backgroundColor: event.is_mine ? Colors.primary : Colors.secondary },
                ]}
              />

              <View style={styles.eventContent}>
                <View style={styles.eventHeader}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(event.status) }]}>
                    <Text style={styles.statusText}>{event.status}</Text>
                  </View>
                </View>

                {event.description && (
                  <Text style={styles.eventDescription}>{event.description}</Text>
                )}

                <View style={styles.eventDetails}>
                  <View style={styles.eventDetail}>
                    <Clock size={16} color={Colors.text.secondary} />
                    <Text style={styles.eventDetailText}>
                      {formatDate(event.event_date)} at {event.event_time}
                    </Text>
                  </View>

                  <View style={styles.eventDetail}>
                    <User size={16} color={Colors.text.secondary} />
                    <Text style={styles.eventDetailText}>
                      {event.is_mine ? (user?.name || t('calendar.you')) : event.parent_name} • {event.child_name}
                    </Text>
                  </View>
                </View>

                {event.status === 'declined' && (event as any).decline_comment_reformulated && (
                  <View style={styles.declineCommentContainer}>
                    <Text style={styles.declineCommentLabel}>Reason for declining:</Text>
                    <Text style={styles.declineCommentText}>
                      {(event as any).decline_comment_reformulated}
                    </Text>
                  </View>
                )}

                <View style={styles.eventFooter}>
                  {event.status === 'pending' && event.is_mine && (
                    <View style={styles.eventActions}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.approveButton]}
                        onPress={() => handleApprove(event.id)}
                      >
                        <Check size={16} color={Colors.white} />
                        <Text style={styles.approveButtonText}>{t('calendar.actions.approve')}</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionButton, styles.declineButton]}
                        onPress={() => handleDecline(event.id)}
                      >
                        <X size={16} color={Colors.white} />
                        <Text style={styles.declineButtonText}>{t('calendar.actions.decline')}</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {event.created_by === user?.id && event.status !== 'pending' && (
                    <TouchableOpacity
                      style={styles.deleteButton}
                      onPress={() => handleDeleteEvent(event.id)}
                    >
                      <Trash2 size={16} color={Colors.error} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))
        )}

        <View style={styles.syncInfo}>
          <Text style={styles.syncInfoTitle}>{t('calendar.sync.title')}</Text>
          <Text style={styles.syncInfoText}>
            {t('calendar.sync.message')}
          </Text>
        </View>
      </ScrollView>

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('calendar.addEvent')}</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.label}>{t('calendar.eventForm.title')} *</Text>
              <TextInput
                style={styles.input}
                placeholder={t('calendar.eventForm.titlePlaceholder')}
                placeholderTextColor={Colors.text.light}
                value={formData.title}
                onChangeText={(text) => setFormData({ ...formData, title: text })}
              />

              <Text style={styles.label}>{t('calendar.eventForm.description')}</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder={t('calendar.eventForm.descriptionPlaceholder')}
                placeholderTextColor={Colors.text.light}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              <Text style={styles.label}>{t('calendar.eventForm.date')} *</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={formData.event_date ? styles.inputText : styles.placeholderText}>
                  {formData.event_date || t('calendar.selectDate')}
                </Text>
              </TouchableOpacity>

              <Text style={styles.label}>{t('calendar.eventForm.time')} *</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowTimePicker(true)}
              >
                <Text style={formData.event_time ? styles.inputText : styles.placeholderText}>
                  {formData.event_time || t('calendar.selectTime')}
                </Text>
              </TouchableOpacity>

              <Text style={styles.label}>{t('calendar.eventForm.childName')} *</Text>
              {children.length > 0 ? (
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => setShowChildPicker(true)}
                >
                  <View style={styles.pickerContent}>
                    <Text style={formData.child_name ? styles.inputText : styles.placeholderText}>
                      {formData.child_name || t('calendar.eventForm.childNamePlaceholder')}
                    </Text>
                    <ChevronDown size={20} color={Colors.text.secondary} />
                  </View>
                </TouchableOpacity>
              ) : (
                <TextInput
                  style={styles.input}
                  placeholder={t('calendar.eventForm.childNamePlaceholder')}
                  placeholderTextColor={Colors.text.light}
                  value={formData.child_name}
                  onChangeText={(text) => setFormData({ ...formData, child_name: text })}
                />
              )}

              <Text style={styles.label}>{t('calendar.eventForm.responsibleParent')} *</Text>
              <View style={styles.parentSelector}>
                <TouchableOpacity
                  style={[
                    styles.parentOption,
                    formData.parent_id === user?.id && styles.parentOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, parent_id: user?.id || '' })}
                >
                  <Text
                    style={[
                      styles.parentOptionText,
                      formData.parent_id === user?.id && styles.parentOptionTextSelected,
                    ]}
                  >
                    {user?.name || t('calendar.you')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.parentOption,
                    formData.parent_id === partnerProfile?.id && styles.parentOptionSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, parent_id: partnerProfile?.id || '' })}
                >
                  <Text
                    style={[
                      styles.parentOptionText,
                      formData.parent_id === partnerProfile?.id && styles.parentOptionTextSelected,
                    ]}
                  >
                    {partnerProfile?.name || 'Partner'}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
                onPress={handleCreateEvent}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.submitButtonText}>{t('calendar.eventForm.createEvent')}</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <DatePicker
        visible={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onSelect={(date) => setFormData({ ...formData, event_date: date })}
        selectedDate={formData.event_date}
      />

      <TimePicker
        visible={showTimePicker}
        onClose={() => setShowTimePicker(false)}
        onSelect={(time) => setFormData({ ...formData, event_time: time })}
        selectedTime={formData.event_time}
      />

      <Modal
        visible={showChildPicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowChildPicker(false)}
      >
        <View style={styles.pickerOverlay}>
          <View style={styles.pickerModal}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>{t('calendar.eventForm.childName')}</Text>
              <TouchableOpacity onPress={() => setShowChildPicker(false)}>
                <X size={24} color={Colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.pickerList}>
              {children.map((child) => (
                <TouchableOpacity
                  key={child.id}
                  style={[
                    styles.pickerOption,
                    formData.child_name === child.name && styles.pickerOptionSelected,
                  ]}
                  onPress={() => {
                    setFormData({ ...formData, child_name: child.name });
                    setShowChildPicker(false);
                  }}
                >
                  <Text
                    style={[
                      styles.pickerOptionText,
                      formData.child_name === child.name && styles.pickerOptionTextSelected,
                    ]}
                  >
                    {child.name}
                  </Text>
                  {child.birth_date && (
                    <Text style={styles.pickerOptionSubtext}>{child.birth_date}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showDeclineModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Decline Event</Text>
              <TouchableOpacity onPress={() => setShowDeclineModal(false)}>
                <X size={24} color={Colors.text.secondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.declineLabel}>
              Please provide a reason for declining this event. Your message will be reformulated for benevolent communication.
            </Text>

            <TextInput
              style={styles.declineInput}
              value={declineComment}
              onChangeText={setDeclineComment}
              placeholder="Type your reason here..."
              placeholderTextColor={Colors.text.light}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={styles.declineModalActions}>
              <TouchableOpacity
                style={[styles.declineModalButton, styles.declineCancelButton]}
                onPress={() => setShowDeclineModal(false)}
                disabled={decliningEvent}
              >
                <X size={18} color={Colors.text.secondary} />
                <Text style={styles.declineCancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.declineModalButton,
                  styles.declineConfirmButton,
                  (decliningEvent || !declineComment.trim()) && styles.declineConfirmButtonDisabled
                ]}
                onPress={handleDeclineConfirm}
                disabled={decliningEvent || !declineComment.trim()}
              >
                {decliningEvent ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <>
                    <Check size={18} color={Colors.white} />
                    <Text style={styles.declineConfirmButtonText}>Decline Event</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    backgroundColor: Colors.white,
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  addButton: {
    backgroundColor: Colors.primary,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.white,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    marginRight: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 14,
    color: Colors.text.secondary,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyHistory: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyHistoryText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  eventCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginBottom: 16,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  eventSidebar: {
    width: 4,
  },
  eventContent: {
    flex: 1,
    padding: 16,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text.primary,
    flex: 1,
  },
  eventDescription: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  eventDetails: {
    marginBottom: 12,
  },
  eventDetail: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  eventDetailText: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginLeft: 8,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventActions: {
    flexDirection: 'row',
    flex: 1,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 10,
  },
  approveButton: {
    backgroundColor: Colors.success,
  },
  approveButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  declineButton: {
    backgroundColor: Colors.error,
  },
  declineButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
  },
  syncInfo: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  syncInfoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  syncInfoText: {
    fontSize: 14,
    color: Colors.text.secondary,
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  modalClose: {
    fontSize: 28,
    color: Colors.text.secondary,
  },
  modalBody: {
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text.primary,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
  },
  inputText: {
    fontSize: 16,
    color: Colors.text.primary,
  },
  placeholderText: {
    fontSize: 16,
    color: Colors.text.light,
  },
  pickerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  pickerModal: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text.primary,
  },
  pickerList: {
    maxHeight: 400,
  },
  pickerOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  pickerOptionSelected: {
    backgroundColor: Colors.accent,
  },
  pickerOptionText: {
    fontSize: 16,
    color: Colors.text.primary,
  },
  pickerOptionTextSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  pickerOptionSubtext: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginTop: 4,
  },
  textArea: {
    minHeight: 80,
  },
  parentSelector: {
    flexDirection: 'row',
  },
  parentOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  parentOptionSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.accent,
  },
  parentOptionText: {
    fontSize: 16,
    color: Colors.text.secondary,
    fontWeight: '600',
  },
  parentOptionTextSelected: {
    color: Colors.primary,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  declineLabel: {
    fontSize: 14,
    color: Colors.text.secondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  declineInput: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 12,
    fontSize: 16,
    color: Colors.text.primary,
    minHeight: 100,
    marginBottom: 20,
  },
  declineCommentContainer: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.error,
  },
  declineCommentLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.error,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  declineCommentText: {
    fontSize: 14,
    color: Colors.text.primary,
    lineHeight: 20,
  },
  declineModalActions: {
    flexDirection: 'row',
  },
  declineModalButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  declineCancelButton: {
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginRight: 12,
  },
  declineCancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.secondary,
    marginLeft: 8,
  },
  declineConfirmButton: {
    backgroundColor: Colors.error,
  },
  declineConfirmButtonDisabled: {
    backgroundColor: Colors.text.light,
    opacity: 0.5,
  },
  declineConfirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.white,
    marginLeft: 8,
  },
});
