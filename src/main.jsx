import Waves from './Waves'
import teamArt from './prisma-equipo.png'
import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {Sparkles,Sun,Moon,Palette,Eye,EyeOff,ArrowRight,Check} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/manrope/index.css'
import './style.css'
import {demo,route} from './model'
import Workspace from './Workspace'

function Brand(){
  return <strong className="flex items-center gap-2 text-xl tracking-tight">
    <svg className="size-7 text-accent" viewBox="0 0 32 32" fill="currentColor">
      <path d="M4 30V2h15a10 10 0 0 1 0 20h-8v8Zm7-15h8a3 3 0 0 0 0-6h-8Z"/>
    </svg>Prisma
  </strong>
}

function Appearance(){
  const root=document.documentElement
  const [dark,setDark]=useState(root.dataset.mode==='dark')
  const [theme,setTheme]=useState(root.dataset.theme)
  function apply(key,value){
    root.dataset[key]=value
    localStorage.setItem('prisma.'+key,value)
  }
  return <div className="flex items-center gap-2">
    <button title="Color del tema" popoverTarget="colors"><Palette/></button>
    <div popover="auto" id="colors" className="panel fixed inset-auto top-14 right-4 w-48 p-2">
      <p className="p-2 text-xs text-muted">Color del tema</p>
      {['azul','violeta','verde','naranja'].map(c=><button key={c} className="w-full capitalize" onClick={()=>{
        setTheme(c);apply('theme',c);document.getElementById('colors').hidePopover()
      }}><span data-theme={c} className="size-4 bg-accent rounded-full"/>{c}{theme===c&&<Check className="ml-auto"/>}</button>)}
    </div>
    <button role="switch" aria-checked={dark} aria-label="Modo oscuro" className="switch" onClick={()=>{
      setDark(!dark);apply('mode',dark?'light':'dark')
    }}><span>{dark?<Moon/>:<Sun/>}</span></button>
  </div>
}

function Login({login}){
  const [visible,setVisible]=useState(false)
  const [error,setError]=useState(false)
  function submit(e){
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    if(data.get('email').trim().toLowerCase()===demo.email && data.get('password')===demo.password) login()
    else setError(true)
  }
  return <main className="min-h-dvh grid lg:grid-cols-2 p-4">
    <section className="hidden lg:flex hero rounded-[20px] flex-col justify-center relative overflow-hidden">
      <div className="relative">
        <p className="flex items-center gap-2 font-medium mb-4">
          <Sparkles className="text-accent"/>Prisma para equipos
        </p>
        <h1 className="text-[clamp(38px,4vw,66px)] leading-[1.08] tracking-[-.045em] font-bold text-balance">De la idea a la última tarea.</h1>
        <p className="mt-4 text-muted text-[clamp(16px,1.2vw,20px)] max-w-md">Organiza el trabajo y sigue los avances de tu equipo en un solo tablero.</p>
      </div>
      <img className="hero-art" src={teamArt} alt="" fetchPriority="high"/>
      <Waves/>
    </section>
    <div className="flex flex-col px-2 sm:px-8">
      <div className="flex justify-end pt-2"><Appearance/></div>
      <form className="m-auto w-full max-w-[420px] py-10" onSubmit={submit} onChange={()=>setError(false)}>
        <Brand/>
        <h1 className="text-4xl font-extrabold tracking-tight mt-10">Inicia sesión</h1>
        <p className="text-muted mt-2 mb-8">Accede a tu espacio de trabajo.</p>
        <label>Correo electrónico<input name="email" type="email" required autoComplete="username" placeholder={demo.email}/></label>
        <label>Contraseña<span className="relative block">
          <input name="password" required autoComplete="current-password" type={visible?'text':'password'} className="pr-12"/>
          <button type="button" className="absolute right-2 top-1.5" title={visible?'Ocultar contraseña':'Mostrar contraseña'} onClick={()=>setVisible(!visible)}>{visible?<EyeOff/>:<Eye/>}</button>
        </span></label>
        {error&&<p role="alert" className="text-danger mb-4">El correo o la contraseña no coinciden.</p>}
        <button className="primary w-full justify-center rounded-full h-12">Iniciar sesión <ArrowRight/></button>
        <div className="mt-6 bg-soft rounded-xl p-4">
          <p className="text-muted text-sm">{demo.email} · {demo.password}</p>
          <button type="button" className="text-accent px-0 mt-1" onClick={login}>Entrar con la cuenta de prueba</button>
        </div>
      </form>
    </div>
  </main>
}

function App(){
  const [signed,sign]=useState(()=>sessionStorage.getItem('prisma.session')==='demo')
  const [hash,setHash]=useState(location.hash)
  const path=route(hash,signed)
  useEffect(()=>{
    const sync=()=>setHash(location.hash)
    window.addEventListener('hashchange',sync)
    return ()=>window.removeEventListener('hashchange',sync)
  },[])
  useEffect(()=>{
    if(path===hash)return
    if(!signed && route(hash,true)===hash)sessionStorage.setItem('prisma.next',hash)
    history.replaceState(null,'',path)
    setHash(path)
  },[path,hash,signed])
  function login(){
    sessionStorage.setItem('prisma.session','demo')
    const target=route(sessionStorage.getItem('prisma.next')||hash,true)
    setHash(target)
    sessionStorage.removeItem('prisma.next')
    sign(true)
    history.replaceState(null,'',target)
  }
  function logout(){
    sessionStorage.removeItem('prisma.session')
    history.replaceState(null,'','#/login')
    setHash('#/login');sign(false)
  }
  const [,project,view]=path.split('/')
  return signed?<Workspace project={project} view={view} logout={logout} brand={<Brand/>} appearance={<Appearance/>}/>:<Login login={login}/>
}
createRoot(document.getElementById('root')).render(<App/>)


