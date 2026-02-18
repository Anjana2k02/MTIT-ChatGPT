import axiosClient from '../api/axiosClient'

export const registerUser = async (payload) => {
  const response = await axiosClient.post('/auth/register', payload)
  return response.data
}

export const loginUser = async (payload) => {
  const response = await axiosClient.post('/auth/login', payload)
  return response.data
}

export const getSecureMessage = async () => {
  const response = await axiosClient.get('/test/secure')
  return response.data
}
