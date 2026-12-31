// Dựng 4 hình từ nội dung P2-HANH-TRINH.md. Chạy bằng Node.js, cần @napi-rs/canvas và Arial.
const {createCanvas, Path2D}=require('@napi-rs/canvas')
const {writeFileSync}=require('node:fs')
const {join}=require('node:path')
const ink='#122c44',gray='#40566a',line='#b9cbd2',warm='#9f3e1a',teal='#00685f'
let c,ctx
function start(height){
 c=createCanvas(2880,height*2);ctx=c.getContext('2d');ctx.scale(2,2);rect(0,0,1440,height,'#ffffff')
}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function shape(d,color,stroke,sw=3){
 let path=new Path2D(d)
 if(color){ctx.fillStyle=color;ctx.fill(path)}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(path)}
}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function words(x,y,s,size,color=ink,bold=false,max=1400,center=false){
 ctx.fillStyle=color;ctx.textAlign=center?'center':'left';ctx.font=(bold?'bold ':'')+size+'px Arial'
 for(let row of s.split('|')){
  let w=ctx.measureText(row).width
  if (w>max+1) throw new Error(row+' too wide '+w+' / '+max)
  ctx.fillText(row,x,y)
  y+=Math.round(size*1.23)
 }
}
function finish(name){
 writeFileSync(join(__dirname,name+'.png'),c.toBuffer('image/png'))
}
function avatar(mai) {
 const ochre='#f1ac43',mint='#53b8af',skin='#f8c399',shadow='#d58b64',hair='#202f42'
 ctx.save();ctx.translate(18,26)
 dot(158,158,151,mai?'#faeace':'#d9f0ec')
 ctx.beginPath();ctx.arc(158,158,151,0,Math.PI*2);ctx.clip()
 if(mai){
  shape('M7 231 V137 L24 118 L47 137 V231 M49 230 V162 H91 V231 M253 230 V143 H293 V230','#edc98c')
  shape('M3 140 H46 M243 144 H305',null,'#deae63',9)
  shape('M92 103 Q49 111 61 160 Q69 197 34 225 Q92 251 116 207 Q147 175 124 111Z',hair)
 } else {
  dot(258,95,41,'#fff');shape('M258 69 V95 L277 107',null,teal,5)
 }
 shape('M36 325 Q40 252 96 233 L136 216 H181 L239 234 Q282 251 293 325Z',mai?ochre:teal)
 shape('M129 191 L182 189 L189 234 L160 260 L124 232 Z',skin)
 shape('M129 196 L183 184 L186 210 Q163 227 127 215 Z',shadow)
 shape('M118 228 L158 249 L195 228 L171 318 H139Z','#fffaf0')
 shape('M124 222 L158 250 L136 270 L112 244 Z M188 222 L158 250 L182 270 L209 243Z',mai?'#d7872c':mint)
 shape('M96 129 Q91 56 161 54 C209 56 220 84 218 133 C217 174 207 205 175 211 Q140 213 116 179 Q89 179 87 154 Q85 141 98 142Z',skin)
 shape('M94 144 Q72 88 107 54 Q157 5 211 55 Q245 78 224 114 Q190 110 164 82 Q156 108 119 122 L115 159 L104 151 Q99 139 94 144Z',hair)
 if(mai){
  shape('M89 118 Q62 31 149 22 Q225 14 241 88 Q185 64 106 122Z','#fffcf6',ink,4)
  shape('M95 104 Q151 64 238 82 L251 95 Q179 77 102 119Z',ochre,ink)
  shape('M106 134 Q136 201 178 213',null,hair,6)
  dot(105,147,8,ochre)
 }else{
  shape('M82 114 Q67 39 148 22 Q223 13 240 85 Q163 65 116 109Z',ink)
  shape('M90 99 Q156 56 248 83',null,mint,9)
  shape('M119 140 L145 141 M145 135 h36 q1 27 -17 27 q-20 0 -19 -27 M181 139 L192 139 M192 135 H220 Q220 160 205 160 Q190 159 192 135',null,hair,4)
 }
 shape('M151 127 Q161 122 171 126 M194 125 Q203 121 209 126 M166 182 Q181 190 195 180',null,hair,3.2)
 dot(164,143,4.4,hair);dot(203,142,4.3,hair)
 shape('M183 147 Q185 155 188 160 Q189 164 181 164',null,shadow,3)
 ctx.restore()
}
function persona(mai){
 start(370)
 const name=mai?'Mai':'Nam',a=mai?warm:teal
 avatar(mai)
 words(357,52,'CHÂN DUNG GIẢ ĐỊNH',21,a,true)
 words(357,112,name,53,ink,true)
 words(357,160,mai?'Hẹn thợ đúng cổng trường':'Cân nhắc giữa giá và thời gian',34,ink,true)
 rect(357,185,1037,2,line)
 words(357,228,mai?'Tan ca muộn, Mai bị thủng lốp. Cô nhận ra tên trường nhưng không biết số nhà.':'Nam có lịch hẹn. Khi xe hỏng, anh phải quyết định có nên trả thêm để thợ đến sớm.',26,gray,false,1060)
 words(357,285,'Trở ngại',26,a,true)
 words(538,285,mai?'Trường có nhiều lối vào và điện thoại chưa cho phép định vị.':'Mỗi đội báo một mức giá. Anh chưa biết tổng tiền sau phụ phí.',26,ink,false,880)
 words(357,331,'Điều cần biết',26,a,true)
 words(538,331,mai?'Thợ sẽ đến cổng nào? Nếu ghim sai, cô có thể sửa ở đâu?':'Anh sẽ trả bao nhiêu và khi nào đội cứu hộ xuất phát?',26,ink,false,880)
 finish(mai?'persona-mai':'persona-nam')
}

function journey(mai){
 start(810)
 const r=mai?[
  ['Xe hỏng','Hỏi người gần đó|xem tiệm nào mở.','Lúng túng','Tiệm bên đường|đã đóng cửa.','Mở trang chính để|tìm đội cứu hộ.','S01'],
  ['Hẹn chỗ','Đọc tên trường|qua điện thoại.','Lo nhầm cổng','Tên trường chưa|xác định được lối vào.','Khi mất GPS, chọn|điểm hẹn trên bản đồ.','S02-E → S02-G'],
  ['Xác nhận','Nhắc lại địa chỉ|và mô tả xe.','Chưa chắc chắn','Hai người có thể hiểu|khác nhau về vị trí.','Đọc lại tên cổng,|đặt lại ghim nếu sai|rồi xác nhận.','S02-V → S02-M'],
  ['Gửi và chờ','Gọi lại hỏi xem thợ|đã nhận tin chưa.','Sốt ruột','Khó biết yêu cầu|đã đến nơi chưa.','Thấy mã #19 và biết|đang chờ công ty|báo giá.','S03-L → S04-W']
 ]:[
  ['Tìm dịch vụ','Gọi từng nơi, nhớ|giá và giờ hẹn.','Phân vân','Đội rẻ hơn có thể|đến muộn hơn.','So sánh giá và thời|gian dự kiến của|hai đội cạnh nhau.','S03'],
  ['Nhận báo giá','Hỏi lại về khoản|phí phát sinh.','Dè dặt','Tổng tiền cao hơn|mức ước tính.','Đối chiếu 160.000 đ|và 30.000 đ phụ phí|với tổng 190.000 đ.','S04-Q'],
  ['Quyết định','Nhắc lại số tiền|trước khi đồng ý.','Thận trọng','Muốn kiểm tra lại giá|trước khi chốt.','Xem lại báo giá hoặc|xác nhận số tiền trên|hộp thoại.','S04-D ↔ S04-Q'],
  ['Theo dõi','Gọi điện hỏi xem|thợ đã đi chưa.','Nóng lòng','Dễ tính thời gian chờ|từ lúc duyệt giá.','Phân biệt lúc nhận|đơn và lúc xuất phát.|Tìm đơn từ trang chủ.','S04-A → S04-T → S01-T']
 ]
 words(30,65,mai?'Hành trình của Mai khi mất GPS':'Hành trình của Nam khi chọn đội cứu hộ',42,ink,true)
 words(1410-266,63,'HÀNH TRÌNH GIẢ ĐỊNH',22,teal,true)
 rect(30,102,1380,2,line)
 rect(30,331,1380,168,'#fff3e9')
 rect(30,508,1380,181,'#e9f6f2')
 ;['Giai đoạn','Khi chưa có|ứng dụng','Cảm xúc và|vướng mắc','Hỗ trợ của|ResQRoad'].forEach((v,i)=>words(45,[164,247,390,562][i],v,25,[ink,gray,warm,teal][i],true))
 r.forEach((col,i)=>{
  let x=238+294*i
  if(i>0)shape('M'+(x-36)+' 151 h19 m-8 -8 l8 8 l-8 8',null,gray,3)
  rect(x-19,211,1.5,469,line)
  words(x,163,col[0],28,ink,true,245)
  words(x,247,col[1],24,gray,false,268)
  words(x,376,col[2],25,warm,true,268)
  words(x,419,col[3],24,ink,false,268)
  words(x,552,col[4],24,ink,false,268)
  words(x,663,col[5],22,teal,true,268)
 })
 words(35,757,'Cần kiểm chứng',25,ink,true)
 words(263,757,mai?'Mai có tự phát hiện và sửa được ghim sai trước khi tìm đội cứu hộ không?':'Nam tính 20 phút từ lúc duyệt giá hay từ khi đội cứu hộ xuất phát?',27,ink,false,1135)
 finish(mai?'hanh-trinh-mai':'hanh-trinh-nam')
}
for(let mai of [true,false]){persona(mai);journey(mai)}

