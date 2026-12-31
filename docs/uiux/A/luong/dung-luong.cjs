// Xuất sơ đồ SVG tự chứa và PNG 2×. Cần Node.js, Playwright và Chromium hoặc Edge.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const out=__dirname,B=path.resolve(out,'../../B')
const navy='#112C46',muted='#456179',blue='#2058C5',sea='#006960',orange='#AD430F',gray='#CEDBE5'
const palette={ink:[navy,navy,'white'],base:['#F0F5FC','#A3BEDD',navy],act:['#E6EFFE','#6C9DE4','#154694'],fix:['#FFF2E6','#EBA675','#923B10'],ok:['#DEF5EF','#61BAAB','#005D55'],end:[sea,sea,'white']}
let svg='',id,boards=[]
const put=s=>{svg+=s+'\n'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function text(x,y,str,size=22,weight=400,color=navy,anchor='middle',limit=0,halo=false){
 put(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}" data-max="${limit}" ${halo?'paint-order="stroke" stroke="white" stroke-width="9" stroke-linejoin="round"':''}>${esc(str)}</text>`)
}
function rect(x,y,w,h,fill,stroke='none',r=0,sw=2){
 put(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`)
}
function line(d,color=gray,sw=2){put(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}"/>`)}
const cols=[navy,orange,blue,sea]
function arrow(pts,mode=0,title='',tx,ty,size=18){
 const d=pts.map((a,i)=>(i?'L':'M')+a.join(' ')).join(' ')
 put(`<path d="${d}" fill="none" stroke="${cols[mode]}" stroke-width="3" stroke-linejoin="round" ${mode===2?'stroke-dasharray="9 7"':''} marker-end="url(#m${mode})"/>`)
 if(title) text(tx,ty,title,size,700,cols[mode],'middle',0,true)
}
function label(x,y,t,mode=0){text(x,y,t,18,700,cols[mode],'middle',0,true)}
function node(x,y,code,title,style='base',wide=226,h=94){
 const [fill,border,fg]=palette[style]
 rect(x-wide/2,y-h/2,wide,h,fill,border,15)
 text(x,y-10,code,17,700,style==='base'?muted:fg,'middle',wide-12)
 text(x,y+23,title,22,700,fg,'middle',wide-15)
}
function diamond(x,y,a,b){
 put(`<path fill="#FFF1DF" stroke="#D0762F" stroke-width="2.5" d="M${x} ${y-72}l128 72 -128 72 -128 -72Z"/>`)
 text(x,y-5,a,21,700,'#893609','middle',154)
 text(x,y+20,b,21,700,'#893609','middle',150)
}
function begin(key,kind,title,sub){
 id=key;svg=''
 boards.push({id,key,kind,title,sub})
 let accent=key[0]==='U'?blue:sea
 put(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1600" height="900" viewBox="0 0 1600 900" font-family="Arial, sans-serif" role="img"><title>${esc(key+' · '+title)}</title><desc>${esc(sub)}</desc><defs>`)
 cols.forEach((color,i)=>put(`<marker id="m${i}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="12" markerHeight="12" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L10 5L0 10Z" fill="${color}"/></marker>`))
 put('</defs>')
 rect(0,0,1600,900,'white')
 rect(48,32,7,22,accent)
 text(68,50,key+'    /    '+kind.toUpperCase(),19,700,accent,'start')
 text(1552,50,'ResQRoad    /    Cứu hộ xe máy',19,700,muted,'end')
 text(46,108,title,43,700,navy,'start',1503)
 text(48,150,sub,23,400,muted,'start',1500)
 line('M48 178H1552')
}
function finish(links,question=''){
 line('M48 820H1552')
 if(question)text(48,868,question,21,700,navy,'start',1040)
 else {
  for(const [x,mode,str] of [[48,0,'Thao tác của khách'],[340,1,'Sửa hoặc quay lại'],[617,2,'Phản hồi mô phỏng']]){
   arrow([[x,859],[x+52,859]],mode);text(x+68,866,str,19,400,navy,'start')
  }
 }
 text(1552,867,links,19,700,muted,'end',question?440:566)
 put('</svg>')
 boards.at(-1).svg=svg
}
function screen(code,x,y,h,wire=false){
 const w=h*390/844,s=fs.readFileSync(path.join(B,wire?'wireframe':'anh',code+'.png')).toString('base64')
 rect(x-w/2-6,y-6,w+12,h+12,'#FFF','#A8BDCF',15,2)
 put(`<image x="${x-w/2}" y="${y}" width="${w}" height="${h}" xlink:href="data:image/png;base64,${s}"/>`)
}
function overview(){
 begin('U01','User Flow','Từ lúc xe thủng lốp đến khi đội cứu hộ lên đường','Đơn mẫu #19 của An Phát. Người lái có thể sửa điểm hẹn, xem lại báo giá và tìm lại đơn từ trang chính.')
 const x=[165,482,800,1118,1435]
 node(x[0],271,'S01','Trang chính','ink')
 node(x[1],271,'S02','Kiểm tra sự cố')
 diamond(800,271,'Điểm hẹn','đúng chưa?')
 node(1118,271,'S03','Chọn An Phát','act')
 node(1435,271,'S03-L','Đang gửi')
 arrow([[278,271],[369,271]],0,'Gọi ngay',324,249,16)
 arrow([[595,271],[672,271]])
 arrow([[928,271],[1005,271]],0,'Đúng',967,250)
 arrow([[1231,271],[1322,271]],0,'Gửi',1277,250)
 node(165,484,'S02-E','Thiếu vị trí','fix')
 node(482,484,'S02-G','Đặt ghim')
 node(800,484,'S02-V','Kiểm tra mốc')
 node(1118,484,'S02-M','Đã xác nhận','ok')
 node(1435,484,'S04-W','Nhận mã #19','ok')
 arrow([[800,343],[800,369],[165,369],[165,437]],1,'Mất GPS',345,355)
 arrow([[800,369],[800,405],[482,405],[482,437]],1,'Sai vị trí',640,392)
 arrow([[278,484],[369,484]],0,'Đặt ghim',323,464,16)
 arrow([[595,484],[687,484]],0,'Chọn điểm',641,464,16)
 arrow([[913,484],[1005,484]],0,'Xác nhận',959,464,16)
 arrow([[800,531],[800,572],[482,572],[482,531]],1,'Đặt lại',641,558)
 arrow([[1118,437],[1118,318]],0,'Tìm cứu hộ',1118,383)
 arrow([[1435,318],[1435,437]],2,'1,2 giây',1435,383)
 node(1435,676,'S04-Q   /   190.000 đ','Xem tổng tiền')
 node(1118,676,'S04-D','Xác nhận giá','act')
 node(800,676,'S04-A','Đã tiếp nhận')
 node(482,676,'S04-T   /   20 phút','Đội đã đi','end')
 node(165,676,'S01-T','Thẻ đơn #19')
 arrow([[1435,531],[1435,629]],2,'5 giây',1435,587)
 arrow([[1322,676],[1231,676]],0,'Duyệt giá',1277,653,16)
 arrow([[1118,723],[1118,773],[1435,773],[1435,723]],1,'Quay lại xem giá',1277,759)
 arrow([[1005,676],[913,676]],0,'Đồng ý',959,653,16)
 arrow([[687,676],[595,676]],2,'6 giây',641,653,16)
 arrow([[369,676],[278,676]],0,'Về',324,655,17)
 arrow([[165,723],[165,773],[482,773],[482,723]],0,'Mở lại đơn #19',323,759)
 finish('Chi tiết điểm hẹn ở U02   ·   Chọn đội ở U04')
}
function wire(){
 begin('U02','User Flow   /   Wireflow','Khi mất GPS, làm sao hẹn thợ đúng cổng trường?','Mai biết tên trường nhưng chưa có vị trí trên bản đồ. Cô cần kiểm tra đúng cổng trước khi tìm đội cứu hộ.')
 let steps=[['S02-E','Thiếu vị trí'],['S02-G','Chọn điểm'],['S02-V','Kiểm tra mốc'],['S02-M','Đã xác nhận']]
 const x=[192,598,1002,1408]
 steps.forEach(([k,t],i)=>{
  text(x[i],226,k+'   ·   '+t,22,700,i===3?sea:i===0?orange:navy)
  screen(k,x[i],255,448,true)
  if(i)arrow([[x[i-1]+116,467],[x[i]-116,467]],0,['','Đặt ghim','Chạm bản đồ','Xác nhận điểm'][i],(x[i]+x[i-1])/2,447,19)
 })
 arrow([[1002,709],[1002,777],[598,777],[598,709]],1,'Sai cổng? Đặt lại ghim',800,765,21)
 finish('US1   →   R1   →   UC03   →   T1','Cần quan sát liệu người thử có kiểm tra lại mốc trước khi xác nhận.')
}
function navigation(){
 begin('U03','User Flow   /   Screen Flow','Hai lối vào từ trang chính','Người chưa có đơn đi qua hai bước tạo yêu cầu. Khi đội đã xuất phát, thẻ #19 mở lại đúng đơn đang xử lý.')
 const a=180,b=601,c=1016,e=1420
 rect(353,204,1202,225,'#F3F7FC','none',18)
 rect(353,451,1202,339,'#F0F8F6','none',18)
 text(47,238,'TRANG CHÍNH',17,700,muted,'start')
 text(380,238,'TẠO YÊU CẦU     /     Hai bước của cùng một biểu mẫu',18,700,blue,'start')
 text(380,486,'CHI TIẾT ĐƠN #19     /     Trạng thái và hộp thoại',18,700,sea,'start')
 node(a,311,'S01','Chưa có đơn','ink')
 node(b,311,'S02    /    Bước 1','Thông tin sự cố')
 node(c,311,'S03    /    Bước 2','Chọn đơn vị')
 node(e,311,'S03-L','Đang gửi')
 arrow([[293,311],[488,311]],0,'Gọi cứu hộ ngay',391,295)
 arrow([[714,311],[903,311]],0,'Tìm cứu hộ',808,295)
 arrow([[1129,311],[1307,311]],0,'Gửi yêu cầu',1218,295)
 arrow([[1016,358],[1016,401],[601,401],[601,358]],1,'Sửa thông tin',809,388)
 node(e,567,'S04-W','Chờ báo giá')
 node(c,567,'S04-Q','Chờ khách duyệt')
 node(c,723,'S04-D   /   Hộp thoại','Xác nhận giá','fix')
 node(b,723,'S04-A','Chờ xuất phát')
 node(b,567,'S04-T','Đội đã lên đường','end')
 node(a,567,'S01-T','Có đơn #19','act')
 arrow([[1420,358],[1420,520]],2,'Nhận mã #19',1420,443)
 arrow([[1307,567],[1129,567]],2,'Có báo giá',1217,549)
 arrow([[966,614],[966,676]],0,'Duyệt',924,652)
 arrow([[1066,676],[1066,614]],1,'Quay lại',1117,652)
 arrow([[903,723],[714,723]],0,'Đồng ý',809,705)
 arrow([[601,676],[601,614]],2,'Đã xuất phát',681,652)
 arrow([[488,567],[293,567]],0,'Về trang chính',390,549)
 arrow([[180,614],[180,652],[399,652],[399,594],[488,594]],0,'Mở lại đơn #19',285,638)
 text(1196,690,'“Quay lại” chỉ đóng',21,700,orange,'start')
 text(1196,721,'hộp thoại. Đơn vẫn chờ',21,400,navy,'start')
 text(1196,752,'khách duyệt giá.',21,400,navy,'start')
 finish('US7   →   R7   →   UC04   →   T4')
}

function compare(){
 begin('U04','User Flow   /   Biểu mẫu và chọn đội','Sửa thông tin và so sánh hai đội trước khi gửi','Luồng trên bản HTML. Người lái đã có điểm hẹn và có thể kiểm tra lại biểu mẫu trước khi gửi yêu cầu.')
 node(165,290,'S02   /   S02-M','Kiểm tra dữ liệu','ink')
 diamond(478,290,'Đủ thông','tin chưa?')
 node(800,290,'S03','So sánh hai đội','act')
 diamond(1118,290,'Đang chọn','đội nào?')
 node(1435,290,'S03-L','Đang gửi','base',206)
 arrow([[278,290],[350,290]])
 arrow([[606,290],[687,290]],0,'Đủ',646,269)
 arrow([[913,290],[990,290]])
 arrow([[1246,290],[1332,290]],0,'An Phát',1289,270,16)
 node(478,505,'S02   /   S02-M','Báo thiếu dữ liệu','fix')
 arrow([[478,362],[478,458]],1,'Thiếu',478,419)
 arrow([[365,505],[165,505],[165,337]],1,'Bổ sung',262,488)
 arrow([[800,337],[800,414],[640,414],[640,598],[77,598],[77,337]],1,'Sửa thông tin ở bước 1',350,584)
 node(1118,505,'S03    /    Chỉ xem','Minh Long','fix')
 arrow([[1118,362],[1118,458]],0,'Minh Long',1118,417)
 arrow([[1005,505],[881,505],[881,337]],1,'Chọn An Phát',939,535,16)
 node(1435,505,'S04-W','Nhận mã #19','end')
 arrow([[1435,337],[1435,458]],2,'1,2 giây',1435,407)
 rect(48,648,1504,136,'#EFF5FA','none',14)
 for(let [x,k,t,u] of [[74,'Dữ liệu cần có','Mốc địa chỉ, mô tả 10–500 ký tự','và số liên hệ. Ảnh là tùy chọn.'],[562,'Giá và thời gian dự kiến','Minh Long 145.000 đ, 30 phút.','An Phát 160.000 đ, 20 phút.'],[1047,'Giới hạn của đơn mẫu','Chỉ An Phát nhận đơn #19.','Minh Long dùng để so sánh.']]){
 text(x,687,k,21,700,blue,'start');text(x,724,t,22,400,navy,'start');text(x,754,u,22,400,navy,'start')
 }
 finish('R2   ·   K1 trên HTML       /       R3–R4   ·   T2')
}
function task(key,title,sub,steps,links,goal){
 begin(key,'Task Flow',title,sub)
 let width=1504/steps.length
 steps.forEach(([code,verb,body,auto],i)=>{
  let x=48+(i+.5)*width,last=i===steps.length-1
  let color=last?sea:navy
  rect(x-104,208,208,36,last?'#DCF4ED':'#EAF1F9','none',18)
  text(x,233,'0'+(i+1)+'     /     '+code,18,700,color)
  text(x,283,verb,24,700,color,'middle',width-10)
  screen(code,x,310,407)
  body.split('|').forEach((s,j)=>text(x,760+j*27,s,20,400,muted,'middle',width-14))
  if(i)arrow([[x-width+110,514],[x-110,514]],auto?2:0,auto||'',x-width/2,495,17)
 })
 finish(links,goal)
}
overview();wire();navigation();compare()
task('T01','Gửi một yêu cầu cứu hộ','Khách đã đăng nhập. GPS xác định đúng điểm hẹn và người lái giữ dịch vụ vá lốp xe máy.',[
 ['S01','Gọi cứu hộ','Mở biểu mẫu từ|trang chính.'],
 ['S02','Kiểm tra sự cố','Kiểm tra mốc, mô tả và|liên hệ. Chọn Tìm cứu hộ.'],
 ['S03','Chọn An Phát','Đối chiếu giá và thời gian|trước khi gửi yêu cầu.'],
 ['S03-L','Chờ hệ thống','Nút gửi tạm khóa để|tránh gửi trùng.'],
 ['S04-W','Nhận mã #19','Yêu cầu đã gửi. Công ty|chưa báo tổng tiền.','1,2 giây']
 ],'R3–R4   ·   UC14, UC03, UC04   ·   T2','Tác vụ hoàn tất khi khách nhìn thấy mã đơn, trước bước duyệt giá.')
task('T02','Xác nhận điểm hẹn khi mất GPS','Mai muốn gặp thợ ở cổng chính Đại học Bách khoa Hà Nội. Trong lần đặt ghim này, cô chọn đúng điểm ngay từ đầu.',[
 ['S02-E','Mở bản đồ','Khi thấy báo thiếu vị trí,|chọn Đặt ghim.'],
 ['S02-G','Chọn nơi đang đứng','Chạm vào điểm gần cổng|trên bản đồ minh họa.'],
 ['S02-V','Đối chiếu tên cổng','Đọc lại mốc địa chỉ và|chọn Xác nhận điểm.'],
 ['S02-M','Kiểm tra biểu mẫu','Điểm hẹn đã hiện cùng|thông tin sự cố.']
 ],'R1   ·   UC03   ·   T1','Tác vụ kết thúc ở điểm hẹn đã xác nhận. Nhánh đặt lại ghim nằm ở U02.')
task('T03','Kiểm tra phụ phí và duyệt báo giá','Người lái đã gửi yêu cầu cho An Phát và chấp nhận tổng tiền sau khi kiểm tra phụ phí.',[
 ['S04-W','Chờ báo giá','Mã #19 đã xuất hiện.|Giá ước tính là 160.000 đ.'],
 ['S04-Q','Đối chiếu tổng tiền','Cộng 30.000 đ phụ phí.|Chọn Duyệt giá 190.000 đ.','5 giây'],
 ['S04-D','Đồng ý giá','Đọc lại số tiền và xác nhận|trong hộp thoại.'],
 ['S04-A','Kiểm tra trạng thái','Công ty đã tiếp nhận đơn.|Đội chưa xuất phát.']
 ],'R5   ·   UC09 bước 3–4   ·   T3','Khách đã duyệt 190.000 đ. Thời gian di chuyển sẽ tính từ lúc đội lên đường.')
task('T04','Tìm lại đơn cứu hộ đang xử lý','Sau khi duyệt báo giá, người lái muốn biết đội đã đi chưa và xem lại đúng yêu cầu từ trang chính.',[
 ['S04-A','Chờ đội xuất phát','Công ty đã nhận đơn.|Khách chờ thông báo mới.'],
 ['S04-T','Đọc thời gian dự kiến','Khi đội đã lên đường,|chọn Về trang chính.','6 giây'],
 ['S01-T','Mở thẻ đơn #19','Chọn Xem đơn #19 trên|trang chính.'],
 ['S04-T','Kiểm tra lại đơn','Đối chiếu mã #19, trạng thái|và tổng đã duyệt 190.000 đ.']
 ],'R6–R7   ·   UC09 bước 5, UC04   ·   T4','Khách mở lại cùng một đơn. Thời gian dự kiến là 20 phút từ lúc đội xuất phát.')

function price(){
 begin('U05','User Flow   /   Báo giá','Khi nào khách đồng ý trả 190.000 đ?','An Phát báo thêm 30.000 đ so với giá ước tính. Khách có thể xem lại báo giá trước khi chốt số tiền.')
 node(165,308,'S04-W   /   Ước tính','160.000 đ','ink')
 node(482,308,'S04-Q   /   +30.000 đ','190.000 đ','act')
 diamond(800,308,'Duyệt giá','ngay?')
 node(1118,308,'S04-D   /   Hộp thoại','Đọc lại tổng tiền')
 diamond(1435,308,'Đồng ý','190.000 đ?')
 arrow([[278,308],[369,308]],2,'5 giây',323,288)
 arrow([[595,308],[672,308]])
 arrow([[928,308],[1005,308]],0,'Duyệt giá',966,286,16)
 arrow([[1231,308],[1307,308]])
 node(800,599,'S04-Q','Vẫn chờ duyệt','fix')
 arrow([[800,380],[800,552]],1,'Chưa',800,468)
 arrow([[687,599],[482,599],[482,355]],1,'Xem lại giá',482,478)
 arrow([[1371,344],[1371,424],[979,424],[979,599],[913,599]],1,'Quay lại',1207,410)
 node(1435,599,'S04-A','Đã tiếp nhận','ok')
 node(1146,599,'S04-T   /   20 phút','Đội đã đi','end',200)
 arrow([[1435,380],[1435,552]],0,'Đồng ý',1435,473)
 arrow([[1322,599],[1246,599]],2,'6 giây',1284,579)
 finish('R5–R6   ·   UC09, UC04   ·   T3–T4')
}
price()
task('T05','Sửa điểm hẹn mà vẫn giữ thông tin sự cố','Trong bản HTML, người lái muốn thay vị trí GPS bằng ghim thủ công sau khi đã nhập mô tả và số liên hệ.',[
 ['S03','Quay lại biểu mẫu','Chọn Sửa thông tin ở|bước chọn đơn vị.'],
 ['S02','Sửa vị trí','Giữ nguyên mô tả và|số liên hệ.'],
 ['S02-G','Chọn điểm mới','Chạm vào vị trí mới|trên bản đồ minh họa.'],
 ['S02-V','Xác nhận điểm','Kiểm tra ghim trước khi|xác nhận điểm mới.'],
 ['S02-M','Kiểm tra dữ liệu','Đối chiếu mô tả, số liên hệ|và vị trí ghim mới.']
 ],'R2   ·   UC03   ·   K1 trên HTML','K1 kiểm tra việc giữ dữ liệu trên HTML. Các ảnh minh họa dùng dữ liệu mẫu.')


async function render(){
 for(const sub of ['anh','svg']){
  for(const f of fs.existsSync(path.join(out,sub))?fs.readdirSync(path.join(out,sub)):[]){
   if(/^(U0[1-5]|T0[1-5]|00-Tong-quan)\.(png|svg)$/.test(f))fs.closeSync(fs.openSync(path.join(out,sub,f),'r+'))
  }
 }
 const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
 const browser=await chromium.launch(fs.existsSync(edge)?{executablePath:edge,headless:true}:{headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1600,height:900},deviceScaleFactor:2})
 for(let sub of ['anh','svg'])fs.mkdirSync(path.join(out,sub),{recursive:true})
 for(const b of boards){
  await page.setContent('<!DOCTYPE html><style>body{margin:0}svg{display:block}</style>'+b.svg)
  await page.evaluate(()=>document.fonts.ready)
  const bad=await page.evaluate(()=>{
    const errors=[],t=[...document.querySelectorAll('text')].map(n=>({n,box:n.getBBox()}))
    t.forEach(({n,box:b},i)=>{
     if(b.x<0||b.x+b.width>1600||b.y<0||b.y+b.height>900||(+n.dataset.max&&b.width>+n.dataset.max)) errors.push([n.textContent,b.width])
     for(let j=0;j<i;j++){const r=t[j].box;if(r.x<b.x+b.width&&r.x+r.width>b.x&&r.y<b.y+b.height-2&&r.y+r.height>b.y+2)errors.push([n.textContent,t[j].n.textContent])}
    });return errors
  })
  if(bad.length)throw Error(b.id+' '+JSON.stringify(bad))
  fs.writeFileSync(path.join(out,'svg',b.id+'.svg'),b.svg)
  await page.screenshot({path:path.join(out,'anh',b.id+'.png')})
 }
 const pairs=['U01','T01','U02','T02','U03','T04','U04','T05','U05','T03'].map(id=>boards.findIndex(b=>b.id===id))
 await page.setViewportSize({width:1648,height:2500})
 await page.setContent('<!DOCTYPE html><style>body{margin:0;background:#DFE9F0;font:700 30px Arial;color:#112C46;padding:24px}header{display:flex;justify-content:space-between;align-items:center;height:60px}main{display:grid;grid-template-columns:1fr 1fr;gap:24px}p{margin:8px 0 12px;font-size:22px}img{width:788px;display:block}</style><header>ResQRoad &nbsp; / &nbsp; Luồng gọi cứu hộ xe máy <span style="font-size:21px">5 User Flow &nbsp; + &nbsp; 5 Task Flow</span></header><main>'+pairs.map(i=>'<div><img src="data:image/png;base64,'+fs.readFileSync(path.join(out,'anh',boards[i].id+'.png')).toString('base64')+'"></div>').join('')+'</main>')
 await page.screenshot({path:path.join(out,'anh','00-Tong-quan.png'),clip:{x:0,y:0,width:1648,height:2421}})
 }finally{await browser.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1})
