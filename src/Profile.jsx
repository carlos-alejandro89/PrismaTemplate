import {searchShortcut} from './shortcut'
import React,{useRef,useState} from 'react'
import {User, Users, LogOut, FolderOpen, SquareCheck, Palette, Search, Keyboard,
  CircleHelp, Columns3, Plus, ChevronRight, ArrowLeft, BellOff} from 'lucide-react'
import {demo,projects,team} from './model'

const presence = {
  Disponible:'bg-good',
  Ausente:'bg-amber-500',
  'No molestar':'bg-danger'
}

export default function Profile({children,project,view,logout,search,create,mine}){
  const panel=useRef(null)
  const [status,setStatus]=useState(()=>localStorage.getItem('prisma.presence')||'Disponible')
  const [detail,show]=useState('')
  const close=()=>panel.current.hidePopover()

  function row(Icon,label,action){
    return <button className="w-full text-left gap-3 py-2" onClick={()=>{
      if(action){close();action()}
      else show(label)
    }}>
      <Icon className="text-muted"/>{label}
      {!action&&<ChevronRight className="size-4 ml-auto text-muted"/>}
    </button>
  }

  return <>
    <button popoverTarget="account" title="Mi perfil" aria-label="Menú de perfil"
      onClick={()=>show('')} className="relative rounded-full p-0">
      {children}
      <span title={status} className={'absolute bottom-0 right-0 size-2.5 rounded-full ring-2 ring-paper '+presence[status]}/>
    </button>
    <section ref={panel} popover="auto" id="account" aria-label="Menú de perfil"
      className="panel fixed inset-auto top-14 right-2 sm:right-4 w-[min(510px,calc(100vw-16px))] max-h-[calc(100dvh-68px)] overflow-y-auto">
      <div className="flex items-center gap-3 px-5 py-4 border-b">
        {children}
        <div><strong>{team[0]}</strong><p className="text-xs text-muted">{demo.email}</p></div>
        <span className="ml-auto badge state1">Demo</span>
      </div>
      {detail?<div className="p-4">
        <button className="mb-3" onClick={()=>show('')}><ArrowLeft/>{detail}</button>
        {detail==='Mi perfil'&&<div className="px-2 space-y-2">
          <p>{team[0]} · {status}</p><p>{demo.email}</p><p>Proyecto actual · {projects[project]}</p>
        </div>}
        {detail==='Mis proyectos'&&Object.entries(projects).map(([id,name])=>
          <a key={id} onClick={close} className={'project '+(project===id?'chosen':'')} href={'#/'+id+'/'+view}><FolderOpen/>{name}</a>)}
        {detail==='Equipo'&&team.map((name,i)=><div key={name} className="flex gap-3 items-center p-2">
          <span className={'avatar person'+i}>{name.split(' ').map(n=>n[0]).join('')}</span>{name}
        </div>)}
        {detail==='Atajos'&&<div className="px-2 space-y-3"><p>{searchShortcut()} · Buscar proyectos y tareas</p><p>Esc · Cerrar menú o ventana</p></div>}
        {detail==='Ayuda'&&<p className="px-2 leading-relaxed">Arrastra una tarjeta para cambiar su estado o ábrela para editarla. En Backlog puedes mover tareas al sprint activo. Los cambios se guardan en este navegador.</p>}
      </div>:<div className="grid min-[450px]:grid-cols-2 gap-4 sm:gap-6 px-3 sm:px-4 py-3">
        <div>
          <p className="text-muted m-2">Cuenta</p>
          {row(User,'Mi perfil')}
          {row(SquareCheck,'Mis tareas',mine)}
          {row(FolderOpen,'Mis proyectos')}
          {row(Users,'Equipo')}
          <button className="destructive w-full gap-3 py-2" onClick={()=>{close();logout()}}><LogOut/>Cerrar sesión</button>
        </div>
        <div>
          <p className="text-muted m-2">Explorar</p>
          {row(Columns3,'Tablero',()=>{location.hash='/'+project+'/Tablero'})}
          {row(Search,'Buscar',search)}
          {row(Keyboard,'Atajos')}
          <hr className="my-2"/>
          {row(CircleHelp,'Ayuda')}
          {row(Palette,'Cambiar tema',()=>document.getElementById('colors').showPopover())}
          <button className="primary w-full justify-center mt-2" onClick={()=>{close();create()}}><Plus/>Crear tarea</button>
        </div>
      </div>}
      <fieldset className="border-t p-5">
        <legend className="sr-only">Disponibilidad</legend>
        <p className="text-muted mb-3">Cambiar estado</p>
        <div className="flex gap-3 flex-wrap justify-between">
          {Object.keys(presence).map(name=><label key={name} className="flex gap-2 items-center cursor-pointer">
            <input type="radio" name="presence" className="accent-accent" checked={name===status}
              onChange={()=>{setStatus(name);localStorage.setItem('prisma.presence',name)}}/>
            {name==='No molestar'&&<BellOff className="size-4 text-muted"/>}{name}
          </label>)}
        </div>
      </fieldset>
    </section>
  </>
}

