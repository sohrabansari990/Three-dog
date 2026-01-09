import React from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import Hero from './components/Hero'




const App = () => {
  return (
    <>
      <Canvas>
        <Hero />
      </Canvas>
    </>
  )
}

export default App
