import React from 'react'

export default function Waves(){
  return (
      <svg aria-hidden="true" viewBox="0 0 600 800" preserveAspectRatio="none"
        className="absolute inset-0 -z-10 w-full h-full pointer-events-none"
        fill="none" stroke="currentColor" strokeWidth="1.5">
        {Array.from({length:18},(_,i)=>(
          <path key={i} d={`M ${i*16-60} -10 C 270 180 220 ${740-i*26} 620 ${850-i*28}`}/>
        ))}
      </svg>
  )
}
