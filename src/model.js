export const demo = {email:'demo@prisma.test', password:'prisma123'}
export const views = ['Resumen','Tablero','Lista','Backlog']
export const states = ['Por hacer','En curso','En revisión','Hecho']
export const priorities = ['Alta','Media','Baja']
export const team = ['Carlos Ruiz','Ana Mora','Luis Vega','Sara López','Diego Gil']
export const projects = {PAY:'Experiencia de pago', WEB:'Portal de clientes', APP:'Aplicación móvil'}

export function route(hash, signed) {
  if (!signed) return '#/login'
  const [,project,view] = hash.split('/')
  return Object.hasOwn(projects,project) && views.includes(view) && hash==='#/'+project+'/'+view
    ? hash : '#/PAY/Tablero'
}

export function filterTasks(tasks,project,query,owner,priority){
  const normalize = value => value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  return tasks.filter(t=>t.project===project && (!owner||owner===t.owner) &&
    (!priority||priority===t.priority) &&
    normalize([t.title,t.id,t.tag,t.owner].join(' ')).includes(normalize(query.trim())))
}

export function nextId(tasks,project){
  return project+'-'+(1+Math.max(100,...tasks.filter(t=>t.project===project).map(t=>Number(t.id.split('-')[1]))))
}

export const seed = [
 ['PAY','Integrar Google Pay en el checkout móvil','Android',0,1,0],
 ['PAY','Reintentar automáticamente los pagos fallidos','Pagos',0,3,1],
 ['PAY','Diseñar el correo de confirmación de compra','Diseño',0,2,2],
 ['PAY','Validar tarjetas con 3D Secure','Seguridad',1,0,0],
 ['PAY','Crear el servicio de reembolsos','API',1,4,1],
 ['PAY','Guardar tarjetas para futuras compras','Web',1,1,1],
 ['PAY','Auditar los registros de transacciones','Seguridad',2,2,0],
 ['PAY','Medir la tasa de pagos rechazados','Analítica',2,3,1],
 ['PAY','Optimizar la consulta del historial de pagos','Datos',2,4,2],
 ['PAY','Añadir Apple Pay a la pantalla de pago','iOS',3,1,0],
 ['PAY','Validar el vencimiento de la tarjeta','Web',3,0,1],
 ['PAY','Permitir pagos en distintas monedas','Pagos',0,2,1,true],
 ['PAY','Exportar comprobantes en PDF','Web',0,3,2,true],
 ['WEB','Rediseñar la página de inicio','Diseño',1,0,1],
 ['WEB','Añadir historial de compras','Web',0,3,0],
 ['APP','Configurar alertas de entrega','Android',0,4,0],
 ['APP','Probar el acceso biométrico','iOS',2,1,1]
].map(([project,title,tag,s,o,p,backlog=false],i)=>({
  project,title,tag,backlog,id:project+'-'+(101+i),state:states[s],owner:team[o],priority:priorities[p]
}))

