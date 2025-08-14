
import React, { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, Users, Bell, Plus, Search, CheckCircle2, CalendarDays, MapPin, Phone, Mail, NotebookPen, LogOut, ChevronLeft } from 'lucide-react'

const LS = { leads:'mahakal_leads_v1', settings:'mahakal_settings_v1', auth:'mahakal_auth_v1', notifications:'mahakal_notifications_v1' }
const DEFAULT_SETTINGS = { executives:['Anuja','Rahul','Sneha'], sources:['Walk-in','Portal','Referral','Facebook','Instagram'], stages:['New','Contacted','Site Visit','Negotiation','Won','Lost'], pushEnabled:true }
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36).slice(4)
const save = (k,v)=> localStorage.setItem(k, JSON.stringify(v))
const load = (k,f)=> { try { return JSON.parse(localStorage.getItem(k) || '') } catch { return f } }

function seedLeadsIfEmpty(){
  const cur = load(LS.leads)
  if (cur && cur.length) return cur
  const now = new Date()
  const seed = [
    { id: uid(), name:'Rohan Patel', contact:'98200 11111', email:'rohan@example.com', budget:'80L', location:'Panvel', source:'Portal', executive:'Anuja', stage:'Contacted', notes:['Asked for 2BHK near NMIA'], followups:[{id:uid(), date:new Date(now.getFullYear(),now.getMonth(),now.getDate()).toISOString(), note:'Call back 4 pm'}], createdAt: now.toISOString(), updatedAt: now.toISOString() },
    { id: uid(), name:'Priya Deshmukh', contact:'98920 22222', email:'priya@example.com', budget:'1.1Cr', location:'Kharghar', source:'Referral', executive:'Rahul', stage:'Site Visit', notes:['Prefers high floor'], followups:[], siteVisit:new Date(now.getFullYear(),now.getMonth(),now.getDate()+1).toISOString(), createdAt: now.toISOString(), updatedAt: now.toISOString() },
  ]
  save(LS.leads, seed); return seed
}

function Login({onLogin}){
  const [email,setEmail]=useState(''); const [mobile,setMobile]=useState(''); const [password,setPassword]=useState('')
  return (<div className='min-h-screen grid place-items-center bg-gray-50'>
    <div className='card w-full max-w-md'>
      <div className='text-2xl font-semibold mb-4 flex items-center gap-2'><Users size={18}/> Mahakal CRM</div>
      <div className='space-y-3'>
        <div><div className='text-sm mb-1'>Email</div><input className='input' value={email} onChange={e=>setEmail(e.target.value)} placeholder='you@company.com' type='email'/></div>
        <div><div className='text-sm mb-1'>Mobile</div><input className='input' value={mobile} onChange={e=>setMobile(e.target.value)} placeholder='98xxxxxx'/></div>
        <div><div className='text-sm mb-1'>Password</div><input className='input' value={password} onChange={e=>setPassword(e.target.value)} placeholder='••••••••' type='password'/></div>
        <button className='btn w-full' onClick={()=> onLogin({email, mobile, name: email.split('@')[0] || 'Admin'})}>Login</button>
      </div>
    </div>
  </div>)
}

export default function App(){
  const [auth,setAuth]=useState(()=>load(LS.auth,null))
  const [settings,setSettings]=useState(()=>load(LS.settings,DEFAULT_SETTINGS) || DEFAULT_SETTINGS)
  const [leads,setLeads]=useState(()=>seedLeadsIfEmpty())
  const [view,setView]=useState('dashboard')
  const [selected,setSelected]=useState(null)
  const [filters,setFilters]=useState({q:'',stage:'All',exec:'All'})
  const [notifications,setNotifications]=useState(()=>load(LS.notifications,[]))
  useEffect(()=>save(LS.auth,auth),[auth])
  useEffect(()=>save(LS.settings,settings),[settings])
  useEffect(()=>save(LS.leads,leads),[leads])
  useEffect(()=>save(LS.notifications,notifications),[notifications])

  const todayISO = new Date().toISOString().slice(0,10)
  const todaysFollowups = leads.flatMap(l => (l.followups||[]).map(f=>({lead:l,f}))).filter(x=> (x.f.date||'').slice(0,10)===todayISO && !x.f.done)
  const pendingSiteVisits = leads.filter(l=> l.stage==='Site Visit' && l.siteVisit && l.siteVisit.slice(0,10)>=todayISO)
  const won = leads.filter(l=> l.stage==='Won').length
  const lost = leads.filter(l=> l.stage==='Lost').length

  const Header = () => (
    <div className='sticky top-0 bg-white/80 backdrop-blur border-b'>
      <div className='container py-3 flex items-center justify-between'>
        <div className='flex items-center gap-3'><div className='h-9 w-9 grid place-items-center rounded-2xl bg-black text-white'>M</div><div className='font-semibold'>Mahakal Leads</div><span className='badge ml-2'>Admin</span></div>
        <div className='flex items-center gap-2'>
          <button className={'btn-outline '+(view==='dashboard'?'ring-1':'' )} onClick={()=>setView('dashboard')}><LayoutDashboard size={16}/>Dashboard</button>
          <button className={'btn-outline '+(view==='list'?'ring-1':'' )} onClick={()=>setView('list')}><Users size={16}/>Leads</button>
          <button className={'btn-outline '+(view==='notifications'?'ring-1':'' )} onClick={()=>setView('notifications')}><Bell size={16}/>Alerts {notifications.some(n=>!n.read)?'•':''}</button>
          <button className={'btn-outline '+(view==='settings'?'ring-1':'' )} onClick={()=>setView('settings')}><NotebookPen size={16}/>Settings</button>
          <button className='btn-outline' onClick={()=>{ localStorage.removeItem(LS.auth); setAuth(null) }}><LogOut size={16}/>Logout</button>
        </div>
      </div>
    </div>
  )

  if(!auth) return <Login onLogin={setAuth} />

  const Stat = ({title,value,Icon}) => (<div className='card'><div className='text-sm text-gray-500 mb-2 flex items-center gap-2'><Icon size={16}/>{title}</div><div className='text-3xl font-semibold'>{value}</div></div>)

  const Dashboard = () => (
    <div className='container py-6 space-y-6'>
      <div className='grid md:grid-cols-3 gap-4'>
        <Stat title=\"Today's Follow-ups\" value={todaysFollowups.length} Icon={CalendarDays}/>
        <Stat title='Pending Site Visits' value={pendingSiteVisits.length} Icon={MapPin}/>
        <Stat title='Leads Won / Lost' value={`${won} / ${lost}`} Icon={CheckCircle2}/>
      </div>
      <div className='card space-y-3'>
        <div className='font-medium'>Quick Actions</div>
        <div className='flex flex-wrap gap-2'>
          <button className='btn' onClick={()=> setView('add')}><Plus size={16}/>Add New Lead</button>
          <button className='btn-outline' onClick={()=> setView('list')}>View All Leads</button>
          <button className='btn-outline' onClick={()=> setView('settings')}>Customize Stages</button>
        </div>
      </div>
      <div className='card space-y-2'>
        <div className='font-medium'>Today's Follow-ups</div>
        {todaysFollowups.length? todaysFollowups.map(({lead,f})=> (
          <div key={f.id} className='p-3 border rounded-xl flex items-center justify-between'>
            <div><div className='font-medium'>{lead.name} • {new Date(f.date).toLocaleString()}</div><div className='text-sm text-gray-500'>{f.note}</div></div>
            <div className='flex gap-2'>
              <button className='btn-outline' onClick={()=>{ setSelected(lead); setView('detail') }}>Open</button>
              <button className='btn' onClick={()=>{ setLeads(ls=> ls.map(l=> l.id===lead.id ? { ...l, followups: l.followups.map(x=> x.id===f.id ? {...x, done:true}: x) } : l)); }}>Mark Done</button>
            </div>
          </div>
        )): <div className='text-gray-500'>No follow-ups due today.</div>}
      </div>
    </div>
  )

  const ListView = () => {
    const [q,setQ]=useState(filters.q)
    const [stage,setStage]=useState(filters.stage)
    const [exec,setExec]=useState(filters.exec)
    const filtered = useMemo(()=>{
      let arr = leads
      if(q){ const t=q.toLowerCase(); arr = arr.filter(l => [l.name,l.contact,l.location,l.source,l.executive].some(v=>String(v||'').toLowerCase().includes(t))) }
      if(stage!=='All') arr = arr.filter(l=>l.stage===stage)
      if(exec!=='All') arr = arr.filter(l=>l.executive===exec)
      return arr
    },[leads,q,stage,exec])
    return (<div className='container py-6 space-y-4'>
      <div className='flex flex-col md:flex-row items-start md:items-center justify-between gap-3'>
        <div className='flex items-center gap-2 w-full md:w-auto'><Search size={16}/><input className='input w-full md:w-[380px]' placeholder='Search leads...' value={q} onChange={e=>setQ(e.target.value)} /></div>
        <div className='flex gap-2'>
          <select className='input' value={stage} onChange={e=>setStage(e.target.value)}><option>All</option>{settings.stages.map(s=><option key={s}>{s}</option>)}</select>
          <select className='input' value={exec} onChange={e=>setExec(e.target.value)}><option>All</option>{settings.executives.map(s=><option key={s}>{s}</option>)}</select>
          <button className='btn' onClick={()=> setView('add')}><Plus size={16}/>Add Lead</button>
        </div>
      </div>
      <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-3'>
        {filtered.map(l=> (
          <div key={l.id} className='card cursor-pointer hover:shadow-md' onClick={()=>{ setSelected(l); setView('detail') }}>
            <div className='flex items-center justify-between mb-2'><div className='font-medium'>{l.name}</div><span className={'badge '+(l.stage==='Won'?'border-green-600 text-green-700': l.stage==='Lost'?'border-red-600 text-red-700':'')}>{l.stage}</span></div>
            <div className='text-sm space-y-1'>
              <div className='flex items-center gap-2'><Phone size={14}/>{l.contact}</div>
              <div className='flex items-center gap-2'><Mail size={14}/>{l.email||'—'}</div>
              <div className='flex items-center gap-2'><MapPin size={14}/>{l.location||'—'}</div>
              <div className='flex items-center gap-2'><NotebookPen size={14}/>Notes: {l.notes?.length||0}</div>
              <div className='text-xs text-gray-500'>Exec: {l.executive||'—'} • Source: {l.source||'—'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>)
  }

  const LeadForm = ({initial, onSave}) => {
    const [f,setF]=useState(initial || { name:'', contact:'', email:'', budget:'', location:'', source: settings.sources[0], executive: settings.executives[0], stage: settings.stages[0], notes:[], followups:[] })
    const set=(k,v)=> setF(prev=>({...prev,[k]:v}))
    return (<div className='grid md:grid-cols-2 gap-4'>
      <div><div className='text-sm mb-1'>Name</div><input className='input' value={f.name} onChange={e=>set('name',e.target.value)} /></div>
      <div><div className='text-sm mb-1'>Contact</div><input className='input' value={f.contact} onChange={e=>set('contact',e.target.value)} /></div>
      <div><div className='text-sm mb-1'>Email</div><input className='input' value={f.email} onChange={e=>set('email',e.target.value)} /></div>
      <div><div className='text-sm mb-1'>Budget</div><input className='input' value={f.budget} onChange={e=>set('budget',e.target.value)} /></div>
      <div><div className='text-sm mb-1'>Location</div><input className='input' value={f.location} onChange={e=>set('location',e.target.value)} /></div>
      <div><div className='text-sm mb-1'>Source</div><select className='input' value={f.source} onChange={e=>set('source',e.target.value)}>{settings.sources.map(s=><option key={s}>{s}</option>)}</select></div>
      <div><div className='text-sm mb-1'>Executive</div><select className='input' value={f.executive} onChange={e=>set('executive',e.target.value)}>{settings.executives.map(s=><option key={s}>{s}</option>)}</select></div>
      <div><div className='text-sm mb-1'>Stage</div><select className='input' value={f.stage} onChange={e=>set('stage',e.target.value)}>{settings.stages.map(s=><option key={s}>{s}</option>)}</select></div>
      <div className='md:col-span-2'><div className='text-sm mb-1'>Initial Note</div><textarea className='input' rows='3' value={f.__note||''} onChange={e=>set('__note',e.target.value)} /></div>
      <div className='md:col-span-2 flex justify-end gap-2'>
        <button className='btn-outline' onClick={()=>onSave(null)}>Cancel</button>
        <button className='btn' onClick={()=>{ const now=new Date().toISOString(); const p={ id: initial?.id||uid(), ...f, notes: f.__note? [...(initial?.notes||[]), f.__note] : (initial?.notes||[]), createdAt: initial?.createdAt||now, updatedAt: now }; delete p.__note; onSave(p); }}>{initial?'Update Lead':'Create Lead'}</button>
      </div>
    </div>)
  }

  const DetailView = () => {
    const lead = leads.find(l=> l.id===selected?.id); if(!lead) return null
    const [stage,setStage] = useState(lead.stage)
    const [editing,setEditing]=useState(false)
    return (<div className='container py-6 space-y-4'>
      <button className='btn-outline' onClick={()=> setView('list')}><ChevronLeft size={16}/>Back</button>
      {!editing ? (<div className='card space-y-3'>
        <div className='flex items-center justify-between'>
          <div className='text-xl font-semibold'>{lead.name}</div>
          <span className='badge'>{lead.stage}</span>
        </div>
        <div className='grid md:grid-cols-2 gap-3 text-sm'>
          <div><b>Contact:</b> {lead.contact}</div><div><b>Email:</b> {lead.email||'—'}</div>
          <div><b>Budget:</b> {lead.budget||'—'}</div><div><b>Location:</b> {lead.location||'—'}</div>
          <div><b>Source:</b> {lead.source||'—'}</div><div><b>Executive:</b> {lead.executive||'—'}</div>
        </div>
        <div><div className='font-medium mb-1'>Notes</div><ul className='list-disc pl-5'>{(lead.notes||[]).length? lead.notes.map((n,i)=><li key={i}>{n}</li>): <li className='text-gray-500'>No notes yet.</li>}</ul></div>
        <div className='flex gap-2'>
          <select className='input w-40' value={stage} onChange={e=>setStage(e.target.value)}>{settings.stages.map(s=><option key={s}>{s}</option>)}</select>
          <button className='btn' onClick={()=>{ const updated={...lead, stage}; setLeads(prev=> prev.map(l=> l.id===lead.id? updated: l)); setSelected(updated) }}>Change Stage</button>
          <button className='btn-outline' onClick={()=> setEditing(true)}>Edit</button>
          <button className='btn-outline' onClick={()=> setView('followup')}>Add Follow-up</button>
        </div>
      </div>): (<div className='card'><div className='text-lg font-semibold mb-3'>Edit Lead</div><LeadForm initial={lead} onSave={(p)=>{ if(p){ setLeads(prev=> prev.map(l=> l.id===p.id? p: l)); setSelected(p) } setEditing(false) }} /></div>)}

      <div className='card'>
        <div className='text-lg font-semibold mb-3'>Follow-ups</div>
        {(lead.followups||[]).length? lead.followups.map(f=> (
          <div key={f.id} className='p-3 border rounded-xl mb-2 flex items-center justify-between'>
            <div><div className='font-medium'>{new Date(f.date).toLocaleString()}</div><div className='text-sm text-gray-500'>{f.note}</div></div>
            {f.done ? <span className='badge border-green-600 text-green-700'>Done</span> : <span className='badge'>Pending</span>}
          </div>
        )) : <div className='text-gray-500'>No follow-ups yet.</div>}
      </div>
    </div>)
  }

  const AddView = () => (<div className='container py-6'><div className='card'><div className='text-lg font-semibold mb-3'>Add New Lead</div><LeadForm onSave={(p)=>{ if(p){ setLeads(prev=> [p, ...prev]); setSelected(p); setView('detail') } else setView('list') }} /></div></div>)

  const FollowupView = () => {
    const lead = leads.find(l=> l.id===selected?.id); const [date,setDate]=useState(''); const [note,setNote]=useState('')
    if(!lead) return null
    return (<div className='container py-6'><div className='card space-y-3'>
      <div className='text-lg font-semibold'>Add Follow-up for {lead.name}</div>
      <div><div className='text-sm mb-1'>Date & Time</div><input className='input' type='datetime-local' value={date} onChange={e=>setDate(e.target.value)} /></div>
      <div><div className='text-sm mb-1'>Note</div><textarea className='input' rows='3' value={note} onChange={e=>setNote(e.target.value)} /></div>
      <div className='flex justify-end gap-2'><button className='btn-outline' onClick={()=> setView('detail')}>Cancel</button><button className='btn' onClick={()=>{ const f={id:uid(), date: date? new Date(date).toISOString(): new Date().toISOString(), note}; setLeads(prev=> prev.map(l=> l.id===lead.id? {...l, followups:[f,...(l.followups||[])]}: l)); setView('detail') }}>Save</button></div>
    </div></div>)
  }

  const SettingsView = () => {
    const [exec,setExec]=useState(''); const [src,setSrc]=useState(''); const [stage,setStage]=useState('')
    return (<div className='container py-6 space-y-4'>
      <div className='card space-y-3'>
        <div className='text-lg font-semibold'>Executives</div>
        <div className='flex gap-2'><input className='input' value={exec} onChange={e=>setExec(e.target.value)} placeholder='Add executive'/><button className='btn' onClick={()=>{ if(exec) setSettings(s=>({...s, executives:[...s.executives, exec]})); setExec('') }}>Add</button></div>
        <div className='flex flex-wrap gap-2'>{settings.executives.map(e=> <span key={e} className='badge cursor-pointer' onClick={()=> setSettings(s=>({...s, executives: s.executives.filter(x=>x!==e)}))}>{e} ✕</span>)}</div>
      </div>
      <div className='card space-y-3'>
        <div className='text-lg font-semibold'>Sources</div>
        <div className='flex gap-2'><input className='input' value={src} onChange={e=>setSrc(e.target.value)} placeholder='Add source'/><button className='btn' onClick={()=>{ if(src) setSettings(s=>({...s, sources:[...s.sources, src]})); setSrc('') }}>Add</button></div>
        <div className='flex flex-wrap gap-2'>{settings.sources.map(e=> <span key={e} className='badge cursor-pointer' onClick={()=> setSettings(s=>({...s, sources: s.sources.filter(x=>x!==e)}))}>{e} ✕</span>)}</div>
      </div>
      <div className='card space-y-3'>
        <div className='text-lg font-semibold'>Stages</div>
        <div className='flex gap-2'><input className='input' value={stage} onChange={e=>setStage(e.target.value)} placeholder='Add stage'/><button className='btn' onClick={()=>{ if(stage) setSettings(s=>({...s, stages:[...s.stages, stage]})); setStage('') }}>Add</button></div>
        <div className='flex flex-wrap gap-2'>{settings.stages.map(e=> <span key={e} className='badge cursor-pointer' onClick={()=> setSettings(s=>({...s, stages: s.stages.filter(x=>x!==e)}))}>{e} ✕</span>)}</div>
      </div>
    </div>)
  }

  const NotificationsView = () => (
    <div className='container py-6'>
      <div className='card space-y-2'>
        <div className='text-lg font-semibold'>Notifications</div>
        {notifications.length? notifications.map(n => (
          <div key={n.id} className='p-3 border rounded-xl flex items-center justify-between'>
            <div><div className='font-medium'>{n.title}</div><div className='text-sm text-gray-500'>{n.body}</div></div>
            {!n.read ? <button className='btn' onClick={()=>{ setNotifications(prev=> prev.map(x=> x.id===n.id? {...x, read:true}: x)) }}>Mark Read</button> : <span className='badge'>Read</span>}
          </div>
        )) : <div className='text-gray-500'>All clear! No notifications.</div>}
      </div>
    </div>
  )

  return (<div className='min-h-screen bg-white text-gray-900'>
    <Header/>
    {view==='dashboard' && <Dashboard/>}
    {view==='list' && <ListView/>}
    {view==='add' && <AddView/>}
    {view==='detail' && <DetailView/>}
    {view==='followup' && <FollowupView/>}
    {view==='settings' && <SettingsView/>}
    {view==='notifications' && <NotificationsView/>}
  </div>)
}
