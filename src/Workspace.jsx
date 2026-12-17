import Waves from './Waves'
import {searchShortcut} from './shortcut'
import SearchDialog from './SearchDialog'
import Profile from './Profile'
import React,{useState,useRef,useEffect} from 'react'
import {PanelLeft,Search,Plus,Columns3,List,ChartPie,Layers,SquareCheck,ChevronDown,ChevronsUp,Equal,Trash2,X,ShoppingBag,Globe,Smartphone,Filter,CheckCircle2} from 'lucide-react'
import {views,states,projects,priorities,team,seed,filterTasks,nextId} from './model'

const tabs=[ChartPie,Columns3,List,Layers]
const symbols={PAY:ShoppingBag,WEB:Globe,APP:Smartphone}

function Avatar({name}){
  return <span title={name} className={'avatar person'+team.indexOf(name)}>{name.split(' ').map(n=>n[0]).join('')}</span>
}
function Priority({value}){
  const Icon=[ChevronsUp,Equal,ChevronDown][priorities.indexOf(value)]
  return <span title={'Prioridad '+value} className={'priority'+priorities.indexOf(value)}><Icon/></span>
}
function Options({items}){
  return items.map(x=><option key={x}>{x}</option>)
}
function Editor({task,close,save,remove}){
  const ref=useRef(null)
  useEffect(()=>{ref.current.showModal()},[])
  function submit(e){
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.currentTarget))
    save({...task,...data,title:data.title.trim(),backlog:data.backlog==='on'})
  }
  return <dialog ref={ref} onCancel={close} className="panel m-auto p-6 w-[490px] max-w-[94vw]">
    <form onSubmit={submit}>
      <div className="flex justify-between mb-5 items-center"><h2>{task.id||'Crear tarea'}</h2><button type="button" title="Cerrar" onClick={close}><X/></button></div>
      <label>Resumen<input autoFocus required pattern=".*\S.*" name="title" defaultValue={task.title}/></label>
      <label>Etiqueta<input name="tag" maxLength={32} defaultValue={task.tag}/></label>
      <div className="grid sm:grid-cols-2 gap-x-4">
        <label>Responsable<select name="owner" defaultValue={task.owner}><Options items={team}/></select></label>
        <label>Prioridad<select name="priority" defaultValue={task.priority}><Options items={priorities}/></select></label>
        <label>Estado<select name="state" defaultValue={task.state}><Options items={states}/></select></label>
        <label>Vencimiento<input type="date" name="due" defaultValue={task.due}/></label>
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" name="backlog" defaultChecked={task.backlog}/>Mantener en backlog</label>
      <div className="flex gap-2 mt-6">
        {task.id&&<button type="button" title="Eliminar" className="destructive" onClick={()=>confirm('¿Eliminar '+task.id+'?')&&remove(task.id)}><Trash2/></button>}
        <button type="button" className="ml-auto" onClick={close}>Cancelar</button><button className="primary">Guardar</button>
      </div>
    </form>
  </dialog>
}

function Board({tasks,edit,move,create}){
  return <div className="grid grid-cols-4 gap-3 min-w-[860px]">
    {states.map((state,index)=>{
      const group=tasks.filter(t=>t.state===state)
      return <section key={state} className="bg-soft rounded-lg p-1.5 min-h-[420px]"
        onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();move(e.dataTransfer.getData('text/plain'),state)}}>
        <div className="flex items-center px-2 py-3 gap-2 text-muted text-[13px] font-medium">
          {index===3&&<CheckCircle2 className="text-good"/>}{state}<span>{group.length}</span>
        </div>
        {group.map(t=><button key={t.id} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',t.id)}
          className="issue" onClick={()=>edit(t)}>
          <span className="block break-words">{t.title}</span>
          {t.tag&&<span className="inline-block max-w-full truncate border rounded px-1.5 mt-3 text-xs text-muted">{t.tag}</span>}
          <span className="flex gap-2 items-center mt-3 text-xs text-muted">
            <SquareCheck className="text-accent"/>{t.id}<span className="ml-auto"><Priority value={t.priority}/></span><Avatar name={t.owner}/>
          </span>
        </button>)}
        <button onClick={()=>create(state)} className="w-full justify-center text-muted" title={'Crear en '+state}><Plus/></button>
      </section>
    })}
  </div>
}

function TaskList({tasks,edit,save,sprint=false}){
  return <table className="w-full min-w-[900px] text-left">
    <thead><tr>{['Clave','Resumen','Estado','Responsable','Vencimiento','Prioridad',...(sprint?['Acción']:[])].map(h=><th key={h}>{h}</th>)}</tr></thead>
    <tbody>{tasks.map(t=><tr key={t.id}>
      <td className="text-accent whitespace-nowrap">{t.id}</td>
      <td><button className="text-left px-0 break-words max-w-96 hover:underline" onClick={()=>edit(t)}>{t.title}</button></td>
      <td><select aria-label={'Estado '+t.id} value={t.state} className={'badge state'+states.indexOf(t.state)} onChange={e=>save({...t,state:e.target.value})}><Options items={states}/></select></td>
      <td><span className="flex items-center gap-2 whitespace-nowrap"><Avatar name={t.owner}/>{t.owner}</span></td>
      <td>{t.due||'—'}</td><td><span className="flex gap-2"><Priority value={t.priority}/>{t.priority}</span></td>
      {sprint&&<td><button className="text-accent whitespace-nowrap" onClick={()=>save({...t,backlog:!t.backlog})}>{t.backlog?'Al sprint':'Al backlog'}</button></td>}
    </tr>)}</tbody>
  </table>
}

function ViewNav({project,view,rail=false}){
  return <nav aria-label="Vistas" className={rail
    ? 'hidden sm:flex flex-col w-17 shrink-0 gap-4 pt-4 items-center overflow-y-auto'
    : 'flex border-b mt-2 gap-4 overflow-x-auto'}>
    {views.map((name,i)=>{
      const Tab=tabs[i]
      return <a key={name} href={'#/'+project+'/'+name}
        className={rail?'rail-link':'tab'} aria-current={name===view?'page':undefined}>
        <span><Tab/></span>{name}
      </a>
    })}
  </nav>
}
export default function Workspace({project,view,brand,appearance,logout}){
  const [tasks,setTasks]=useState(()=>JSON.parse(localStorage.getItem('prisma.projectTasks')||'null')??seed)
  const [sidebar,toggle]=useState(innerWidth>=1024)
  const [draft,edit]=useState(null)
  const [query,search]=useState('')
  const [owner,assign]=useState('')
  const [priority,filter]=useState('')
  const [searchOpen,setSearchOpen]=useState(false)
  const pending=useRef(null)
  function pick(result){
    setSearchOpen(false)
    clear()
    if(innerWidth<1024)toggle(false)
    if(result.project!==project)pending.current=result.task
    else edit(result.task||null)
    location.hash='/'+result.project+'/'+(result.task?.backlog?'Backlog':'Tablero')
  }
  const Icon=symbols[project]
  const visible=filterTasks(tasks,project,query,owner,priority)
  const active=visible.filter(t=>!t.backlog)
  const clear=()=>{search('');assign('');filter('')}
  useEffect(()=>{clear();edit(pending.current||null);pending.current=null},[project])
  useEffect(()=>{
    function shortcut(e){
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault()
        if(!document.querySelector('dialog[open]'))setSearchOpen(true)
      }
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[])
  function persist(next){
    localStorage.setItem('prisma.projectTasks',JSON.stringify(next))
    setTasks(next);edit(null)
  }
  function save(task){
    if(task.id)persist(tasks.map(t=>t.id===task.id?task:t))
    else {
      persist([...tasks,{...task,id:nextId(tasks,project)}])
      clear()
    }
    if(task.backlog && view==='Tablero')location.hash='/'+project+'/Backlog'
  }
  function create(state=states[0]){
    edit({project,state,owner:owner||team[0],priority:priority||'Media',backlog:view==='Backlog'})
  }
  function move(id,state){
    const task=active.find(t=>t.id===id)
    if(task)save({...task,state})
  }
  return <div className="workspace flex flex-col h-dvh">
    <header className="flex items-center gap-2 px-3 py-2 flex-wrap min-h-15 shrink-0">
      <button title="Proyectos" onClick={()=>toggle(!sidebar)}><PanelLeft/></button>{brand}
      <div className="flex gap-2 max-md:order-last max-md:w-full md:flex-1 md:max-w-[700px] mx-auto">
        <button className="control flex-1 min-w-0 text-muted" aria-haspopup="dialog" onClick={()=>setSearchOpen(true)}>
          <Search/><span className="truncate">Buscar proyectos y tareas</span>
          <kbd className="badge ml-auto shrink-0 whitespace-nowrap border border-accent/25 bg-accent/10 text-ink font-sans leading-none">{searchShortcut()}</kbd>
        </button>
        <button className="primary" onClick={()=>create()}><Plus/>Crear</button>
      </div>
      <div className="flex items-center gap-3 max-md:ml-auto">{appearance}
        <Profile logout={logout} project={project} view={view}
          search={()=>setSearchOpen(true)} create={()=>create()}
          mine={()=>{clear();assign(team[0]);location.hash='/'+project+'/Lista'}}>
          <Avatar name={team[0]}/>
        </Profile>
      </div>
    </header>
    {searchOpen&&<SearchDialog tasks={tasks} project={project} close={()=>setSearchOpen(false)}
      onPick={pick} onFilter={value=>{search(value);setSearchOpen(false)}}/>}
    <div className="flex flex-1 min-h-0 relative">
      <ViewNav project={project} view={view} rail/>
      {sidebar&&<>
        <button className="lg:hidden fixed inset-0 bg-black/30 hover:bg-black/30 z-10" aria-label="Cerrar menú" onClick={()=>toggle(false)}/>
        <aside className="project-menu isolate lg:relative w-64 xl:w-70 shrink-0 p-4 overflow-auto border rounded-tl-2xl bg-paper max-lg:fixed inset-y-0 left-0 z-20">
          <Waves/>
          <div className="flex justify-between items-center mb-2 pl-2 font-semibold">Proyectos<button title="Contraer menú" onClick={()=>toggle(false)}><PanelLeft/></button></div>
          {Object.entries(projects).map(([key,name])=>{
            const Mark=symbols[key]
            return <a key={key} className={'project '+(project===key?'chosen':'')} href={'#/'+key+'/'+view} onClick={()=>{if(innerWidth<1024)toggle(false)}}><Mark/>{name}</a>
          })}
          <hr className="my-4"/>
          <button className={'w-full '+(owner===team[0]?'chosen':'')} onClick={()=>{assign(owner===team[0]?'':team[0]);if(innerWidth<1024)toggle(false)}}><SquareCheck/>Mis tareas</button>
        </aside>
      </>}
      <main className={'workspace-content min-w-0 flex-1 overflow-auto border-t p-4 sm:px-7 xl:px-10 pt-6 '+(!sidebar?'border-l rounded-tl-2xl':'')}>
        <p className="text-muted text-xs mb-2">Proyectos / {project}</p>
        <h1 className="flex items-center gap-2 text-[22px] font-bold"><span className="p-1.5 bg-accent text-on rounded-md"><Icon/></span>{projects[project]}</h1>
        <div className="sm:hidden"><ViewNav project={project} view={view}/></div>
        <div className="flex gap-3 items-center flex-wrap my-5">
          <div className="flex -space-x-1">{team.map(name=><button key={name} title={name} aria-pressed={owner===name} className="p-0 rounded-full ring-2 ring-paper aria-pressed:ring-accent aria-pressed:z-10" onClick={()=>assign(owner===name?'':name)}><Avatar name={name}/></button>)}</div>
          <label className="control"><Filter/><select aria-label="Prioridad" value={priority} onChange={e=>filter(e.target.value)}><option value="">Prioridad</option><Options items={priorities}/></select></label>
          {query&&<button className="chosen" onClick={()=>search('')}>{query}<X/></button>}
          {(owner||query||priority)&&<button onClick={clear}>Limpiar filtros</button>}
          <span className="ml-auto text-muted text-xs">{view==='Tablero'?active.length:visible.length} tareas</span>
        </div>
        <div className="overflow-x-auto pb-4">
          {view==='Tablero'&&<Board {...{tasks:active,edit,move,create}}/>}
          {view==='Lista'&&<TaskList {...{tasks:visible,edit,save}}/>}
          {view==='Backlog'&&[false,true].map(backlog=>{
            const group=visible.filter(t=>t.backlog===backlog)
            return <section key={String(backlog)} className="mb-6 min-w-[960px]"><h2 className="bg-soft p-3">{backlog?'Backlog':'Sprint activo'} · {group.length}</h2><TaskList tasks={group} edit={edit} save={save} sprint/></section>
          })}
          {view==='Resumen'&&<div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{states.map((state,i)=>{
            const count=visible.filter(t=>t.state===state).length
            return <article key={state} className="border rounded-xl p-5"><span className={'badge state'+i}>{state}</span><h2 className="my-4 text-3xl">{count}</h2><progress className="w-full accent-accent" max={visible.length||1} value={count}/></article>
          })}</div>}
          {!visible.length&&<p className="text-muted text-center my-6">No hay tareas que coincidan.</p>}
        </div>
      </main>
    </div>
    {draft&&<Editor task={draft} close={()=>edit(null)} save={save} remove={id=>persist(tasks.filter(t=>t.id!==id))}/>}
  </div>
}

