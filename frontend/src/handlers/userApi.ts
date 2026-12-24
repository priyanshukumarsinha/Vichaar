import axios from "axios";
import { BACKEND_URL } from "../constant";
import { User } from "../store/isAuthState";
import { withToken } from "./postApi";

const USER_URL = `${BACKEND_URL}/user`;

interface Session {
  token: string;
  user: User;
}

export const signUp = async (input: {
  name: string;
  username: string;
  email: string;
  password: string;
}): Promise<Session> => (await axios.post(`${USER_URL}/signup`, input)).data.data;

// "login" is an email or a username
export const signIn = async (login: string, password: string): Promise<Session> =>
  (
    await axios.post(`${USER_URL}/signin`, {
      [login.includes("@") ? "email" : "username"]: login,
      password,
    })
  ).data.data;

export const getUser = async (username: string): Promise<User> =>
  (await axios.get(`${USER_URL}/u/${encodeURIComponent(username)}`)).data.data.user;

export const updateUser = async (changes: Partial<User>): Promise<User> =>
  (await axios.put(`${USER_URL}/update`, changes, withToken())).data.data.user;

export const changePassword = (oldPassword: string, newPassword: string) =>
  axios.put(`${USER_URL}/password`, { oldPassword, newPassword }, withToken());

export const deleteAccount = () => axios.delete(`${USER_URL}/delete`, withToken());
