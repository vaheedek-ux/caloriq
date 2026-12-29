import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Apple, Camera, Flame, Plus, Search, Target, Trash2, Utensils, X } from 'lucide-react';

const foods = [
  ['Matta rice','ചോറ്',130,2.7,28,0.3],['White rice','വെള്ള ചോറ്',130,2.4,28,0.3],
  ['Porotta','പൊറോട്ട',310,7,48,10],['Dosa','ദോശ',168,4,29,3.7],['Idli','ഇഡലി',58,2,12,0.4],
  ['Chicken biryani','ചിക്കൻ ബിരിയാണി',180,8,22,6],['Beef biryani','ബീഫ് ബിരിയാണി',200,9,23,8],
  ['Appam','അപ്പം',120,2,24,1],['Puttu','പുട്ട്',150,3,30,1],['Kadala curry','കടല കറി',160,8,22,4,'kadalacarry kadala curry kadala'],
  ['Banana','പഴം',89,1.1,23,0.3],['Egg','മുട്ട',155,13,1.1,11],['Chicken breast','ചിക്കൻ',165,31,0,3.6],
  ['Chapati','ചപ്പാത്തി',120,3.5,18,3],['Sambar','സാമ്പാർ',60,3,8,1.5],['Milk','പാൽ',61,3.2,4.8,3.3],
  ['Oats','ഓട്സ്',389,17,66,7],['Tea with milk','പാൽ ചായ',45,1,6,1.5],
  ['Poori','പൂരി',300,6,42,12,'poori puri'],['Ghee rice','നെയ്ച്ചോറ്',210,4,32,7,'ghee rice neychoru'],
  ['Chicken curry','ചിക്കൻ കറി',160,14,4,9,'chicken curry'],
  ['Fish curry','മീൻ കറി',110,12,3,5,'fish curry meen curry'],
  ['Beans curry','ബീൻസ് കറി',95,3,10,5,'beans curry beans thoran'],
  ['Payar upperi','പയർ ഉപ്പേരി',125,5,14,6,'payar upperi payar mezhukkupuratti'],
  ['Chutney','ചട്ണി',150,3,10,11,'chutney chatni chattni coconut chutney'],
  ['Idli','ഇഡലി',58,2,12,0.4,'iddali idly'],
  ['Puttu','പുട്ട്',150,3,30,1,'putt puttu']
];
const STORAGE_KEY = 'caloriq_food_entries_v1';
const todayKey = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
};
const fmt = n => Math.round(Number(n)||0).toLocaleString();

export default function App() {
  const [allEntries, setAllEntries] = useState([]);
  const [query, setQuery] = useState('');
  const [grams, setGrams] = useState(100);
  const [meal, setMeal] = useState('breakfast');
  const [tab, setTab] = useState('today');
  const [photo, setPhoto] = useState(null);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setAllEntries(Array.isArray(saved) ? saved : []);
    } catch {
      setAllEntries([]);
    }
  }, []);

  const entries = allEntries.filter(entry => entry.eaten_at === todayKey());
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? foods.filter(f => f[0].toLowerCase().includes(q) || f[1].includes(q) || (f[6] || '').toLowerCase().includes(q)).slice(0,6) : [];
  }, [query]);

  const totals = entries.reduce((a,e) => ({
    cal:a.cal+Number(e.calories), p:a.p+Number(e.protein),
    c:a.c+Number(e.carbs), f:a.f+Number(e.fat)
  }), {cal:0,p:0,c:0,f:0});

  function saveEntries(next) {
    setAllEntries(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function addFood(food) {
    const amount = Math.max(1, Math.min(3000, Number(grams) || 100));
    const factor = amount / 100;
    const row = {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      eaten_at: todayKey(), food_name:food[0], quantity_grams:amount,
      calories:+(food[2]*factor).toFixed(1), protein:+(food[3]*factor).toFixed(1),
      carbs:+(food[4]*factor).toFixed(1), fat:+(food[5]*factor).toFixed(1),
      meal_type:meal, created_at:new Date().toISOString()
    };
    saveEntries([row, ...allEntries]);
    setNotice(food[0] + ' added to your food diary');
    setQuery('');
    setPhoto(null);
  }

  function remove(id) {
    saveEntries(allEntries.filter(entry => entry.id !== id));
    setNotice('Food entry removed');
  }

  return <div className="app">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon"><Activity/></span> CALORIQ<span className="reg">®</span></div>
      <div className="side-label">WORKSPACE</div>
      <button className={'nav '+(tab==='today'?'active':'')} onClick={()=>setTab('today')}><Target/> Overview</button>
      <button className={'nav '+(tab==='log'?'active':'')} onClick={()=>setTab('log')}><Utensils/> Food diary</button>
      <div className="side-bottom"><div className="user-chip"><div className="avatar">C</div><div><b>Personal tracker</b><small>Saved on this device</small></div></div></div>
    </aside>
    <main className="main">
      <header><div><span className="eyebrow">{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</span><h1>{tab==='today'?'Good day.':'Your food diary.'}</h1><p className="muted">{tab==='today'?'Small choices. Better energy.':'Everything you have eaten today.'}</p></div><div className="date-pill"><span className="live-dot"/> TODAY</div></header>
      {notice && <div className="notice" onClick={()=>setNotice('')}>{notice}<X size={15}/></div>}
      {tab==='today' && <>
        <section className="hero-card"><div><span className="eyebrow">DAILY CALORIE INTAKE</span><div className="cal-number">{fmt(totals.cal)} <small>kcal</small></div><p>Calories logged today</p><div className="progress"><i style={{width:Math.min(100,totals.cal/2000*100)+'%'}}/></div><small className="muted">{fmt(Math.max(0,2000-totals.cal))} kcal to a sample 2,000 kcal reference</small></div><div className="hero-ring"><Flame size={28}/><b>{Math.round(totals.cal/2000*100)}%</b><small>of reference</small></div><div className="hero-glow"/></section>
        <section className="macro-grid">
          <div className="macro"><span>PROTEIN</span><b>{fmt(totals.p)}<small> g</small></b><div className="mini-bar"><i style={{width:Math.min(100,totals.p/100*100)+'%'}}/></div></div>
          <div className="macro"><span>CARBS</span><b>{fmt(totals.c)}<small> g</small></b><div className="mini-bar purple"><i style={{width:Math.min(100,totals.c/250*100)+'%'}}/></div></div>
          <div className="macro"><span>FATS</span><b>{fmt(totals.f)}<small> g</small></b><div className="mini-bar pink"><i style={{width:Math.min(100,totals.f/70*100)+'%'}}/></div></div>
        </section>
        <section className="section-head"><div><span className="eyebrow">NUTRITION TRACKER</span><h2>Add what you ate</h2></div><span className="muted">Search or use a photo</span></section>
        <section className="add-card">
          <div className="search-wrap"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search foods — try dosa, rice, biryani…"/></div>
          {matches.length>0 && <div className="results">{matches.map(f=><button key={f[0]} onClick={()=>addFood(f)}><span><b>{f[0]}</b><small>{f[1]} · per 100g</small></span><strong>{f[2]} kcal</strong><Plus size={17}/></button>)}</div>}
          <div className="add-controls"><label>QUANTITY (g)<input type="number" min="1" max="3000" value={grams} onChange={e=>setGrams(e.target.value)}/></label><label>MEAL<select value={meal} onChange={e=>setMeal(e.target.value)}><option value="breakfast">Breakfast</option><option value="lunch">Lunch</option><option value="dinner">Dinner</option><option value="snack">Snack</option></select></label></div>
          <label className="photo-button"><Camera size={18}/> Upload food photo<input type="file" accept="image/*" onChange={e=>setPhoto(e.target.files?.[0]||null)}/></label>
          {photo && <div className="photo-preview"><img src={URL.createObjectURL(photo)} alt="Selected food"/><span>{photo.name}</span><span className="muted">Photo selected — search for the food above to add its calories.</span></div>}
          <p className="disclaimer">Nutrition values are estimates per 100g. Actual values vary by recipe and preparation.</p>
        </section>
      </>}
      <section className="section-head diary-head"><div><span className="eyebrow">TODAY'S INTAKE</span><h2>{tab==='log'?'Food diary':'Recent entries'}</h2></div><span className="count">{entries.length} ITEMS</span></section>
      <section className="diary">{entries.length===0?<div className="empty"><Apple/><b>Your food story starts here.</b><span>Add your first meal above.</span></div>:entries.map(e=><div className="entry" key={e.id}><div className="food-icon"><Utensils/></div><div className="entry-name"><b>{e.food_name}</b><small>{e.meal_type} · {e.quantity_grams}g</small></div><strong>{fmt(e.calories)} <small>kcal</small></strong><button className="delete" onClick={()=>remove(e.id)} aria-label="Delete entry"><Trash2 size={17}/></button></div>)}</section>
      <footer>CALORIQ® <span>MADE FOR MINDFUL EATING · DATA SAVED LOCALLY ON THIS DEVICE</span></footer>
    </main>
  </div>;
}
