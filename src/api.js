import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

export const login = async (username, password) => {
  try {
    const response = await api.post('/auth/login', { username, password })
    return response.data
  } catch (error) {
    console.log('使用本地登录模式')
    const users = [
      { username: 'admin', password: '123456' },
      { username: 'user', password: 'user123' }
    ]
    const user = users.find(u => u.username === username && u.password === password)
    if (user) {
      return { success: true, user: { username: user.username } }
    }
    return { success: false, message: '用户名或密码错误' }
  }
}

export const saveDesktopState = async (data) => {
  try {
    const response = await api.post('/desktop/save', data)
    return response.data
  } catch (error) {
    console.log('使用本地存储保存桌面状态')
    localStorage.setItem(`desktop_${data.username}`, JSON.stringify(data.icons))
    return { success: true }
  }
}

export const getDesktopState = async (username) => {
  try {
    const response = await api.get(`/desktop/state/${username}`)
    return response.data
  } catch (error) {
    console.log('使用本地存储加载桌面状态')
    const saved = localStorage.getItem(`desktop_${username}`)
    if (saved) {
      return { success: true, icons: JSON.parse(saved) }
    }
    return { success: false, icons: [] }
  }
}

export const saveFile = async (data) => {
  try {
    const response = await api.post('/files/save', data)
    return response.data
  } catch (error) {
    console.log('使用本地存储保存文件')
    const files = JSON.parse(localStorage.getItem('files') || '{}')
    files[data.id || `file_${Date.now()}`] = data
    localStorage.setItem('files', JSON.stringify(files))
    return { success: true }
  }
}

export const getFile = async (fileId) => {
  try {
    const response = await api.get(`/files/${fileId}`)
    return response.data
  } catch (error) {
    console.log('使用本地存储加载文件')
    const files = JSON.parse(localStorage.getItem('files') || '{}')
    if (files[fileId]) {
      return { success: true, file: files[fileId] }
    }
    return { success: false }
  }
}

export default {
  login,
  saveDesktopState,
  getDesktopState,
  saveFile,
  getFile
}
