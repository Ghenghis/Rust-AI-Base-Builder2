import { useState } from 'react';
import * as THREE from 'three';

export interface ModelsDataType {
  id: string;
  component: React.FC;
  rotation: THREE.Euler;
}

export interface ModelTransform {
  model: string;
  position: { x: number; z: number; y: number };
  rotation: THREE.Euler;
}

export const useCanvasState = () => {
  const [models, setModels] = useState<ModelsDataType[]>([]);
  const [modelsData, setModelsData] = useState<{[id: string]: ModelTransform}>({});
  const [generatedId, setGeneratedId] = useState<string>(() => {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let randomId = "";
    for (let i = 0; i < 10; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      randomId += characters[randomIndex];
    }
    return randomId;
  });

  const [mouseCanvasXCoordinate, setMouseCanvasXCoordinate] = useState<number>(0);
  const [mouseCanvasZCoordinate, setMouseCanvasZCoordinate] = useState<number>(0);
  const [modelYPosition, setModelYPosition] = useState<number>(0);

  const [modelFoundationElevation, setModelFoundationElevation] = useState<number>(0);
  const [modifiedModelRotation, setModifiedModelRotation] = useState<number>(0);
  const [modelXPositionOffset, setModelXPositionOffset] = useState<number>(0);
  const [modelZPositionOffset, setModelZPositionOffset] = useState<number>(0);

  return {
    models,
    setModels,
    modelsData,
    setModelsData,
    generatedId,
    setGeneratedId,
    mouseCanvasXCoordinate,
    setMouseCanvasXCoordinate,
    mouseCanvasZCoordinate,
    setMouseCanvasZCoordinate,
    modelYPosition,
    setModelYPosition,
    modelFoundationElevation,
    setModelFoundationElevation,
    modifiedModelRotation,
    setModifiedModelRotation,
    modelXPositionOffset,
    setModelXPositionOffset,
    modelZPositionOffset,
    setModelZPositionOffset,
  };
};
