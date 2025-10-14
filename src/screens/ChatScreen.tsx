import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../contexts/AppContext';

// Utility function to decode HTML entities
const decodeHtmlEntities = (text: string): string => {
  return text ? text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ') : '';
};

interface ChatScreenProps {
  navigation: any;
  route: any;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ navigation, route }) => {
  const { conversationId, otherUser } = route.params;
  const { getMessages, sendMessage, user, isAuthenticated } = useApp();
  const [messages, setMessages] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);
  
  const loadMessages = async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    // If no conversationId, this is a new conversation - no messages to load yet
    if (!conversationId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    try {
      const data = await getMessages(conversationId);
      console.log('Messages loaded:', data); // Debug log
      setMessages(data);
    } catch (error) {
      console.error('Error loading messages:', error);
      Alert.alert('Error', 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !isAuthenticated || !otherUser) {
      return;
    }

    setSending(true);
    try {
      console.log('Sending message:', { recipientId: otherUser.id, message: message.trim(), conversationId });
      const result = await sendMessage(otherUser.id.toString(), message.trim(), conversationId || undefined);
      console.log('Send message result:', result);
      
      if (result.success) {
        setMessage('');
        
        // If this was a new conversation, update the conversationId
        if (!conversationId && result.data?.conversation_id) {
          console.log('Updating conversation ID:', result.data.conversation_id);
          // Update the route params to include the new conversation ID
          navigation.setParams({ conversationId: result.data.conversation_id });
        }
        
        // Reload messages to get the latest
        await loadMessages();
        // Scroll to bottom
        setTimeout(() => {
          scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } else {
        Alert.alert('Error', result.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [conversationId, isAuthenticated]);

  const formatTime = (timestamp: string) => {
    if (!timestamp) return 'Just now';
    
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) {
        console.log('Invalid timestamp:', timestamp);
        return 'Just now';
      }
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      console.log('Error formatting time:', error, 'Timestamp:', timestamp);
      return 'Just now';
    }
  };

  if (!otherUser) {
    return (
      <View style={styles.container}>
        <Text>User not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Facebook-style Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1877F2" />
          </TouchableOpacity>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <Image 
                source={{ uri: otherUser.avatar || 'https://via.placeholder.com/40' }} 
                style={styles.userAvatar}
              />
              <View style={styles.onlineIndicator} />
            </View>
            <View style={styles.userDetails}>
              <Text style={styles.headerName}>
                {decodeHtmlEntities(String(otherUser.name || 'Unknown User'))}
              </Text>
              <Text style={styles.headerStatus}>Active now</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="ellipsis-vertical" size={24} color="#1877F2" />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B35" />
          <Text style={styles.loadingText}>Loading messages...</Text>
        </View>
      ) : (
        <ScrollView 
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {conversationId ? 'No messages yet' : 'Start a new conversation'}
              </Text>
              <Text style={styles.emptySubtext}>
                {conversationId ? 'Start the conversation!' : 'Send your first message below'}
              </Text>
            </View>
          ) : (
            messages.map((msg, index) => {
              console.log('Message data:', msg); // Debug log
              const messageContent = msg.content || msg.post_content || msg.message || 'No content';
              const messageAuthor = msg.sender?.id || msg.post_author || msg.author_id || msg.sender_id;
              const messageDate = msg.created_at || msg.post_date || msg.timestamp;
              const isMyMessage = messageAuthor === user?.id;
              
              // Check if this is the first message in a group
              const isFirstInGroup = index === 0 || 
                messages[index - 1].sender?.id !== messageAuthor ||
                messages[index - 1].post_author !== messageAuthor;
              
              // Check if this is the last message in a group
              const isLastInGroup = index === messages.length - 1 ||
                messages[index + 1].sender?.id !== messageAuthor ||
                messages[index + 1].post_author !== messageAuthor;
              
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.messageContainer,
                    isMyMessage ? styles.myMessageContainer : styles.otherMessageContainer,
                  ]}
                >
                  {!isMyMessage && (
                    <Image 
                      source={{ uri: msg.sender?.avatar || 'https://via.placeholder.com/32' }} 
                      style={styles.messageAvatar}
                    />
                  )}
                  
                  <View style={[
                    styles.messageBubble,
                    isMyMessage ? styles.myMessageBubble : styles.otherMessageBubble,
                    isFirstInGroup && (isMyMessage ? styles.myMessageFirst : styles.otherMessageFirst),
                    isLastInGroup && (isMyMessage ? styles.myMessageLast : styles.otherMessageLast),
                  ]}>
                    <Text style={[
                      styles.messageText,
                      isMyMessage ? styles.myMessageText : styles.otherMessageText,
                    ]}>
                      {decodeHtmlEntities(String(messageContent || ''))}
                    </Text>
                    
                    {isLastInGroup && (
                      <Text style={[
                        styles.messageTime,
                        isMyMessage ? styles.myMessageTime : styles.otherMessageTime,
                      ]}>
                        {formatTime(messageDate)}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Simplified Input Area */}
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Message..."
              placeholderTextColor="#8E8E93"
              value={message}
              onChangeText={setMessage}
              multiline
              maxLength={500}
            />
          </View>
          
          <TouchableOpacity 
            style={styles.sendButton} 
            onPress={handleSendMessage}
            disabled={!message.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
  },
  
  // Header Styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: Platform.OS === 'ios' ? 50 : 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E4E6EA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#42B883',
    borderWidth: 2,
    borderColor: '#fff',
  },
  userDetails: {
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1E21',
  },
  headerStatus: {
    fontSize: 12,
    color: '#42B883',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  
  // Messages Area
  messagesContainer: {
    flex: 1,
    backgroundColor: '#F0F2F5',
  },
  messagesContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  messageContainer: {
    flexDirection: 'row',
    marginVertical: 2,
    alignItems: 'flex-end',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 4,
  },
  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
  },
  myMessageBubble: {
    backgroundColor: '#1877F2',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: '#E4E6EA',
    borderBottomLeftRadius: 4,
  },
  myMessageFirst: {
    borderTopRightRadius: 18,
  },
  myMessageLast: {
    borderBottomRightRadius: 4,
  },
  otherMessageFirst: {
    borderTopLeftRadius: 18,
  },
  otherMessageLast: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  otherMessageText: {
    color: '#1C1E21',
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
    opacity: 0.7,
  },
  myMessageTime: {
    color: '#fff',
    textAlign: 'right',
  },
  otherMessageTime: {
    color: '#65676B',
  },
  
  // Input Area
  inputContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 12,
    borderTopWidth: 1,
    borderTopColor: '#E4E6EA',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#F0F2F5',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  textInputContainer: {
    flex: 1,
    paddingVertical: 8,
  },
  textInput: {
    fontSize: 16,
    color: '#1C1E21',
    maxHeight: 100,
    minHeight: 36,
  },
  sendButton: {
    backgroundColor: '#1877F2',
    borderRadius: 16,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  
  // Loading and Empty States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#65676B',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#65676B',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 8,
    textAlign: 'center',
  },
});
