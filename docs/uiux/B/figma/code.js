const names = ['01 · Hi-fi & Prototype', '02 · Wireframe', '03 · UI Kit']
const codes = 'S01 S02 S03 S03-L S04-W S04-Q S04-D S04-A S04-T S01-T S02-E S02-G S02-V S02-M S02-P S03-C S03-B'.split(' ')
const grey = value => [{type:'SOLID', color:{r:value,g:value,b:value}}]

function unique(list, label) {
  if (list.length !== 1) throw Error('Cần đúng một ' + label + '. Kiểm tra lại file ResQRoad.')
  return list[0]
}

// Rebuild the layout using independent, editable layers without prototype links.
function draw(src, parent) {
  if (!src.visible) return
  const isText = src.type === 'TEXT'
  const isMap = src.name === 'Map/LocationPicker'
  const group = 'children' in src && !isMap
  const node = isText ? figma.createText() : group ? figma.createFrame() : figma.createRectangle()
  parent.appendChild(node)
  node.name = isMap ? 'Bản đồ và ghim' : src.name
  node.opacity = src.opacity
  if (isText) {
    node.fontName = {family:'Inter',style:src.fontName !== figma.mixed && /Bold/.test(src.fontName.style) ? 'Bold' : 'Regular'}
    node.fontSize = src.fontSize === figma.mixed ? 15 : src.fontSize
    node.characters = src.characters
    node.textAlignHorizontal = src.textAlignHorizontal
    node.textAutoResize = 'HEIGHT'
    node.resize(src.width,src.height)
    node.fills = grey(.14)
  } else {
    node.resize(src.width,src.height)
    const fill = src.fills !== figma.mixed && src.fills && src.fills[0]
    const dark = fill && fill.type === 'SOLID' && fill.color.r < .3
    node.fills = isMap ? grey(.87) : !fill ? [] : grey(dark ? (src.opacity < 1 ? .14 : .77) : fill.type === 'SOLID' && fill.color.r === 1 && fill.color.g === 1 ? 1 : .94)
    if (isMap || src.type === 'INSTANCE' || src.strokes.length) node.strokes = grey(.56)
    if (group) {
      node.clipsContent = true
      for (const child of src.children) draw(child,node)
    }
  }
  node.relativeTransform = src.relativeTransform
  if (isMap) {
    const label = figma.createText()
    parent.appendChild(label)
    label.fontName = {family:'Inter',style:'Bold'}
    label.characters = 'Bản đồ và ghim'
    label.x = src.x + (src.width-label.width)/2
    label.y = src.y + (src.height-label.height)/2
  }
}

async function build() {
  await figma.loadAllPagesAsync()
  const pages = figma.root.children
  const home = unique(pages.filter(p => p.children.some(n => n.type === 'FRAME' && n.name.startsWith('S01 ·'))),'trang S01')
  const sources = codes.map(code => unique(home.children.filter(n => n.type === 'FRAME' && n.name.startsWith(code+' ·')),code))
  const kit = unique(pages.flatMap(p => p.children).filter(n => n.type === 'FRAME' && n.name === '03   /   UI kit · ResQRoad'),'UI kit ResQRoad')
  const map = unique(kit.children.filter(n => n.type === 'COMPONENT' && n.name === 'Map/LocationPicker'),'Map/LocationPicker')
  const wf = pages.find(p => p.name === names[1])
  const ui = pages.find(p => p.name === names[2])
  if (pages.some(p => p !== home && p !== wf && p !== ui) || kit.parent !== home && kit.parent !== ui)
    throw Error('Có trang khác. Giữ nguyên để tránh di chuyển nhầm.')
  const old = new Map()
  for (const p of [home,wf].filter(Boolean)) {
    for (const n of p.children) {
      if (n.type !== 'FRAME' || !n.name.startsWith('WF / ')) continue
      const code = n.name.slice(5).split(' ')[0]
      if (old.has(code)) throw Error('Wireframe trùng mã '+code)
      old.set(code,n)
    }
  }
  await Promise.all(['Regular','Bold'].map(style => figma.loadFontAsync({family:'Inter',style})))
  const wire = wf || figma.createPage()
  wire.name = names[1]
  const library = ui || figma.createPage()
  library.name = names[2]
  if (!wf) wire.backgrounds = home.backgrounds
  if (!ui) library.backgrounds = home.backgrounds
  home.name = names[0]
  if (kit.parent === home) {
    library.appendChild(kit)
    kit.x = 0
    kit.y = 0
  }
  map.clipsContent = true
  await figma.setCurrentPageAsync(wire)
  let created = 0
  for (const [i,src] of sources.entries()) {
    const code = codes[i]
    let frame = old.get(code)
    if (frame && frame.parent === wire) continue
    if (!frame) {
      frame = figma.createFrame()
      try {
        frame.resize(src.width,src.height)
        for (const child of src.children) draw(child,frame)
        frame.name = 'WF / '+code
      } catch (error) {
        frame.remove()
        throw error
      }
      created++
    }
    wire.appendChild(frame)
    frame.x = i%5*470
    frame.y = Math.floor(i/5)*960
  }
  figma.viewport.scrollAndZoomIntoView(wire.children.slice(0,3))
  return 'Đã tách 3 trang. Thêm '+created+' wireframe.'
}
build().then(message => figma.closePlugin(message)).catch(error => figma.closePlugin(String(error)))
