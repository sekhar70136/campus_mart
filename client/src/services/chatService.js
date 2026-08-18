import api from './api.js';

const chatService = {
  getConversations: async () => {
    const response = await api.get('/chat');
    return response.data;
  },

  getChatHistory: async (userId, productId) => {
    const response = await api.get(`/chat/${userId}/${productId}`);
    return response.data;
  },

  sendMessage: async (messageData) => {
    const response = await api.post('/chat/send', messageData);
    return response.data;
  },
};

export default chatService;
