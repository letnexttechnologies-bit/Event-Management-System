import axios from "axios";

const API_URL = "http://localhost:8000/api/events";

// Create a new event
export const createEvent = async (data) => {
  return axios.post(API_URL, data);
};

// Fetch all events
export const fetchEvents = async () => {
  return axios.get(API_URL);
};

// Update an event
export const updateEvent = async (id, data) => {
  return axios.put(`${API_URL}/${id}`, data);
};

// Delete an event
export const deleteEvent = async (id) => {
  return axios.delete(`${API_URL}/${id}`);
};

// Send email
export const sendEmail = async (data) => {
  return axios.post(`${API_URL}/send-email`, data);
};
