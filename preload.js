const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('pipHost',{
  send:(...args)=>ipcRenderer.send('action',...args),
  listen:fn=>ipcRenderer.on('event',(_event,...args)=>fn(...args))
})
