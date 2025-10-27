import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { Send, Copy, Sparkles, MessageCircle, ArrowUp } from 'lucide-react-native';
import { Colors } from '@/constants/colors';
import { useApp } from '@/contexts/AppContext';
import { useTranslation } from '@/hooks/useTranslation';
import { MessagesService, Message } from '@/services/messages';

export default function MessagesScreen() {
  const { user, partnership, isPremium } = useApp();
  const { t } = useTranslation();
  const [inputMessage, setInputMessage] = useState('');
  const [reformulatedMessage, setReformulatedMessage] = useState('');
  const [finalMessage, setFinalMessage] = useState('');
  const [isReformulating, setIsReformulating] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (partnership) {
      loadMessages();
      const subscription = MessagesService.subscribeToMessages(
        partnership.id,
        (newMessage) => {
          setMessages((prev) => [newMessage, ...prev]);
        }
      );

      return () => {
        subscription.unsubscribe();
      };
    }
  }, [partnership]);

  const loadMessages = async () => {
    if (!partnership) return;

    try {
      setLoadingMessages(true);
      const data = await MessagesService.getMessages(partnership.id);
      setMessages(data.reverse());
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleReformulate = async () => {
    if (!inputMessage.trim()) return;

    setIsReformulating(true);

    try {
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      const response = await fetch(`${supabaseUrl}/functions/v1/reformulate-message`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Reformulation error:', errorData);
        Alert.alert('Error', 'Failed to reformulate message. Please try again.');
        setIsReformulating(false);
        return;
      }

      const data = await response.json();
      const reformulated = data.reformulated || inputMessage;

      setReformulatedMessage(reformulated);
      setFinalMessage(reformulated);
    } catch (error) {
      console.error('Reformulation error:', error);
      Alert.alert('Error', 'Failed to connect to AI service. Please check your connection.');
    } finally {
      setIsReformulating(false);
    }
  };

  const handleCopyToEdit = () => {
    setInputMessage(reformulatedMessage);
    Alert.alert('Copied', 'AI message copied to source field');
  };

  const handleSend = async () => {
    if (!finalMessage.trim() || !partnership || !user || isSending) return;

    setIsSending(true);

    try {
      const sentMessage = await MessagesService.sendMessage(
        partnership.id,
        user.id,
        inputMessage,
        finalMessage
      );

      setMessages((prev) => [
        {
          ...sentMessage,
          sender_name: user.name || 'You',
        },
        ...prev,
      ]);

      setInputMessage('');
      setReformulatedMessage('');
      setFinalMessage('');
      Alert.alert('Success', 'Message sent successfully!');
    } catch (error: any) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  if (!partnership) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <MessageCircle size={64} color={Colors.text.light} />
          <Text style={styles.emptyTitle}>No Partnership Yet</Text>
          <Text style={styles.emptyText}>
            Connect with your co-parent to start messaging
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <Text style={styles.headerSubtitle}>AI-powered peaceful communication</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.composerSection}>
          <Text style={styles.sectionTitle}>Your Message</Text>
          <TextInput
            style={styles.textArea}
            placeholder="Type what you want to say..."
            placeholderTextColor={Colors.text.light}
            value={inputMessage}
            onChangeText={setInputMessage}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
          <TouchableOpacity
            style={[styles.reformulateButton, !inputMessage.trim() && styles.reformulateButtonDisabled]}
            onPress={handleReformulate}
            disabled={!inputMessage.trim() || isReformulating}
          >
            {isReformulating ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Sparkles size={20} color={Colors.white} />
                <Text style={styles.reformulateButtonText}>Reformulate with AI</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {reformulatedMessage && (
          <View style={styles.aiSection}>
            <Text style={styles.sectionTitle}>AI Peaceful Version</Text>
            <View style={styles.aiMessageBox}>
              <Text style={styles.aiMessageText}>{reformulatedMessage}</Text>
            </View>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopyToEdit}>
              <ArrowUp size={16} color={Colors.primary} />
              <Text style={styles.copyButtonText}>Copy to edit</Text>
            </TouchableOpacity>
          </View>
        )}

        {(reformulatedMessage || finalMessage) && (
          <View style={styles.finalSection}>
            <Text style={styles.sectionTitle}>Final Message to Send</Text>
            <TextInput
              style={styles.finalTextArea}
              placeholder="Edit the AI message if needed..."
              placeholderTextColor={Colors.text.light}
              value={finalMessage}
              onChangeText={setFinalMessage}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[styles.sendButton, (!finalMessage.trim() || isSending) && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={!finalMessage.trim() || isSending}
            >
              {isSending ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <>
                  <Send size={20} color={Colors.white} />
                  <Text style={styles.sendButtonText}>Send to Co-Parent</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>Message History</Text>
          {loadingMessages ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          ) : messages.length === 0 ? (
            <View style={styles.emptyHistory}>
              <MessageCircle size={40} color={Colors.text.light} />
              <Text style={styles.emptyHistoryText}>
                No messages yet. Start the conversation!
              </Text>
            </View>
          ) : (
            messages.map((message) => {
              const isMe = message.sender_id === user?.id;
              return (
                <View key={message.id} style={styles.historyItem}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.historySender}>
                      {isMe ? 'You' : message.sender_name}
                    </Text>
                    <Text style={styles.historyTime}>
                      {new Date(message.created_at).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Text>
                  </View>
                  <Text style={styles.historyMessage}>
                    {message.reformulated_text || message.original_text}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  limitBadge: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  limitText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  composerSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text.primary,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 100,
    marginBottom: 12,
  },
  reformulateButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reformulateButtonDisabled: {
    backgroundColor: Colors.text.light,
    opacity: 0.5,
  },
  reformulateButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  aiSection: {
    marginBottom: 24,
  },
  aiMessageBox: {
    backgroundColor: Colors.accent,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    marginBottom: 12,
  },
  aiMessageText: {
    fontSize: 16,
    color: Colors.text.primary,
    lineHeight: 24,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    gap: 6,
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  finalSection: {
    marginBottom: 24,
  },
  finalTextArea: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: Colors.text.primary,
    borderWidth: 2,
    borderColor: Colors.primary,
    minHeight: 100,
    marginBottom: 12,
  },
  sendButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sendButtonDisabled: {
    backgroundColor: Colors.text.light,
    opacity: 0.5,
  },
  sendButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 32,
  },
  historySection: {
    marginBottom: 40,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyHistory: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyHistoryText: {
    marginTop: 12,
    fontSize: 14,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  historyItem: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historySender: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  historyTime: {
    fontSize: 12,
    color: Colors.text.secondary,
  },
  historyMessage: {
    fontSize: 15,
    color: Colors.text.primary,
    lineHeight: 22,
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
});
