import React,{useRef,useEffect,useState} from 'react'
import {Search,FolderOpen,SquareCheck,X,CornerDownLeft} from 'lucide-react'
import {projects,filterTasks} from './model'

export default function SearchDialog({tasks,project,onPick,onFilter,close}){
  const dialog=useRef()
  const input=useRef()
  const [query,setQuery]=useState('')
  const [index,setIndex]=useState(0)
  const results=Object.entries(projects)
    .sort(([a],[b])=>Number(b===project)-Number(a===project))
    .flatMap(([key,title])=>{
      const group=[]
      const normalize=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
      if(normalize(key+' '+title).includes(normalize(query.trim()))){
        group.push({key,title,project:key,subtitle:'Proyecto · '+key})
      }
      for(const task of filterTasks(tasks,key,query,'','')){
        group.push({key:task.id,title:task.title,project:key,task,
          subtitle:task.id+' · '+title+' · '+task.owner})
      }
      return group
    })
  useEffect(()=>{
    const node=dialog.current
    node.showModal()
    input.current.focus()
    return ()=>node.close()
  },[])
  useEffect(()=>{
    dialog.current.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'})
  },[index,query])

  function navigate(e){
    if(!results.length || e.nativeEvent.isComposing)return
    if(e.key==='Enter'){
      e.preventDefault()
      onPick(results[index])
    }else if(['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault()
      setIndex((index+(e.key==='ArrowDown'?1:-1)+results.length)%results.length)
    }
  }

  return <dialog ref={dialog} aria-label="Buscar en Prisma" onCancel={close}
    onClick={e=>{
      if(e.target!==dialog.current)return
      const r=e.target.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close()
    }}
    className="panel m-auto w-[660px] max-w-[94vw] max-h-[85dvh]">
    <div className="flex items-center gap-3 border-b px-4 py-3">
      <Search className="text-muted size-5"/>
      <input ref={input} role="combobox" aria-label="Buscar proyectos y tareas" aria-controls="matches"
        aria-expanded="true" aria-autocomplete="list" autoComplete="off"
        aria-activedescendant={results.length?'match-'+index:undefined}
        className="min-w-0 flex-1 text-base outline-none"
        placeholder="Buscar proyectos y tareas" value={query}
        onChange={e=>{setQuery(e.target.value);setIndex(0)}} onKeyDown={navigate}/>
      <button title="Cerrar búsqueda" onClick={close}><X/></button>
    </div>
    <div id="matches" role="listbox" aria-label="Resultados" className="p-2 max-h-[48dvh] overflow-auto">
      {results.map((item,i)=>{
        const Icon=item.task?SquareCheck:FolderOpen
        return <div key={item.key} id={'match-'+i} role="option" aria-selected={index===i}
          className={'flex items-center gap-3 cursor-pointer px-3 py-2.5 rounded-md '+(index===i?'chosen':'hover:bg-soft')}
          onClick={()=>onPick(item)}>
          <Icon/><div className="flex-1 min-w-0">
            <p className="truncate">{item.title}</p>
            <p className="truncate text-xs text-muted mt-1">{item.subtitle}</p>
          </div>
          {index===i&&<CornerDownLeft className="size-4"/>}
        </div>
      })}
    </div>
    {!results.length&&<p role="status" className="text-center text-muted pb-6">Sin resultados</p>}
    <div className="flex items-center justify-between flex-wrap gap-2 border-t py-3 px-4 text-xs text-muted">
      <span>↑ ↓ Navegar · Enter Abrir · Esc Cerrar</span>
      {query.trim()&&<button className="text-accent" onClick={()=>onFilter(query.trim())}>Filtrar en {project}</button>}
    </div>
  </dialog>
}
