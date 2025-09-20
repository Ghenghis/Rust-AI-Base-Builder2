import { useSelector } from 'react-redux';
import { RootState } from '../../../Store';

export const useCanvasSelectors = () => {
  const pageMode = useSelector((state: RootState) => state.pageMode.page_mode);
  const cameraType = useSelector((state: RootState) => state.camerasSettings.camera_type);
  const camera3dDirection = useSelector((state: RootState) => state.camerasSettings.camera_3d_direction);
  const camera3dReset = useSelector((state: RootState) => state.camerasSettings.camera_3d_reset);
  const camera2dPosition = useSelector((state: RootState) => state.camerasSettings.camera_2d_position);
  const camera2dDirection = useSelector((state: RootState) => state.camerasSettings.camera_2d_direction);
  const cursorType = useSelector((state: RootState) => state.cursorType.cursor_type);
  
  const modelTypeToCreate = useSelector((state: RootState) => state.modelsData.model_type_to_create);
  const modelCreationState = useSelector((state: RootState) => state.modelsData.model_creation_state);
  const createPrebuiltBaseState = useSelector((state: RootState) => state.modelsData.create_prebuilt_base_state);
  const selectedModelId = useSelector((state: RootState) => state.modelsData.selected_model_id);
  const selectedObjectList = useSelector((state: RootState) => state.modelsData.selected_object_list);
  const prebuiltBaseObjectsSet = useSelector((state: RootState) => state.modelsData.prebuilt_base_objects_set);
  const modelUpgradeTrigger = useSelector((state: RootState) => state.modelsData.model_upgrade_trigger);
  const modelDowngradeTrigger = useSelector((state: RootState) => state.modelsData.model_downgrade_trigger);
  const modelTierChange = useSelector((state: RootState) => state.modelsData.model_tier_change);
  
  const buttonInput = useSelector((state: RootState) => state.controlsInput.button_input);
  const buttonTrigger = useSelector((state: RootState) => state.controlsInput.button_trigger);
  const objectRotationDegree = useSelector((state: RootState) => state.controlsInput.object_rotation_degree);
  const deleteObjectMode = useSelector((state: RootState) => state.controlsInput.delete_object_mode);
  const deleteObjectMouseTrigger = useSelector((state: RootState) => state.controlsInput.delete_object_mouse_trigger);
  const canvasModelEraser = useSelector((state: RootState) => state.controlsInput.delete_object_mode);
  
  const performanceMode = useSelector((state: RootState) => state.pageSettings.performance_mode);
  const performanceMonitorState = useSelector((state: RootState) => state.pageSettings.performance_monitor_state);
  const cameraFov = useSelector((state: RootState) => state.pageSettings.camera_fov);
  
  const symmetryXEnabled = useSelector((state: RootState) => state.modelsPlacementSettings.symmetry_x_enabled);
  const symmetryZEnabled = useSelector((state: RootState) => state.modelsPlacementSettings.symmetry_z_enabled);
  const unitDistanceNumber = useSelector((state: RootState) => state.modelsPlacementSettings.unit_distance_number);
  const modelBuildHeightLevel = useSelector((state: RootState) => state.modelsPlacementSettings.model_build_height_level);
  const pivotControlsXEnabled = useSelector((state: RootState) => state.modelsPlacementSettings.pivot_controls_x_enabled);
  const pivotControlsYEnabled = useSelector((state: RootState) => state.modelsPlacementSettings.pivot_controls_y_enabled);
  const pivotControlsZEnabled = useSelector((state: RootState) => state.modelsPlacementSettings.pivot_controls_z_enabled);

  return {
    pageMode,
    cameraType,
    camera3dDirection,
    camera3dReset,
    camera2dPosition,
    camera2dDirection,
    cursorType,
    modelTypeToCreate,
    modelCreationState,
    createPrebuiltBaseState,
    selectedModelId,
    selectedObjectList,
    prebuiltBaseObjectsSet,
    modelUpgradeTrigger,
    modelDowngradeTrigger,
    modelTierChange,
    buttonInput,
    buttonTrigger,
    objectRotationDegree,
    deleteObjectMode,
    deleteObjectMouseTrigger,
    canvasModelEraser,
    performanceMode,
    performanceMonitorState,
    cameraFov,
    symmetryXEnabled,
    symmetryZEnabled,
    unitDistanceNumber,
    modelBuildHeightLevel,
    pivotControlsXEnabled,
    pivotControlsYEnabled,
    pivotControlsZEnabled,
  };
};
