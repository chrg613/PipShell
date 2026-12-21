const fs=require('fs'),path=require('path')
// Some npm versions strip execute bits on the macOS spawn helper.
if(process.platform==='darwin'){
  const helper=path.join(__dirname,'node_modules','node-pty','prebuilds','darwin-'+process.arch,'spawn-helper')
  if(fs.existsSync(helper)&&!(fs.statSync(helper).mode&0o100))fs.chmodSync(helper,fs.statSync(helper).mode | 0o100)
}
module.exports=require('node-pty')
