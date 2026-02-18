import axiosClient from '../api/axiosClient'

export const createServiceIntake = async (payload) => {
  const response = await axiosClient.post('/intake', payload)
  return response.data
}
