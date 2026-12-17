import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,projects,views,route,filterTasks,nextId} from './src/model.js'
test('Todas las rutas requieren sesión',()=>{
  for(const key of Object.keys(projects)) for(const view of views){
    const hash='#/'+key+'/'+view
    assert.equal(route(hash,false),'#/login')
    assert.equal(route(hash,true),hash)
  }
  assert.equal(route('#/login',true),'#/PAY/Tablero')
})
test('Los filtros combinan proyecto, responsable, prioridad y texto sin acentos',()=>{
  assert.equal(filterTasks(seed,'PAY','analitica','Sara López','Media').length,1)
  assert.equal(filterTasks(seed,'APP','analitica','','').length,0)
})
test('El tablero inicial excluye el backlog y las claves son únicas',()=>{
  assert.equal(seed.filter(t=>t.project==='PAY'&&!t.backlog).length,11)
  assert.equal(new Set(seed.map(t=>t.id)).size,seed.length)
  assert.equal(nextId(seed,'PAY'),'PAY-114')
})


import {searchShortcut} from './src/shortcut.js'
test('El indicador de búsqueda corresponde al sistema operativo',()=>{
  for(const platform of ['MacIntel','iPad','iPhone','iPod']) assert.equal(searchShortcut({platform}),'⌘ + K')
  assert.equal(searchShortcut({userAgentData:{platform:'macOS'}}),'⌘ + K')
  for(const platform of ['Win32','Linux x86_64','Android','']) assert.equal(searchShortcut({platform}),'Ctrl + K')
})
