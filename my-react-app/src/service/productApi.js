// import axios from "axios";

// const API = axios.create({
//   baseURL: "http://localhost:8080",
// });

// export const getProducts = () => API.get("/products");

// export const getProduct = (id) =>
//   API.get(`/products/${id}`);

// export const createProduct = (data, token) =>
//   API.post("/products", data, {
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });

// export const updateProduct = (id, data, token) =>
//   API.put(`/products/${id}`, data, {
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });

// export const deleteProduct = (id, token) =>
//   API.delete(`/products/${id}`, {
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });

import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080",
});

// No Authorization header for testing
export const getProducts = () => API.get("/products");

export const getProduct = (id) => API.get(`/products/${id}`);

export const createProduct = (data) => API.post("/products", data);

export const updateProduct = (id, data) => API.put(`/products/${id}`, data);

export const deleteProduct = (id) => API.delete(`/products/${id}`);