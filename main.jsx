import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapContainer, TileLayer, Marker, Popup, Polyline, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './style.css';

// Real OpenStreetMap base map with editable SRM campus waypoint coordinates.
// Coordinates are approximate starter pins; move them to your exact memory spots.
const stops = [
  {
    id: 1,
    name: 'University Building',
    short: 'Where I gave you your first rose',
    lat: 12.82331, lng: 80.04245,
    clue: 'Return to the place where a rose became more than just a flower.',
    memory: 'This is where I gave you your first rose. I hope you remember that moment as fondly as I do. 🌹',
    photo: ''
  },
  {
    id: 2,
    name: 'Road beside Faculty of Medicine',
    short: 'Our first hand-hold',
    lat: 12.82405, lng: 80.04355,
    clue: 'Find the road beside the Faculty of Medicine. This is where one little touch became a memory.',
    memory: 'This is where we held hands for the first time. ♡',
    photo: ''
  },
  {
    id: 3,
    name: 'Girls’ Hostel Road',
    short: 'My favourite road',
    lat: 12.82195, lng: 80.04505,
    clue: 'Follow the road near the Girls’ Hostel. It may look like an ordinary road to everyone else, but not to me.',
    memory: 'This is my favourite road. You know the reason. Some places become special just because of the person we share them with. ♡',
    photo: ''
  },
  {
    id: 4,
    name: 'Road between Faculty of Medicine and Hostels',
    short: 'Our first kiss',
    lat: 12.82295, lng: 80.04435,
    clue: 'One last turn, between the Faculty of Medicine and the hostels. Your final campus treasure is waiting here.',
    memory: 'This is where we had our first kiss. The kind of memory that makes an ordinary road feel like it belongs in our story forever. ♡',
    photo: ''
  },
];

const makePin = (number, locked) => L.divIcon({
  className: 'treasure-pin-wrap',
  html: `<span class="treasure-pin ${locked ? 'is-locked' : ''}">${locked ? '🔒' : `<b>✦</b><small>${number}</small>`}</span>`,
  iconSize: [44, 48], iconAnchor: [22, 24]
});

function FlowerGarden() {
  return <div className="garden" aria-label="The flowers from your reference image, floating gently">
    <div className="glow-orb" />
    {Array.from({length: 22}, (_,i) => <i className="spark" key={i} style={{'--i':i, left:`${4+(i*37)%92}%`, top:`${5+(i*23)%88}%`}} />)}
    {Array.from({length: 12}, (_,i) => <i className="drifting-petal" key={`petal-${i}`} style={{'--i':i, left:`${(i*29)%96}%`, '--delay':`${i*-.8}s`}} />)}
    <img className="reference-flower" src="/birthday-flowers.webp" alt="Pink flowers, taken from the flower image you shared" />
  </div>;
}

function App() {
  const [page, setPage] = useState('ask');
  const [noMessage, setNoMessage] = useState(false);
  const [active, setActive] = useState(1);
  const [unlocked, setUnlocked] = useState(1);
  const [visited, setVisited] = useState([]);
  const [satellite, setSatellite] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const route = useMemo(() => stops.map(s => [s.lat,s.lng]), []);
  const currentStop = stops.find(s => s.id === active) || stops[0];
  const progress = Math.round((visited.length / stops.length) * 100);

  return <main>
    {page === 'ask' && <section className="screen ask-screen">
      <div className="tiny-flower top-left">✿</div><div className="tiny-flower bottom-right">✿</div>
      <div className="ask-card">
        <div className="eyebrow">A tiny question for my favourite person</div>
        <div className="mini-blooms">✿　❀　✿</div>
        <h1>Hi baby,</h1>
        <p className="ask-line">would you like to go on a date with me?</p>
        <div className="ask-actions">
          <button className="primary" onClick={() => {setNoMessage(false); setPage('flowers')}}>Yes, obviously ♡</button>
          <button className="no-button" onClick={() => setNoMessage(true)}>No</button>
        </div>
        {noMessage && <div className="no-pop" role="status">Mard hoon na, “no” ka matlab nahi jaanta. 😌</div>}
        <div className="footnote">P.S. this date comes with a little campus tour.</div>
      </div>
    </section>}

    {page === 'flowers' && <section className="screen flower-screen">
      <div className="flower-heading"><span className="eyebrow">Picked with love, just for you</span><h1>Here are some flowers for you, baby.</h1><p>Not as pretty as you, but I tried. ♡</p></div>
      <FlowerGarden />
      <button className="primary continue" onClick={() => setPage('walk')}>Take a walk with me <span>→</span></button>
    </section>}

    {page === 'walk' && <section className="walk-page">
      <header className="walk-header"><span className="eyebrow">A little quest made just for you</span><h1>Our little journey <span>♡</span></h1><p>Read the clues, follow the golden trail across our real SRM campus map, and uncover the little pieces of us.</p></header>
      <div className="hunt-progress"><div className="progress-copy"><b>Memory trail</b><span>{visited.length} of {stops.length} treasures found</span></div><div className="progress-track"><i style={{width:`${progress}%`}} /></div></div>
      <div className="map-layout">
        <div className="map-shell">
          <MapContainer center={[12.8232,80.0438]} zoom={16} scrollWheelZoom={true} zoomControl={false}>
            {satellite ? <TileLayer attribution='Tiles &copy; Esri' url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" /> : <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />}
            <ZoomControl position="bottomright" />
            <Polyline positions={route} pathOptions={{color:'#a66b32',weight:5,opacity:.95,dashArray:'3 11',lineCap:'round'}} />
            {stops.map(s => <Marker key={s.id} position={[s.lat,s.lng]} icon={makePin(s.id, s.id > unlocked)} eventHandlers={{click:()=>{if(s.id<=unlocked)setActive(s.id)}}}><Popup><b>{s.id<=unlocked?s.name:'A hidden treasure'}</b><br/>{s.id<=unlocked?s.short:'Find the previous stop to unlock this pin.'}</Popup></Marker>)}
          </MapContainer>
          <div className="map-label">✦ THE SRM TREASURE TRAIL · KATTANKULATHUR</div>
          <div className="map-compass" aria-hidden="true"><span>N</span><b>✥</b><small>S</small></div>
          <div className="map-scroll-label">FOLLOW THE DOTTED TRAIL</div>
          <button className="layer-toggle" onClick={()=>setSatellite(v=>!v)}>{satellite?'Street map':'Satellite view'}</button>
        </div>
        <aside className="stops-panel">
          <div className="panel-top"><span className="eyebrow">✦ YOUR FIELD JOURNAL ✦</span><h2>Find the next clue</h2><p>Each stop unlocks the next one. No skipping our story. ♡</p></div>
          <div className="current-clue"><span className="clue-label">YOUR CURRENT CLUE · STOP 0{currentStop.id}</span><h3>{currentStop.name}</h3><p>{currentStop.clue}</p></div>
          <div className="stop-list">{stops.map((s,i)=><button className={`stop-card ${active===s.id?'selected':''} ${s.id>unlocked?'locked':''}`} key={s.id} disabled={s.id>unlocked} onClick={()=>setActive(s.id)}>
            <span className="stop-number">{s.id>unlocked?'🔒':visited.includes(s.id)?'✓':`0${i+1}`}</span><span className="stop-copy"><b>{s.id>unlocked?'Mystery stop':s.name}</b><small>{s.id>unlocked?'Unlock the previous clue first':s.short}</small></span><span className="stop-arrow">{visited.includes(s.id)?'♡':'↗'}</span>
          </button>)}</div>
          {active && <div className="memory-card"><div className="memory-kicker">✦ TREASURE #{String(currentStop.id).padStart(2,'0')} · FIELD NOTE ✦</div><h3>{currentStop.name}</h3><p>{currentStop.memory}</p>{currentStop.photo && <img src={currentStop.photo} alt="Our memory"/>}{!visited.includes(currentStop.id) ? <button className="primary found-button" onClick={()=>{setVisited(v=>[...v,currentStop.id]);setUnlocked(Math.min(stops.length,currentStop.id+1));if(currentStop.id<stops.length)setActive(currentStop.id+1)}}>I found it · reveal next clue ♡</button> : <p className="found-note">This memory is yours to keep. ♡</p>}</div>}
        </aside>
      </div>
      <div className="walk-end"><div className="end-flower">✿</div><p>{visited.length===stops.length?'You found every little piece of us.':'One last destination is waiting beyond these four memories...'}</p><button className="primary" onClick={()=>setPage('forever')} disabled={visited.length!==stops.length}>Unlock the final destination ♡</button></div>
      <footer>Map data & tiles © OpenStreetMap contributors · Satellite imagery © Esri · Campus pins are approximate and should be fine-tuned to your exact spots.</footer>
    </section>}

    {page === 'forever' && <section className="screen forever-screen"><div className="forever-stars">✦　·　✧　·　✦</div><div className="couple-art"><div className="person person-one">♡</div><div className="person person-two">♡</div><div className="kiss">♥</div></div><div className="eyebrow">The best part is still ahead</div><h1>And the walk goes on...</h1><p className="forever-copy">From our little campus corners to all the places life takes us, I hope I get to keep walking beside you.</p><h2>Happy Birthday, Babe (Aunty) ♡</h2><button className="primary" onClick={()=>setPage('letter')}>Read my letter ✉</button></section>}
    {page === 'letter' && <section className="letter-screen">
      <div className="fireworks" aria-hidden="true">
        {Array.from({length: 12}, (_,i)=><span key={i} style={{'--i':i}} />)}
      </div>
      <div className="letter-topline">✦ A little piece of my heart ✦</div>
      <article className="coffee-paper">
        <div className="paper-stamp">FOR MY KANU ♡</div>
        <h1>To my Kanika,</h1>
        <p>Kanu, i can never express how much i love you and how much you mean to mean i want to spend my entire life with you isisliye agree karwata hu mai tumhe ki ghar walo ke saath rho because i see a very long future with you so i want everything to be perfect to ab pls agree to this kanika you dont have any idea how much ive changed as a person since you came into my life ik mai accha nhi hu tu khush nhi hai merese but trust me kanika i love you alot wala alot im so so so blesssed and im so glad that you took birth today and you chose to support me while everyone was against me thank you for understanding me throughout helping me through things and most of all for being w me youre notmy girlfriend kanika youre my wife i loveee you so so much kanu happy birthday</p>
        <div className="paper-signoff">Forever yours, ♡</div>
      </article>
      <div className="song-player">
        <span>♫</span><div><b>Kangana</b><small>Add your licensed audio file as <code>public/kangana.mp3</code></small></div>
        <audio controls loop src="/kangana.mp3">Your browser does not support audio.</audio>
      </div>
      <button className="primary back-to-us" onClick={()=>setPage('forever')}>Back to our little forever ♡</button>
    </section>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
