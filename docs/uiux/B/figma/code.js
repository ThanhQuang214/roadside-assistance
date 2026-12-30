// Local development plugin for the dedicated UI/UX file only.
async function build(){
const p=figma.currentPage;if(p.id!=='0:1')throw Error('page')
const W='FFFFFF',B='2563EB',I='142641',M='526681',L='EAF1FF',G='F5F8FC',A='92400E',S='166534',E='D8E2EF'
const color=h=>({r:parseInt(h.slice(0,2),16)/255,g:parseInt(h.slice(2,4),16)/255,b:parseInt(h.slice(4),16)/255}),paint=h=>[{type:'SOLID',color:color(h)}]
for(let style of ['Regular','Semi Bold','Bold'])await figma.loadFontAsync({family:'Inter',style})
function put(a,n,x,y,w,h,c,r=0){a.appendChild(n);n.x=x;n.y=y;n.resize(w,h);n.fills=paint(c);n.cornerRadius=r;return n}
function box(a,x,y,w,h,c,r=0,name='Surface'){let n=put(a,figma.createRectangle(),x,y,w,h,c,r);n.name=name;return n}
function t(a,s,x,y,z=15,c=I,b=0,align=0){let n=figma.createText();a.appendChild(n);n.fontName={family:'Inter',style:['Regular','Semi Bold','Bold'][b]};n.fontSize=z;n.characters=s;n.fills=paint(c);n.x=Math.round(x-n.width*align);n.y=y;if(align===.5){n.textAutoResize='HEIGHT';n.resize(a.width-16,n.height);n.x=8;n.textAlignHorizontal='CENTER'}n.name=s.split('\n')[0];return n}
function frame(a,name,x,y,w,h,c,r=0,comp=false){let n=put(a,comp?figma.createComponent():figma.createFrame(),x,y,w,h,c,r);n.name=name;return n}
function inst(a,k,x,y,labels=[]){let n=k.createInstance();a.appendChild(n);n.x=x;n.y=y;let ts=n.children.filter(q=>q.type==='TEXT');labels.forEach((s,i)=>{let v=ts[i];if(!v)throw Error(k.name);let mid=v.x+v.width/2;v.characters=s;});return n}

if(!p.name.startsWith('ResQRoad') || p.children.some(n=>n.name.startsWith('WF /')))throw Error('Kiểm tra đúng trang và các wireframe hiện có')
let k=await figma.getNodeByIdAsync('2:128');if(!k||k.type!=='COMPONENT'||k.name!=='Map/LocationPicker'||!k.parent||k.parent.id!=='2:80')throw Error('map');k.clipsContent=true
const ids={"S01":"3:4","S01-T":"3:49","S02":"3:93","S02-M":"3:152","S02-E":"3:209","S02-G":"3:266","S02-V":"3:310","S02-P":"3:354","S03":"3:369","S03-C":"3:402","S03-L":"3:435","S03-B":"3:464","S04-W":"3:484","S04-Q":"3:527","S04-D":"3:554","S04-A":"3:589","S04-T":"3:614"},out=[]
let j=0;for(let id of ['S01','S02','S02-G','S03','S04-W','S04-Q','S04-D','S04-A','S04-T']){
let src=await figma.getNodeByIdAsync(ids[id]);if(!src||src.type!=='FRAME'||src.parent!==p||!src.name.startsWith(id+' ·'))throw Error(id)
let w=frame(p,'WF / '+id,j%5*450,2950+Math.floor(j/5)*940,390,844,W);j++
for(let n of src.children){if(n.type==='TEXT'){let a=n.clone();w.appendChild(a);a.x=n.x;a.y=n.y;a.fills=paint('343434')}else if(n.type==='INSTANCE'||n.type==='FRAME'){let r=box(w,n.x,n.y,n.width,n.height,'EEEEEE',5);r.strokes=paint('ACACAC');let label=n.name.includes('Map')||n.name.includes('ghim')?'Bản đồ và ghim':n.findAll(v=>v.type==='TEXT').map(v=>v.characters).join('  ·  ');let a=t(w,label,12,n.y+6,13,'343434',1);a.textAutoResize='HEIGHT';a.resize(n.width-14,a.height);a.x=n.x+7;a.y=n.y+(n.height-a.height)/2;a.textAlignHorizontal='CENTER'}else if(n.width===390){let a=box(w,0,0,390,844,'333333');a.opacity=.6}}
out.push(w.id)}
return out.length
}
build().then(count=>figma.closePlugin('Đã tạo '+count+' wireframe và giới hạn bản đồ.')).catch(e=>figma.closePlugin(String(e)))
