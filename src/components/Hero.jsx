import React, { useEffect } from "react";
import * as THREE from 'three'
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF, useTexture } from "@react-three/drei";
import { normalFlat, normalMap } from "three/tsl";

const Hero = () => {
    const model = useGLTF("/model/dog.drc.glb");
    const { camera, scene, gl } = useThree();
    
    useEffect(() => {
        camera.position.z = 0.5;
        // camera.position.y = 2
        // console.log("Camera position:", camera.position);
    }, [camera]);

    const texture = useTexture({
        normalMap: "/model/dog_normals.jpg",
        sampleMatCap: "/matcap/mat-2.png",
        eyeCat: "/matcap/mat-3.png"
    })

    // console.log("here is the cap",texture.eyeCat)

    texture.normalMap.flipY = false
    // for coloring
    texture.sampleMatCap.colorSpace = THREE.SRGBColorSpace

    // loading texture and color
    model.scene.traverse((child)=>{
        if(child.name.includes("DOG")){
            // console.log(child)
            // console.log(child.name)
            child.material = new THREE.MeshMatcapMaterial({
                normalMap:texture.normalMap,
                matcap:texture.sampleMatCap
            }) 
        } 
        else if(child.name === 'DOGSTUDIO_RIGDOGSTUDIO_Reye' || child.name === 'DOGSTUDIO_RIGDOGSTUDIO_Leye'){
        console.log("Eye found:", child.name)
        child.material = new THREE.MeshMatcapMaterial({
            matcap:texture.eyeCat
        })
    } 
        
            
    })



  return (
    <>
        <primitive object={model.scene} position={[0.18, -0.58, 0]} rotation={[0, Math.PI /5.3, 0]} />
        <directionalLight position={[0, 5, 5]} color={0xFFFFFF} intensity={10} />
        <OrbitControls />
    </>
  );
};

export default Hero;
