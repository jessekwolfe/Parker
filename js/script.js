const STORAGE_KEY = 'babyFirsts_v1'

const el = {
  carousel: document.getElementById('carousel'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  addBtn: null,
  empty: document.getElementById('empty'),
  formDialog: document.getElementById('formDialog'),
  // form-related elements will be populated after loading `templates/form.html`
  form: null,
  title: null,
  date: null,
  description: null,
  photoInput: null,
  photoPreview: null,
  cancelBtn: null,
  snackbar: document.getElementById('snackbar'),
  formTitle: null
}

let entries = []
let currentIndex = 0
let editingIndex = null
let photoData = null

function loadData(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    if(!raw) return []
    return JSON.parse(raw)
  }catch(e){console.error(e);return []}
}

function saveData(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

function formatDate(iso){
  if(!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})
}

function renderCarousel(){
  el.carousel.innerHTML = ''
  if(entries.length === 0){
    el.empty.style.display = 'block'
    return
  }
  el.empty.style.display = 'none'
  const track = document.createElement('div')
  track.className = 'carousel-track'

  entries.forEach((it, idx) => {
    const card = document.createElement('article')
    card.className = 'card'

    const photoWrap = document.createElement('div')
    photoWrap.className = 'photo'
    if(it.photo){
      const img = document.createElement('img')
      img.src = it.photo
      img.alt = it.title || 'Photo'
      photoWrap.appendChild(img)
    } else {
      photoWrap.textContent = 'No photo'
    }

    const meta = document.createElement('div')
    meta.className = 'meta'

    const h3 = document.createElement('h3')
    h3.textContent = it.title || 'Untitled'
    const time = document.createElement('time')
    time.textContent = formatDate(it.date)
    const p = document.createElement('p')
    p.textContent = it.description || ''

    meta.appendChild(h3)
    meta.appendChild(time)
    meta.appendChild(p)

    card.appendChild(photoWrap)
    card.appendChild(meta)
    track.appendChild(card)
  })

  el.carousel.appendChild(track)
  updatePosition()
}

function updatePosition(){
  const track = el.carousel.querySelector('.carousel-track')
  if(!track) return

  const cards = track.children
  if(!cards || cards.length === 0) return

  const idx = Math.max(0, Math.min(currentIndex, cards.length - 1))
  const card = cards[idx]

  // center card within carousel
  const carouselWidth = el.carousel.clientWidth
  const cardCenter = card.offsetLeft + card.offsetWidth / 2
  let translate = (carouselWidth / 2) - cardCenter

  // clamp translate so track doesn't reveal empty space beyond edges
  const trackWidth = track.scrollWidth
  const maxTranslate = 0 // can't translate right beyond 0
  const minTranslate = Math.min(0, carouselWidth - trackWidth)
  translate = Math.max(minTranslate, Math.min(translate, maxTranslate))

  track.style.transform = `translateX(${translate}px)`

  // mark active card
  Array.from(cards).forEach((c, i) => {
    if(i === idx) c.classList.add('active')
    else c.classList.remove('active')
  })
}

function next(){
  if(entries.length === 0) return
  currentIndex = (currentIndex + 1) % entries.length
  updatePosition()
}

function prev(){
  if(entries.length === 0) return
  currentIndex = (currentIndex - 1 + entries.length) % entries.length
  updatePosition()
}

function openForm(idx = null){
  editingIndex = idx
  photoData = null
  el.photoInput.value = ''
  el.photoPreview.innerHTML = ''

  if(idx === null){
    el.formTitle.textContent = "Add Baby's First"
    el.title.value = ''
    el.date.value = ''
    el.description.value = ''
  } else {
    const it = entries[idx]
    el.formTitle.textContent = 'Edit First'
    el.title.value = it.title || ''
    el.date.value = it.date || ''
    el.description.value = it.description || ''
    if(it.photo){
      const img = document.createElement('img')
      img.src = it.photo
      el.photoPreview.appendChild(img)
      photoData = it.photo
    }
  }
  el.formDialog.showModal()
}

function closeForm(){
  el.formDialog.close()
}

function handlePhotoInput(e){
  const f = e.target.files && e.target.files[0]
  if(!f) return
  const reader = new FileReader()
  reader.onload = () => {
    photoData = reader.result
    el.photoPreview.innerHTML = ''
    const img = document.createElement('img')
    img.src = photoData
    el.photoPreview.appendChild(img)
  }
  reader.readAsDataURL(f)
}

function handleSubmit(e){
  e.preventDefault()
  const title = el.title.value.trim()
  const date = el.date.value
  const description = el.description.value.trim()
  if(!title || !date) return showToast('Please provide title and date')

  const item = {
    id: editingIndex === null ? Date.now() : entries[editingIndex].id,
    title, date, description, photo: photoData
  }

  if(editingIndex === null){
    entries.push(item)
    currentIndex = entries.length - 1
  } else {
    entries[editingIndex] = item
    currentIndex = editingIndex
  }

  saveData()
  renderCarousel()
  closeForm()
  showToast('Saved')
}

function deleteEntry(idx){
  if(!confirm('Delete this first?')) return
  entries.splice(idx,1)
  if(currentIndex >= entries.length) currentIndex = Math.max(0, entries.length - 1)
  saveData()
  renderCarousel()
  showToast('Deleted')
}

function showToast(msg){
  el.snackbar.textContent = msg
  el.snackbar.classList.add('show')
  el.snackbar.setAttribute('aria-hidden','false')
  setTimeout(()=>{
    el.snackbar.classList.remove('show')
    el.snackbar.setAttribute('aria-hidden','true')
  },1800)
}

function attachListeners(){
  el.nextBtn.addEventListener('click', next)
  el.prevBtn.addEventListener('click', prev)

  // form-related listeners (ensure elements exist)
  if(el.photoInput) el.photoInput.addEventListener('change', handlePhotoInput)
  if(el.cancelBtn) el.cancelBtn.addEventListener('click', closeForm)
  if(el.form) el.form.addEventListener('submit', handleSubmit)

  window.addEventListener('keydown', (e)=>{
    if(e.key==='ArrowRight') next()
    if(e.key==='ArrowLeft') prev()
    if(e.key==='Escape' && el.formDialog.open) el.formDialog.close()
  })
  window.addEventListener('resize', ()=>{
    // re-center on resize
    requestAnimationFrame(updatePosition)
  })
}

// load form template, then initialize app
entries = loadData()

async function loadFormTemplate(){
  try{
    const res = await fetch('templates/form.html')
    if(!res.ok) throw new Error('Failed to load form template')
    const html = await res.text()
    el.formDialog.innerHTML = html

    // wire up dynamic elements
    el.form = document.getElementById('firstForm')
    el.title = document.getElementById('title')
    el.date = document.getElementById('date')
    el.description = document.getElementById('description')
    el.photoInput = document.getElementById('photoInput')
    el.photoPreview = document.getElementById('photoPreview')
    el.cancelBtn = document.getElementById('cancelBtn')
    el.formTitle = document.getElementById('formTitle')

  }catch(err){
    console.error('Error loading form template:', err)
    // fallback: create a minimal form if fetch fails
    const fallback = document.createElement('form')
    fallback.id = 'firstForm'
    fallback.innerHTML = '<p>Unable to load form template.</p>'
    el.formDialog.appendChild(fallback)
    el.form = fallback
  }
}

async function loadEntries(){
  // try to load entries from JSON file first; if it fails, fall back to localStorage
  try{
    const res = await fetch('data/firsts.json')
    if(res.ok){
      const json = await res.json()
      // validate array
      if(Array.isArray(json)){
        entries = json.map(item=>({
          id: item.id || Date.now(),
          title: item.title || '',
          date: item.date || '',
          description: item.description || '',
          photo: item.photo || null
        }))
        return
      }
    }
  }catch(err){
    console.warn('Could not load data/firsts.json, falling back to localStorage')
  }

  // fallback to localStorage
  entries = loadData()

  // If localStorage is empty (common when opening index.html via file://),
  // provide an embedded sample so the UI is usable offline without a server.
  if(!entries || entries.length === 0){
    console.warn('No entries found in localStorage — loading embedded sample. To load `data/firsts.json`, run a local HTTP server (see README).')
    entries = [
      {id: 1, title: 'First Smile (Local)', date: new Date().toISOString().slice(0,10), description: 'The very first smile captured!', photo: null},
      {id: 2, title: 'First Steps (Local)', date: new Date().toISOString().slice(0,10), description: 'Took first wobbly steps across the living room.', photo: null}
    ]
  }
}

loadFormTemplate().then(async ()=>{
  await loadEntries()
  attachListeners()
  renderCarousel()
  renderTitleBlocks()
})

function renderTitleBlocks(){
  const h1 = document.querySelector('h1')
  if(!h1) return
  const text = h1.textContent.trim()
  if(!text) return

  const palette = ['#ff9999','#ffcc66','#ffe680','#80e6b3','#66ccff','#b380ff','#ff80cc']

  // create container
  const container = document.createElement('span')
  container.className = 'title-blocks'
  container.setAttribute('aria-hidden','true')

  // split into letters and create blocks
  Array.from(text).forEach((ch, i) => {
    const span = document.createElement('span')
    span.className = 'block'
    if(ch === ' '){
      span.classList.add('space')
      span.textContent = '\u00A0'
    } else {
      span.textContent = ch
      // pick a pastel color cycling through palette
      span.style.background = palette[i % palette.length]
      const rotation = Math.random() * 10 - 5; // Random between -5 and 5
      span.style.transform = `rotate(${rotation}deg)`;
    }
    container.appendChild(span)
  })

  // replace the H1 content but keep original accessible label
  h1.setAttribute('data-original', text)
  h1.setAttribute('aria-label', text)
  h1.textContent = ''
  h1.appendChild(container)
}
