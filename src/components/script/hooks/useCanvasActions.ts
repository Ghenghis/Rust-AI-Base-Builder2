import { useSelector } from 'react-redux';
import { RootState } from '../../../Store';

interface CanvasActionsParams {
  models: any[];
  setModels: (models: any[]) => void;
  modelsData: any;
  setModelsData: (data: any) => void;
  generatedId: string;
  setGeneratedId: (id: string) => void;
  playSound: (sound: string) => void;
}

// Helper functions for canvas actions
const createModelHelpers = (params: CanvasActionsParams) => {
  const { setModels, setModelsData, playSound } = params;
  
  return {
    addModel: (modelComponent: React.FC, id: string, rotation: any) => {
      setModels((prevModels: any[]) => [...prevModels, { id, component: modelComponent, rotation }]);
    },
    
    removeModel: (modelId: string) => {
      setModels((prevModels: any[]) => prevModels.filter(model => model.id !== modelId));
      setModelsData((prevData: any) => {
        const newData = { ...prevData };
        delete newData[modelId];
        return newData;
      });
      playSound("delete_sound");
    }
  };
};

const createDataHelpers = (params: CanvasActionsParams) => {
  const { setModelsData } = params;
  
  return {
    updateModelData: (modelId: string, newData: any) => {
      setModelsData((prevData: any) => ({
        ...prevData,
        [modelId]: { ...prevData[modelId], ...newData }
      }));
    },
    
    clearAllModels: () => {
      setModelsData({});
    }
  };
};

export const useCanvasActions = (params: CanvasActionsParams) => {
  const modelHelpers = createModelHelpers(params);
  const dataHelpers = createDataHelpers(params);
  
  return {
    ...modelHelpers,
    ...dataHelpers,
    // Add other action methods as needed
  };
};
