const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  get: (key) => ipcRenderer.invoke('db:get', key),
  set: (key, value) => ipcRenderer.invoke('db:set', key, value),

  getProducts: () => ipcRenderer.invoke('db:getProducts'),
  getProductById: (id) => ipcRenderer.invoke('db:getProductById', id),
  createProduct: (data) => ipcRenderer.invoke('db:createProduct', data),
  updateProduct: (id, data) => ipcRenderer.invoke('db:updateProduct', id, data),
  deleteProduct: (id) => ipcRenderer.invoke('db:deleteProduct', id),
  updateProductStock: (sku, delta) => ipcRenderer.invoke('db:updateProductStock', sku, delta),

  getSales: () => ipcRenderer.invoke('db:getSales'),
  createSale: (data) => ipcRenderer.invoke('db:createSale', data),
  checkout: (cart, total, user) => ipcRenderer.invoke('db:checkout', cart, total, user),
  voidSale: (saleId) => ipcRenderer.invoke('db:voidSale', saleId),

  getUsers: () => ipcRenderer.invoke('db:getUsers'),
  createUser: (data) => ipcRenderer.invoke('db:createUser', data),
  verifyPassword: (username, password) => ipcRenderer.invoke('db:verifyPassword', username, password),
  deleteUser: (id) => ipcRenderer.invoke('db:deleteUser', id),
  changePassword: (id, currentPassword, newPassword) => ipcRenderer.invoke('db:changePassword', id, currentPassword, newPassword),

  getSessions: () => ipcRenderer.invoke('db:getSessions'),
  createSession: (data) => ipcRenderer.invoke('db:createSession', data),
  closeSession: (id, data) => ipcRenderer.invoke('db:closeSession', id, data),
  deleteSession: (id) => ipcRenderer.invoke('db:deleteSession', id),

  backupDB: () => ipcRenderer.invoke('db:backup'),
  restoreDB: () => ipcRenderer.invoke('db:restore'),
  resetDB: () => ipcRenderer.invoke('db:reset'),

  getDbStatus: () => ipcRenderer.invoke('db:status'),
})
