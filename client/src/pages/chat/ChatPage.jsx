import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import chatService from '../../services/chatService.js';
import productService from '../../services/productService.js';
import userService from '../../services/userService.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSocket } from '../../hooks/useSocket.js';
import { useToast } from '../../hooks/useToast.js';
import Avatar from '../../components/Avatar.jsx';
import Button from '../../components/Button.jsx';
import Loader from '../../components/Loader.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import Badge from '../../components/Badge.jsx';
import { Send, ArrowLeft, MessageSquare, ShieldCheck, ExternalLink } from 'lucide-react';

const ChatPage = () => {
  const { user: currentUser } = useAuth();
  const { socket, connected } = useSocket();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search parameters for redirect initialisation
  const queryProductId = searchParams.get('productId');
  const queryUserId = searchParams.get('userId');

  const [conversations, setConversations] = useState([]);
  const [conversationsLoading, setConversationsLoading] = useState(true);

  const [activeChat, setActiveChat] = useState(null); // { product, otherUser }
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [inputText, setInputText] = useState('');

  const messagesEndRef = useRef(null);
  const serverUrl = import.meta.env.VITE_SERVER_URL || window.location.origin;

  // Helper to scroll to bottom of message list
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch all user message logs to build sidebar threads
  const fetchConversationsList = React.useCallback(async () => {
    try {
      const response = await chatService.getConversations();
      if (response.success) {
        // Group individual messages into conversation threads on frontend
        const grouped = {};
        response.chats.forEach((msg) => {
          if (!msg.product || !msg.sender || !msg.receiver) return;
          const otherUser = msg.sender._id === currentUser._id ? msg.receiver : msg.sender;
          const key = `${msg.product._id}_${otherUser._id}`;

          if (!grouped[key]) {
            grouped[key] = {
              product: msg.product,
              otherUser,
              lastMessage: msg.message,
              isRead: msg.isRead,
              lastSenderId: msg.sender._id,
              createdAt: msg.createdAt,
            };
          }
        });

        const list = Object.values(grouped).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setConversations(list);
        return list;
      }
    } catch {
      console.error('[Chat] Conversations load error');
    } finally {
      setConversationsLoading(false);
    }
  }, [currentUser]);

  const loadThread = React.useCallback(async (product, otherUser, signal) => {
    setActiveChat({ product, otherUser });
    setMessagesLoading(true);
    setInputText('');
    setMessages([]);
    try {
      const response = await chatService.getChatHistory(otherUser._id, product._id);
      if (!signal.aborted && response.success) {
        setMessages(current => [...response.messages, ...current.filter(msg => !response.messages.some(saved => saved._id === msg._id))]);

        // Instantly clear unread state in local sidebar list
        setConversations((prev) =>
          prev.map((c) =>
            c.product._id === product._id && c.otherUser._id === otherUser._id
              ? { ...c, isRead: true }
              : c
          )
        );
      }
    } catch {
      addToast('Failed to load message history.', 'error');
    } finally {
      if (!signal.aborted) setMessagesLoading(false);
    }
  }, [addToast]);

  // Mount/Refresh: fetch history and establish redirects
  useEffect(() => {
    const request = new AbortController();
    const { signal } = request;
    if (!queryProductId || !queryUserId) setActiveChat(null);
    const initPage = async () => {
      const list = await fetchConversationsList();
      if (signal.aborted) return;

      // If redirected with search query params, auto-open this conversation
      if (queryProductId && queryUserId && list) {
        const found = list.find(
          (c) => c.product._id === queryProductId && c.otherUser._id === queryUserId
        );

        if (found) {
          loadThread(found.product, found.otherUser, signal);
        } else {
          // If no logs exist, fetch product and user details to create a temporary thread
          try {
            const prodRes = await productService.getProductById(queryProductId);
            const userRes = await userService.getProfile(queryUserId);
            if (!signal.aborted && prodRes.success && userRes.success) {
              loadThread(prodRes.product, userRes.profile.user, signal);
              // Push temporary row to conversation list sidebar
              setConversations((prev) => [
                {
                  product: prodRes.product,
                  otherUser: userRes.profile.user,
                  lastMessage: 'Starting conversation...',
                  isRead: true,
                  lastSenderId: currentUser._id,
                  createdAt: new Date().toISOString(),
                },
                ...prev,
              ]);
            }
          } catch {
            addToast('Failed to initialize conversation details.', 'error');
          }
        }
      }
    };

    if (currentUser) {
      initPage();
    }
    return () => request.abort();
  }, [currentUser, queryProductId, queryUserId, fetchConversationsList, loadThread, addToast]);

  useEffect(() => {
    if (!socket) return;
    socket.on('notification', fetchConversationsList);
    return () => { socket.off('notification', fetchConversationsList); };
  }, [socket, fetchConversationsList]);

  // Handle active socket listeners on room shift
  useEffect(() => {
    if (!socket || !activeChat) return;

    // Socket message receiver callback
    const handleIncomingMessage = (msg) => {
      // Check if message belongs to this active conversation thread
      const matchesProduct = msg.product === activeChat.product._id;
      const matchesParticipants =
        (msg.sender === currentUser._id && msg.receiver === activeChat.otherUser._id) ||
        (msg.sender === activeChat.otherUser._id && msg.receiver === currentUser._id);

      if (matchesProduct && matchesParticipants) {
        setMessages(prev => prev.some(item => item._id === msg._id) ? prev : [...prev, msg]);

        // If message is from the other user, automatically mark as read
        if (msg.sender === activeChat.otherUser._id) {
          socket.emit('markMessageRead', {
            productId: activeChat.product._id,
            senderId: activeChat.otherUser._id,
            receiverId: currentUser._id,
          });
        }
      }
    };

    // Socket read receipts callback
    const handleReadConfirmation = ({ productId, senderId, readerId }) => {
      if (
        productId === activeChat.product._id &&
        senderId === currentUser._id &&
        readerId === activeChat.otherUser._id
      ) {
        setMessages((prev) =>
          prev.map((msg) => (msg.sender === currentUser._id ? { ...msg, isRead: true } : msg))
        );
      }
    };

    socket.on('receiveMessage', handleIncomingMessage);
    socket.on('messagesMarkedAsRead', handleReadConfirmation);

    return () => {

      socket.off('receiveMessage', handleIncomingMessage);
      socket.off('messagesMarkedAsRead', handleReadConfirmation);
    };
  }, [socket, activeChat, currentUser]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChat) return;

    const text = inputText.trim();
    setInputText('');

    try {
      const { chatMessage } = await chatService.sendMessage({
        receiverId: activeChat.otherUser._id,
        productId: activeChat.product._id,
        message: text,
      });
      setMessages(prev => prev.some(msg => msg._id === chatMessage._id) ? prev : [...prev, chatMessage]);
    } catch {
      setInputText(current => current || text);
      addToast('Failed to deliver message.', 'error');
      return;
    }

    // Update conversation sidebar last message locally
    setConversations((prev) => {
      const updated = prev.map((c) =>
        c.product._id === activeChat.product._id && c.otherUser._id === activeChat.otherUser._id
          ? {
              ...c,
              lastMessage: text,
              lastSenderId: currentUser._id,
              isRead: true,
              createdAt: new Date().toISOString(),
            }
          : c
      );
      // Re-sort to push active chat to the top
      return updated.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    });
  };

  if (conversationsLoading) return <Loader text="Loading conversations..." />;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden h-[75vh] flex shadow-sm">
      {/* 1. Conversations Sidebar list (Left) */}
      <div
        className={`w-full md:w-80 flex-shrink-0 border-r border-slate-200 flex flex-col ${
          activeChat ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h2 className="font-bold text-slate-800 flex items-center space-x-1.5">
            <MessageSquare className="w-5 h-5 text-brand-500" />
            <span>Messages</span>
          </h2>
          <span className="text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded font-extrabold uppercase">
            {connected ? 'Live' : 'Connecting'}
          </span>
        </div>

        <div className="flex-grow overflow-y-auto divide-y divide-slate-100">
          {conversations.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-10 italic">
              No conversations started yet.
            </p>
          ) : (
            conversations.map((chat) => {
              const isActive =
                activeChat &&
                activeChat.product._id === chat.product._id &&
                activeChat.otherUser._id === chat.otherUser._id;

              const isUnread =
                !chat.isRead && chat.lastSenderId !== currentUser._id;

              const prodImage = chat.product.images?.[0]
                ? chat.product.images[0].startsWith('http')
                  ? chat.product.images[0]
                  : `${serverUrl}${chat.product.images[0]}`
                : '/campus.svg';

              return (
                <button
                  key={`${chat.product._id}_${chat.otherUser._id}`}
                  onClick={() => setSearchParams({ productId: chat.product._id, userId: chat.otherUser._id })}
                  className={`w-full p-4 flex items-start space-x-3 text-left transition duration-150 ${
                    isActive ? 'bg-slate-50 border-l-4 border-brand-500 pl-3' : 'hover:bg-slate-50/50'
                  }`}
                >
                  <Avatar src={chat.otherUser.profilePicture} name={chat.otherUser.fullName} size="md" />
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <p className={`text-sm truncate ${isUnread ? 'font-black text-slate-800' : 'font-bold text-slate-700'}`}>
                        {chat.otherUser.fullName}
                      </p>
                      {isUnread && (
                        <span className="w-2.5 h-2.5 bg-brand-500 rounded-full flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 font-medium truncate mb-1">
                      {chat.product.title}
                    </p>
                    <p className={`text-xs truncate ${isUnread ? 'font-bold text-slate-800' : 'text-slate-500'}`}>
                      {chat.lastSenderId === currentUser._id ? 'You: ' : ''}
                      {chat.lastMessage}
                    </p>
                  </div>
                  <img
                    src={prodImage}
                    alt={chat.product.title}
                    className="w-10 h-10 object-cover rounded border border-slate-200 flex-shrink-0"
                  />
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* 2. Messages Active Panel (Right) */}
      <div className={`flex-grow flex flex-col bg-slate-50 ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
        {activeChat ? (
          <>
            {/* Header info */}
            <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between shadow-sm">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => {
                    setActiveChat(null);
                    setSearchParams({});
                  }}
                  className="md:hidden text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <Avatar
                  src={activeChat.otherUser.profilePicture}
                  name={activeChat.otherUser.fullName}
                  size="md"
                />
                <div className="text-left">
                  <h3 className="text-sm font-black text-slate-800 flex items-center space-x-1">
                    <span>{activeChat.otherUser.fullName}</span>
                    <ShieldCheck className="w-4 h-4 text-accent-blue" />
                  </h3>
                  <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                    <span className="truncate max-w-[120px]">{activeChat.product.title}</span>
                    <span>•</span>
                    <Link
                      to={`/products/${activeChat.product._id}`}
                      className="text-brand-500 hover:underline flex items-center space-x-0.5"
                    >
                      <span>View item</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {activeChat.product.status === 'Sold' && (
                <Badge variant="gray">SOLD</Badge>
              )}
            </div>

            {/* Messages Log area */}
            <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-slate-100 flex flex-col">
              {messagesLoading ? (
                <div className="my-auto">
                  <Loader text="Loading messages history..." />
                </div>
              ) : (
                <>
                  <div className="text-center my-2">
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-200/50 px-2 py-1 rounded">
                      Meet inside campus security zones for safety. Never pay online in advance.
                    </span>
                  </div>

                  {messages.map((msg) => {
                    const isOwnMessage = msg.sender === currentUser._id;
                    const date = new Date(msg.createdAt);

                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col max-w-[75%] space-y-0.5 ${
                          isOwnMessage ? 'self-end items-end' : 'self-start items-start'
                        }`}
                      >
                        <div
                          className={`px-3 py-2 rounded-lg text-sm shadow-sm leading-relaxed ${
                            isOwnMessage
                              ? 'bg-brand-500 text-white rounded-br-none'
                              : 'bg-white text-slate-800 rounded-bl-none border border-slate-200'
                          }`}
                        >
                          {msg.message}
                        </div>
                        <div className="flex items-center space-x-1.5 text-[9px] text-slate-400 px-1 pt-0.5">
                          <span>
                            {date.toLocaleTimeString('en-IN', {
                              hour: 'numeric',
                              minute: '2-digit',
                            })}
                          </span>
                          {isOwnMessage && (
                            <span className={msg.isRead ? 'text-brand-500 font-bold' : 'text-slate-300'}>
                              ✓✓
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input Send panel */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex items-center space-x-3 shadow-md">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message here..."
                maxLength={2000}
                disabled={messagesLoading || activeChat.product.status === 'Sold'}
                className="flex-grow px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition disabled:opacity-50"
              />
              <Button
                type="submit"
                variant="primary"
                className="rounded-lg p-2.5"
                aria-label="Send message"
                disabled={messagesLoading || !inputText.trim() || activeChat.product.status === 'Sold'}
              >
                <Send className="w-4.5 h-4.5" />
              </Button>
            </form>
          </>
        ) : (
          <div className="my-auto">
            <EmptyState
              title="Select a conversation thread"
              description="Open a conversation from the inbox thread lists to discuss meeting locations and direct negotiation."
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
