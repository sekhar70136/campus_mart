import api from './api.js';

const productService = {
  getAllProducts: async (params = {}, signal) => {
    const response = await api.get('/products', { params, signal });
    return response.data;
  },

  getProductById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  createProduct: async (formData) => {
    // Let Axios set the correct multipart Content-Type (including boundary)
    const response = await api.post('/products', formData);
    return response.data;
  },

  updateProduct: async (id, formData) => {
    const response = await api.put(`/products/${id}`, formData);
    return response.data;
  },

  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  getMyListings: async () => {
    const response = await api.get('/products/my/listings');
    return response.data;
  },

  markProductAsSold: async (id) => {
    const response = await api.patch(`/products/${id}/sold`);
    return response.data;
  },
};

export default productService;
