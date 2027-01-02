import {playWidth as innerWidth,playHeight as innerHeight} from './dawn/viewport.js'
// Keep the child’s hands above the workbench, including after rotating the tablet.
export function workView(cam,ui,site,x,y,z,span,width,side=-1,pitch=.23){
 const bounds=ui.getBoundingClientRect(),w=innerWidth,h=innerHeight
 const across=h<=570&&w/h>=1.3
 const top=h<400?56:75,bottom=across?h-8:bounds.top-10
 const room=Math.max(90,bottom-top)
 const cx=across?bounds.left/2:w/2
 const pixels=Math.min(room/span,cx*1.69/width)
 const d=h/(2*Math.tan(40*Math.PI/360)*pixels)
 const mid=top+room*.5
 cam.userData.loom={site}
 cam.position.set(x+side*d*Math.cos(pitch),y+d*Math.sin(pitch),z)
 cam.fov=40;cam.lookAt(x,y,z)
 cam.setViewOffset(w,h,w/2-cx,h/2-mid,w,h)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 return {cx,mid,pixels}
}
export function simpleStand(T,scene,x,z){
 const stand=new T.Group();scene.add(stand);stand.position.set(x,0,z)
 const wood=new T.MeshStandardMaterial({color:0x934425,roughness:.79})
 const edge=new T.MeshStandardMaterial({color:0xe9a448,roughness:.48})
 function part(geo,material,y,group=stand){
  const mesh=new T.Mesh(geo,material);mesh.position.y=y;group.add(mesh)
  mesh.castShadow=mesh.receiveShadow=true;return mesh
 }
 const cylinder=(r,b,h,m,y,g)=>part(new T.CylinderGeometry(r,b,h,64),m,y,g)
 const ring=(r,s,m,y,g)=>{
  const mesh=part(new T.TorusGeometry(r,s,8,64),m,y,g);mesh.rotation.x=Math.PI/2;return mesh
 }
 cylinder(.25,.34,.154,wood,.08);cylinder(.122,.21,.572,wood,.39)
 cylinder(.27,.12,.14,wood,.65);ring(.3,.019,edge,.116)
 const disc=new T.Group();stand.add(disc)
 cylinder(.413,.4,.089,wood,.74,disc);ring(.408,.008,edge,.768,disc)
 const top=document.createElement('canvas');top.width=top.height=512
 const c=top.getContext('2d');c.translate(256,256)
 c.fillStyle='#bd743b';c.fillRect(-256,-256,512,512)
 for(let i=0;i<81;i++){
  c.beginPath();c.strokeStyle=i%3?'#eba45953':'#7e3d224d';c.lineWidth=i%4+1
  c.ellipse(i%7,1,i*3.4+1,i*3.6+1,.42,.012*i,7.12);c.stroke()
 }
 for(const r of [195,201,243,249]){c.beginPath();c.strokeStyle=r>=242?'#ffce77':'#834023';c.lineWidth=2;c.arc(0,0,r,0,2*Math.PI);c.stroke()}
 for(let j=0;j<18;j++){
  c.rotate(Math.PI/9);c.fillStyle='#ffde92';c.beginPath();c.moveTo(0,-232);c.lineTo(6,-222);c.lineTo(0,-212);c.lineTo(-6,-222);c.fill()
 }
 const map=new T.CanvasTexture(top);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const table=part(new T.CircleGeometry(.411,96),new T.MeshStandardMaterial({map}),.786,disc)
 table.rotation.x=-Math.PI/2;table.castShadow=false
 const shadow=part(new T.CircleGeometry(.29,56),new T.MeshBasicMaterial({color:0x4f1c16,transparent:true,opacity:.44,depthWrite:false}),.787,disc)
 shadow.rotation.x=-Math.PI/2;shadow.castShadow=false
 stand.visible=false
 return {stand,disc,shadow}
}
