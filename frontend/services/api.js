import axios from "axios";

const API = "http://20.207.122.201/evaluation-service/notifications";

export const fetchNotifications = async (params = {}) => {
  const res = await axios.get(API, { params });
  return res.data.notifications;
};