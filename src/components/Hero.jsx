import React from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";


// https://dogstudio.co/

const Hero = () => {
    useThree(({ camera, scene, gl }) => {
      console.log(camera.position);
    });
  return (
    <>
      <mesh>
        <meshBasicMaterial color={0x00ff00} />
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
        <OrbitControls />
    </>
  );
};

export default Hero;
