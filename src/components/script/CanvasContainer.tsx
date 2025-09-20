import React, { useRef, useState, useEffect, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import {PerspectiveCamera, OrthographicCamera, CameraControls, PivotControls, Box} from "@react-three/drei"; //prettier-ignore
import * as THREE from "three";

import { RootState, set_delete_object_mouse_trigger } from "../../Store";
import { useSelector, useDispatch } from "react-redux";
import { 
  set_cursor_type, 
  set_canvas_models_array, 
  set_object_selected, 
  set_selected_model_id, 
  set_camera_3d_direction, 
  set_delete_object_mode, 
  set_allow_canvas_interaction_after_first_load, 
  set_camera_3d_reset, 
  set_camera_2d_direction, 
  set_button_input, 
  set_button_trigger, 
  set_model_upgrade_trigger, 
  set_model_downgrade_trigger, 
  set_selected_object_list, 
  set_camera_fov, 
  set_camera_2d_position, 
  set_pivot_controls_x_enabled, 
  set_pivot_controls_y_enabled, 
  set_pivot_controls_z_enabled, 
  set_performance_mode, 
  set_performance_monitor_state 
} from "../../Store.tsx";

import { useAudioPlayer } from "./AudioPlayer.tsx";
import { useCanvasState } from "./hooks/useCanvasState";
import { useCanvasSelectors } from "./hooks/useCanvasSelectors";
import { useCanvasActions } from "./hooks/useCanvasActions";

import { Model as StoneFoundationSquareHigh } from "./../models/stone/StoneFoundationSquareHigh.tsx";
import { Model as StoneFoundationSquareMid } from "./../models/stone/StoneFoundationSquareMid.tsx";
import { Model as StoneFoundationSquareLow } from "./../models/stone/StoneFoundationSquareLow.tsx";
import { Model as StoneFoundationTriangleHigh } from "./../models/stone/StoneFoundationTriangleHigh.tsx";
import { Model as StoneFoundationTriangleMid } from "./../models/stone/StoneFoundationTriangleMid.tsx";
import { Model as StoneFoundationTriangleLow } from "./../models/stone/StoneFoundationTriangleLow.tsx";
import { Model as StoneWallHigh } from "./../models/stone/StoneWallHigh.tsx";
import { Model as StoneWallLow } from "./../models/stone/StoneWallLow.tsx";
import { Model as StoneWallMid } from "./../models/stone/StoneWallMid.tsx";
import { Model as StoneDoorway } from "./../models/stone/StoneDoorway.tsx";
import { Model as StoneWindow } from "./../models/stone/StoneWindow.tsx";
import { Model as StoneWallFrame } from "./../models/stone/StoneWallFrame.tsx";
import { Model as StoneStairsLShape } from "./../models/stone/StoneStairsLShape.tsx";
import { Model as StoneStairsUShape } from "./../models/stone/StoneStairsUShape.tsx";
import { Model as StoneFloorSquare } from "./../models/stone/StoneFloorSquare.tsx";
import { Model as StoneFloorTriangle } from "./../models/stone/StoneFloorTriangle.tsx";
import { Model as StoneFloorFrameSquare } from "./../models/stone/StoneFloorFrameSquare.tsx";
import { Model as StoneFloorFrameTriangle } from "./../models/stone/StoneFloorFrameTriangle.tsx";
import { Model as StoneRoofSquare } from "./../models/stone/StoneRoofSquare.tsx";
import { Model as StoneRoofTriangle } from "./../models/stone/StoneRoofTriangle.tsx";
import { Model as StoneRoofWallRight } from "./../models/stone/StoneRoofWallRight.tsx";
import { Model as StoneRoofWallLeft } from "./../models/stone/StoneRoofWallLeft.tsx";

import { Model as MetalFoundationSquareHigh } from "./../models/metal/MetalFoundationSquareHigh.tsx";
import { Model as MetalFoundationSquareMid } from "./../models/metal/MetalFoundationSquareMid.tsx";
import { Model as MetalFoundationSquareLow } from "./../models/metal/MetalFoundationSquareLow.tsx";
import { Model as MetalFoundationTriangleHigh } from "./../models/metal/MetalFoundationTriangleHigh.tsx";
import { Model as MetalFoundationTriangleMid } from "./../models/metal/MetalFoundationTriangleMid.tsx";
import { Model as MetalFoundationTriangleLow } from "./../models/metal/MetalFoundationTriangleLow.tsx";
import { Model as MetalWallHigh } from "./../models/metal/MetalWallHigh.tsx";
import { Model as MetalWallMid } from "./../models/metal/MetalWallMid.tsx";
import { Model as MetalWallLow } from "./../models/metal/MetalWallLow.tsx";
import { Model as MetalDoorway } from "./../models/metal/MetalDoorway.tsx";
import { Model as MetalWindow } from "./../models/metal/MetalWindow.tsx";
import { Model as MetalWallFrame } from "./../models/metal/MetalWallFrame.tsx";
import { Model as MetalStairsLShape } from "./../models/metal/MetalStairsLShape.tsx";
import { Model as MetalStairsUShape } from "./../models/metal/MetalStairsUShape.tsx";
import { Model as MetalFloorSquare } from "./../models/metal/MetalFloorSquare.tsx";
import { Model as MetalFloorTriangle } from "./../models/metal/MetalFloorTriangle.tsx";
import { Model as MetalFloorFrameSquare } from "./../models/metal/MetalFloorFrameSquare.tsx";
import { Model as MetalFloorFrameTriangle } from "./../models/metal/MetalFloorFrameTriangle.tsx";
import { Model as MetalRoofSquare } from "./../models/metal/MetalRoofSquare.tsx";
import { Model as MetalRoofTriangle } from "./../models/metal/MetalRoofTriangle.tsx";
import { Model as MetalRoofWallRight } from "./../models/metal/MetalRoofWallRight.tsx";
import { Model as MetalRoofWallLeft } from "./../models/metal/MetalRoofWallLeft.tsx";

import { Model as ArmoredFoundationSquareHigh } from "./../models/armored/ArmoredFoundationSquareHigh.tsx";
import { Model as ArmoredFoundationSquareMid } from "./../models/armored/ArmoredFoundationSquareMid.tsx";
import { Model as ArmoredFoundationSquareLow } from "./../models/armored/ArmoredFoundationSquareLow.tsx";
import { Model as ArmoredFoundationTriangleHigh } from "./../models/armored/ArmoredFoundationTriangleHigh.tsx";
import { Model as ArmoredFoundationTriangleMid } from "./../models/armored/ArmoredFoundationTriangleMid.tsx";
import { Model as ArmoredFoundationTriangleLow } from "./../models/armored/ArmoredFoundationTriangleLow.tsx";
import { Model as ArmoredWallHigh } from "./../models/armored/ArmoredWallHigh.tsx";
import { Model as ArmoredWallMid } from "./../models/armored/ArmoredWallMid.tsx";
import { Model as ArmoredWallLow } from "./../models/armored/ArmoredWallLow.tsx";
import { Model as ArmoredDoorway } from "./../models/armored/ArmoredDoorway.tsx";
import { Model as ArmoredWindow } from "./../models/armored/ArmoredWindow.tsx";
import { Model as ArmoredWallFrame } from "./../models/armored/ArmoredWallFrame.tsx";
import { Model as ArmoredStairsLShape } from "./../models/armored/ArmoredStairsLShape.tsx";
import { Model as ArmoredStairsUShape } from "./../models/armored/ArmoredStairsUShape.tsx";
import { Model as ArmoredFloorSquare } from "./../models/armored/ArmoredFloorSquare.tsx";
import { Model as ArmoredFloorTriangle } from "./../models/armored/ArmoredFloorTriangle.tsx";
import { Model as ArmoredFloorFrameSquare } from "./../models/armored/ArmoredFloorFrameSquare.tsx";
import { Model as ArmoredFloorFrameTriangle } from "./../models/armored/ArmoredFloorFrameTriangle.tsx";
import { Model as ArmoredRoofSquare } from "./../models/armored/ArmoredRoofSquare.tsx";
import { Model as ArmoredRoofTriangle } from "./../models/armored/ArmoredRoofTriangle.tsx";
import { Model as ArmoredRoofWallRight } from "./../models/armored/ArmoredRoofWallRight.tsx";
import { Model as ArmoredRoofWallLeft } from "./../models/armored/ArmoredRoofWallLeft.tsx";

import { Model as MetalDoor } from "./../models/doors/MetalDoor.tsx";
import { Model as GarageDoor } from "./../models/doors/GarageDoor.tsx";

import { Model as MetalVerticalEmbrasure } from "./../models/windows/MetalVerticalEmbrasure.tsx";
import { Model as StrenghtenedGlassWindow } from "./../models/windows/StrenghtenedGlassWindow.tsx";

import { Model as ToolCupboard } from "./../models/misc/ToolCupboard.tsx";
import { Model as WoodStorageBox } from "./../models/misc/WoodStorageBox.tsx";
import { Model as LargeWoodBox } from "./../models/misc/LargeWoodBox.tsx";
import { Model as Furnace } from "./../models/misc/Furnace.tsx";
import { Model as WorkbenchT3 } from "./../models/misc/WorkbenchT3.tsx";
import { Model as SleepingBag } from "./../models/misc/SleepingBag.tsx";

import { GhostModel as GhostModel } from "./GhostModels.tsx";

import TransferModelsData from "./TransferModelsData.tsx";
import CanvasGrids from "./CanvasGrids.tsx";
import CanvasLights from "./CanvasLights.tsx";
import PerformanceStats from "./PerformanceStats.tsx";
import Postprocessing from "./Postprocessing.tsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFloppyDisk, faTrashCan, faEraser, faDumpster} from "@fortawesome/free-solid-svg-icons"; //prettier-ignore

// import { starter_base_objects_data } from "./PrebuiltBasesData.tsx"; // Removed - no starter base

//Info ctrl+f ➜ [SectionNav] to jump between sections
//Component ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//Component Main component for the React Three Fiber (R3F) canvas, where all 3D models are imported and positioned based on user input.
//Component Includes functionality to initialize a pre-built base upon page load and allows for the addition or removal of selected or all present objects.
//Component Each generated object is assigned a random ID and its transform settings ID.
//Component A raycaster is implemented to detect the 2D mouse position relative to the window coordinates and canvas grid intersections,
//Component providing a point where user can place the objects.
//Component Pivot controls enable users to manipulate an object's position through mouse drag options.
//Component Symmetry (X+Z), placing objects with a mirroring on specifc (or both) axis, with 0,0,0 center point.
//Component Capturing the keyboard input to serve as a transformation tool for objects, allowing users to adjust position, rotation, offset, etc., using WASD or ARROW keys.
//Component Model elevation feature enables users to adjust the height level of placed objects.
//Component Model props - a specific ghost model that is visible on the canvas grid, it acts as a visualization where the mouse cursor is and where any object will be placed.
//Component ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

export default function CanvasContainer() {
  const dispatch = useDispatch();
  const playSound = useAudioPlayer();
  
  // Use custom hooks to manage state and selectors
  const selectors = useCanvasSelectors();
  const canvasState = useCanvasState();
  const actions = useCanvasActions({
    models: canvasState.models,
    setModels: canvasState.setModels,
    modelsData: canvasState.modelsData,
    setModelsData: canvasState.setModelsData,
    generatedId: canvasState.generatedId,
    setGeneratedId: canvasState.setGeneratedId,
    playSound
  });

  // Destructure commonly used values for backward compatibility
  const { 
    pageMode: page_mode, 
    cameraType: camera_type, 
    modelCreationState: model_creation_state,
    selectedModelId: selected_model_id, 
    modelTypeToCreate: model_type_to_create,
    symmetryXEnabled: symmetry_x_enabled,
    symmetryZEnabled: symmetry_z_enabled,
    modelBuildHeightLevel: model_build_height_level,
    createPrebuiltBaseState: create_prebuilt_base_state,
    prebuiltBaseObjectsSet: prebuilt_base_objects_set,
    modelTierChange: model_tier_change,
    unitDistanceNumber: unit_distance_number,
    objectRotationDegree: object_rotation_degree,
    deleteObjectMouseTrigger: delete_object_mouse_trigger,
    modelUpgradeTrigger: model_upgrade_trigger,
    modelDowngradeTrigger: model_downgrade_trigger,
    selectedObjectList: selected_object_list,
    camera3dReset: camera_3d_reset,
    camera3dDirection: camera_3d_direction,
    camera2dDirection: camera_2d_direction,
    buttonInput: button_input,
    buttonTrigger: button_trigger,
    deleteObjectMode: delete_object_mode,
    cursorType: cursor_type,
    performanceMonitorState: performance_monitor_state,
    cameraFov: camera_fov,
    camera2dPosition: camera_2d_position,
    pivotControlsXEnabled: pivot_controls_x_enabled,
    pivotControlsYEnabled: pivot_controls_y_enabled,
    pivotControlsZEnabled: pivot_controls_z_enabled,
    performanceMode: performance_mode
  } = selectors;

  // Remove duplicate object_rotation_degree - already destructured above
  
  const { 
    models, 
    modelsData, 
    generatedId: generated_id,
    setModels: set_models,
    setModelsData: set_models_data,
    setGeneratedId: set_generated_id
  } = canvasState;

  // Helper functions are defined later in the component to avoid redeclaration

  const [mouse_canvas_x_coordinate, set_mouse_canvas_x_coordinate] = useState<number>(0);
  const [mouse_canvas_z_coordinate, set_mouse_canvas_z_coordinate] = useState<number>(0);
  const [model_y_position, set_model_y_position] = useState<number>(0);

  const [model_foundation_elevation, set_model_foundation_elevation] = useState<number>(0);
  const default_object_rotation = new THREE.Euler(0, 0, 0);
  const [modified_model_rotation, set_modified_model_rotation] = useState<number>(0);
  const [model_x_position_offset, set_model_x_position_offset] = useState<number>(0);
  const [model_z_position_offset, set_model_z_position_offset] = useState<number>(0);

  const [model_x_mirror_x_position, set_model_x_mirror_x_position] = useState<number>(0);
  const [model_x_mirror_z_position, set_model_x_mirror_z_position] = useState<number>(0);
  const [model_z_mirror_x_position, set_model_z_mirror_x_position] = useState<number>(0);
  const [model_z_mirror_z_position, set_model_z_mirror_z_position] = useState<number>(0);
  const [model_xz_mirror_x_position, set_model_xz_mirror_x_position] = useState<number>(0);
  const [model_xz_mirror_z_position, set_model_xz_mirror_z_position] = useState<number>(0);

  const mouse_window_click = new THREE.Vector2();

  const [camera_rotation, set_camera_rotation] = useState(true);
  const perspectiveCameraControlsRef = useRef<CameraControls>(null);
  const raycasterBottomIntersector = useRef(null);
  const raycasterFrontIntersector = useRef(null);
  const raycasterRightIntersector = useRef(null);
  const raycasterBackIntersector = useRef(null);
  const raycasterLeftIntersector = useRef(null);
  const raycaster = new THREE.Raycaster();

  const [prevent_actions_after_canvas_drag, set_prevent_actions_after_canvas_drag] = useState<string>("default");
  let canvas_mouse_over_last_execution_time = 0;
  let canvas_mouse_drag_last_execution_time = 0;

  const [delete_object_trigger, set_delete_object_trigger] = useState<number>(0);
  const [canvas_model_eraser, set_canvas_model_eraser] = useState<string>("off");
  const [display_remove_all_models_question, set_display_remove_all_models_question] = useState<boolean>(false);
  const [display_remove_saved_data_question, set_display_remove_saved_data_question] = useState<boolean>(false);

  const hasModelsDataChanged = useRef(false);

  const [imported_base_data_length_index, set_imported_base_data_length_index] = useState<number>(0);

  const model_type_map = {
    //% -------------------------  Stone -------------------------

    StoneFoundationSquareHigh: StoneFoundationSquareHigh,
    StoneFoundationSquareMid: StoneFoundationSquareMid,
    StoneFoundationSquareLow: StoneFoundationSquareLow,
    StoneFoundationTriangleHigh: StoneFoundationTriangleHigh,
    StoneFoundationTriangleMid: StoneFoundationTriangleMid,
    StoneFoundationTriangleLow: StoneFoundationTriangleLow,
    StoneWallHigh: StoneWallHigh,
    StoneWallMid: StoneWallMid,
    StoneWallLow: StoneWallLow,
    StoneDoorway: StoneDoorway,
    StoneWindow: StoneWindow,
    StoneWallFrame: StoneWallFrame,
    StoneStairsLShape: StoneStairsLShape,
    StoneStairsUShape: StoneStairsUShape,
    StoneFloorSquare: StoneFloorSquare,
    StoneFloorTriangle: StoneFloorTriangle,
    StoneFloorFrameSquare: StoneFloorFrameSquare,
    StoneFloorFrameTriangle: StoneFloorFrameTriangle,
    StoneRoofSquare: StoneRoofSquare,
    StoneRoofTriangle: StoneRoofTriangle,
    StoneRoofWallRight: StoneRoofWallRight,
    StoneRoofWallLeft: StoneRoofWallLeft,

    //% -------------------------  Metal -------------------------

    MetalFoundationSquareHigh: MetalFoundationSquareHigh,
    MetalFoundationSquareMid: MetalFoundationSquareMid,
    MetalFoundationSquareLow: MetalFoundationSquareLow,
    MetalFoundationTriangleHigh: MetalFoundationTriangleHigh,
    MetalFoundationTriangleMid: MetalFoundationTriangleMid,
    MetalFoundationTriangleLow: MetalFoundationTriangleLow,
    MetalWallHigh: MetalWallHigh,
    MetalWallMid: MetalWallMid,
    MetalWallLow: MetalWallLow,
    MetalDoorway: MetalDoorway,
    MetalWindow: MetalWindow,
    MetalWallFrame: MetalWallFrame,
    MetalStairsLShape: MetalStairsLShape,
    MetalStairsUShape: MetalStairsUShape,
    MetalFloorSquare: MetalFloorSquare,
    MetalFloorTriangle: MetalFloorTriangle,
    MetalFloorFrameSquare: MetalFloorFrameSquare,
    MetalFloorFrameTriangle: MetalFloorFrameTriangle,
    MetalRoofSquare: MetalRoofSquare,
    MetalRoofTriangle: MetalRoofTriangle,
    MetalRoofWallRight: MetalRoofWallRight,
    MetalRoofWallLeft: MetalRoofWallLeft,

    //% -------------------------  Armored -------------------------

    ArmoredFoundationSquareHigh: ArmoredFoundationSquareHigh,
    ArmoredFoundationSquareMid: ArmoredFoundationSquareMid,
    ArmoredFoundationSquareLow: ArmoredFoundationSquareLow,
    ArmoredFoundationTriangleHigh: ArmoredFoundationTriangleHigh,
    ArmoredFoundationTriangleMid: ArmoredFoundationTriangleMid,
    ArmoredFoundationTriangleLow: ArmoredFoundationTriangleLow,
    ArmoredWallHigh: ArmoredWallHigh,
    ArmoredWallMid: ArmoredWallMid,
    ArmoredWallLow: ArmoredWallLow,
    ArmoredDoorway: ArmoredDoorway,
    ArmoredWindow: ArmoredWindow,
    ArmoredWallFrame: ArmoredWallFrame,
    ArmoredStairsLShape: ArmoredStairsLShape,
    ArmoredStairsUShape: ArmoredStairsUShape,
    ArmoredFloorSquare: ArmoredFloorSquare,
    ArmoredFloorTriangle: ArmoredFloorTriangle,
    ArmoredFloorFrameSquare: ArmoredFloorFrameSquare,
    ArmoredFloorFrameTriangle: ArmoredFloorFrameTriangle,
    ArmoredRoofSquare: ArmoredRoofSquare,
    ArmoredRoofTriangle: ArmoredRoofTriangle,
    ArmoredRoofWallRight: ArmoredRoofWallRight,
    ArmoredRoofWallLeft: ArmoredRoofWallLeft,

    //% -------------------------  Doors -------------------------

    MetalDoor: MetalDoor,
    GarageDoor: GarageDoor,

    //% -------------------------  Windows -------------------------

    MetalVerticalEmbrasure: MetalVerticalEmbrasure,
    StrenghtenedGlassWindow: StrenghtenedGlassWindow,

    //% -------------------------  Miscs -------------------------

    ToolCupboard: ToolCupboard,
    WoodStorageBox: WoodStorageBox,
    LargeWoodBox: LargeWoodBox,
    Furnace: Furnace,
    WorkbenchT3: WorkbenchT3,
    SleepingBag: SleepingBag,
  };

  //[SectionNav] canvas, interaction, data, canvas click, canvas pointer, mouse drag, pivot drag, local storage, symmetry
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Canvas ( 1.Interaction / 2.Data ) ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  //SubSection ───────────────────────── ↓ Canvas 1.Interaction ↓ ─────────────────────────
  //% calculating the mouse cursor position (X+Y window position) and invisible grid floor intersection point
  //% to create a X+Z canvas coordinates at which models will be placed on mouse click
  //% assign a default, 3x mirrored values for symmetrical objects

  //% prevent the canvas pointer action if drag accured (avoid accidental model click on mouse drag)

  function CanvasMouseOverIntersectionCoordinates(event: { clientX: number; clientY: number }) {
    const currentTimestamp = Date.now();
    const canvas_mouse_drag_time_since_last_execution = currentTimestamp - canvas_mouse_over_last_execution_time;

    // Simplified condition to reduce complexity
    const canProcessMouseOver = page_mode === "edit" && camera_type === "camera_3d" && model_creation_state;
    const hasValidTiming = canvas_mouse_drag_time_since_last_execution >= 30;
    
    if (canProcessMouseOver && hasValidTiming) {
      canvas_mouse_over_last_execution_time = currentTimestamp;

      mouse_window_click.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse_window_click.y = -(event.clientY / window.innerHeight) * 2 + 1;

      const camera = perspectiveCameraControlsRef.current?.camera;

      if (camera) {
        raycaster.setFromCamera(mouse_window_click, camera);
      } else {
        console.error("Camera is null or undefined");
      }

      const intersects = raycaster.intersectObject(raycasterBottomIntersector.current!);

      if (intersects.length > 0) {
        const { x, z } = intersects[0].point;
        const rounded_x = parseFloat(x.toFixed(0));
        const rounded_z = parseFloat(z.toFixed(0));

        //!lag when many objects are present, requires rewriting

        set_mouse_canvas_x_coordinate(rounded_x);
        set_mouse_canvas_z_coordinate(rounded_z);
        set_model_y_position(model_build_height_level + model_foundation_elevation);

        set_model_x_mirror_x_position(-mouse_canvas_x_coordinate);
        set_model_x_mirror_z_position(mouse_canvas_z_coordinate);

        set_model_z_mirror_x_position(mouse_canvas_x_coordinate);
        set_model_z_mirror_z_position(-mouse_canvas_z_coordinate);

        set_model_xz_mirror_x_position(-mouse_canvas_x_coordinate);
        set_model_xz_mirror_z_position(-mouse_canvas_z_coordinate);
      }
    } else return;
  }

  function CanvasOnClick() {
    if (create_prebuilt_base_state) {
      addPrebuiltBase(prebuilt_base_objects_set);
    } else {
      AddCanvasModel();
    }

    if (canvas_model_eraser === "on") {
      RemoveSelectedModel(selected_model_id);
      removeModelsDataObjectInfo(selected_model_id);
      dispatch(set_selected_model_id("empty"));
      dispatch(set_delete_object_mode("none"));
      dispatch(set_object_selected(false));
      playSound("delete_sound");
    }
  }

  function CanvasPointerDown(event: any) {
    if (page_mode === "edit" && model_creation_state) {
      set_prevent_actions_after_canvas_drag("mouse_down");
      if (event.button === 0) {
        dispatch(set_cursor_type("crosshair"));
      } else if (event.button === 2) {
        dispatch(set_cursor_type("move"));
      }
    }
  }

  function CanvasPointerUp(event: any) {
    if (page_mode === "edit" && model_creation_state) {
      if (prevent_actions_after_canvas_drag === "mouse_down") {
        set_prevent_actions_after_canvas_drag("allow");
      } else set_prevent_actions_after_canvas_drag("deny");

      if (event.button === 0) {
        dispatch(set_cursor_type("default"));
      } else if (event.button === 2) {
        dispatch(set_cursor_type("default"));
      }
    }
  }

  const shouldPreventDragActions = (timeSinceLastExecution: number, eventButtons: number): boolean => {
    return eventButtons === 1 && timeSinceLastExecution >= 30;
  };

  function CaptureMouseCanvasDrag(event: React.MouseEvent<HTMLDivElement, MouseEvent>) {
    const currentTimestamp = Date.now();
    const canvas_mouse_drag_time_since_last_execution = currentTimestamp - canvas_mouse_drag_last_execution_time;

    canvas_mouse_drag_last_execution_time = currentTimestamp;

    if (shouldPreventDragActions(canvas_mouse_drag_time_since_last_execution, event.buttons)) {
      set_prevent_actions_after_canvas_drag("canvas_drag");
    }
  }

  //SubSection ───────────────────────── ↓ Canvas 2.Data ↓ ─────────────────────────
  //% store the data located in the modelsData into a local storage / remove the stored data

  function SaveCurrentBaseToLocalStorage() {
    localStorage.removeItem("modelsData");
    localStorage.setItem("modelsData", JSON.stringify(modelsData));
  }

  function DeleteCurrentBaseFromLocalStorage() {
    localStorage.removeItem("modelsData");
  }

  //[SectionNav] add model, delete model, upgrade model, downgrade model, add prebuilt,
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Models (1.Creation / 2.Interaction / 3.Data) ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  //SubSection ───────────────────────── ↓ Models 1.Creation ↓ ─────────────────────────
  //% function that adds a models to the canvas on the previously calculated intersection point (Canvas Interaction section)
  //% if symmetry is enabled, additional models are added to the specifc axis
  //% adding a hardcoded prebuilt bases to the canvas

  const AddModel = (modelComponent: React.FC, id: string, rotation: THREE.Euler) => {
    set_models((prevModels: any[]) => [...prevModels, { id, component: modelComponent, rotation }]);
  };

  // Helper function to check if model creation is allowed
  const canCreateModel = (): boolean => {
    return page_mode === "edit" && camera_type === "camera_3d" && model_creation_state;
  };

  // Helper function to create model data entry with proper typing
  const createModelData = useCallback((id: string, x: number, z: number, y: number, y_rotation: THREE.Euler, modelClass: React.FC) => {
    set_models_data((prevTransforms: any) => ({
      ...prevTransforms,
      [id]: { position: { x, z, y }, rotation: y_rotation, model: model_type_to_create },
    }));
    AddModel(modelClass, id, default_object_rotation);
  }, [set_models_data, model_type_to_create, default_object_rotation]);

  // Helper function to add symmetry models with reduced complexity
  const addSymmetryModels = useCallback((modelClass: React.FC) => {
    if (symmetry_x_enabled) {
      createModelData(
        randomIdGenerator(),
        model_x_mirror_x_position,
        model_x_mirror_z_position,
        model_y_position,
        new THREE.Euler(0, -modified_model_rotation, 0, "XYZ"),
        modelClass
      );
    }

    if (symmetry_z_enabled) {
      createModelData(
        randomIdGenerator(),
        model_z_mirror_x_position,
        model_z_mirror_z_position,
        model_y_position,
        new THREE.Euler(0, -modified_model_rotation - Math.PI, 0, "XYZ"),
        modelClass
      );
    }

    if (symmetry_x_enabled && symmetry_z_enabled) {
      createModelData(
        randomIdGenerator(),
        model_xz_mirror_x_position,
        model_xz_mirror_z_position,
        model_y_position,
        new THREE.Euler(0, modified_model_rotation + Math.PI, 0, "XYZ"),
        modelClass
      );
    }
  }, [createModelData, symmetry_x_enabled, symmetry_z_enabled, model_x_mirror_x_position, model_x_mirror_z_position, model_y_position, modified_model_rotation, model_z_mirror_x_position, model_z_mirror_z_position, model_xz_mirror_x_position, model_xz_mirror_z_position]);

  //prettier-ignore
  function AddCanvasModel() {
    if (!canCreateModel()) return;
    
    const modelClass = model_type_map[model_type_to_create as keyof typeof model_type_map];
    
    if (!modelClass || prevent_actions_after_canvas_drag !== "allow") return;

    // Add primary model
    createModelData(
      randomIdGenerator(),
      mouse_canvas_x_coordinate + model_x_position_offset,
      mouse_canvas_z_coordinate + model_z_position_offset,
      model_y_position,
      new THREE.Euler(0, modified_model_rotation, 0, "XYZ"),
      modelClass
    );

    // Add symmetry models if enabled
    addSymmetryModels(modelClass);
    
    playSound("build_sound");
  }

  function cloneObjects(obj: { [x: string]: any }) {
    return JSON.parse(JSON.stringify(obj));
  }

  function addPrebuiltBase(modelsData: { [x: string]: any }) {
    if (prevent_actions_after_canvas_drag === "allow") {
      modelsData = cloneObjects(modelsData);

      let prebuild_delay = 0;
      set_imported_base_data_length_index(0);

      Object.keys(modelsData).forEach((id) => {
        const recreated_model = modelsData[id];
        const new_id = randomIdGenerator();

        setTimeout(() => {
          const newModel = {
            position: {x: recreated_model.position.x + mouse_canvas_x_coordinate, z: recreated_model.position.z + mouse_canvas_z_coordinate, y: recreated_model.position.y}, //prettier-ignore
            rotation: new THREE.Euler(recreated_model.rotation._x, recreated_model.rotation._y, recreated_model.rotation._z), //prettier-ignore
            model: recreated_model.model,
          };

          set_models_data((prevModelsData) => ({
            ...prevModelsData,
            [new_id]: newModel,
          }));

          if (model_type_to_create === "ImportedBase") {
            set_imported_base_data_length_index((prevLength) => {
              const newLength = prevLength + 1;
              return newLength;
            });
          }

          const { model, rotation } = newModel;
          const corresponding_model = model_type_map[model as keyof typeof model_type_map];
          AddModel(corresponding_model, new_id, new THREE.Euler(rotation.x, rotation.y, rotation.z));

          playSound("build_sound");
        }, prebuild_delay);

        prebuild_delay += 60;
      });
    }
  }

  // recreateSavedBase function completely removed - no saved base loading

  //SubSection ───────────────────────── ↓ Models 2.Interaction ↓ ─────────────────────────

  const shouldClearModelOffset = (currentSelectedId: string, newSelectedId: string): boolean => {
    return currentSelectedId !== newSelectedId;
  };

  const clearModelOffsets = (): void => {
    set_model_x_position_offset(0);
    set_model_z_position_offset(0);
  };

  function MeshOnClick(selected_object_id: string) {
    if (page_mode === "edit" && !model_creation_state) {
      // Fix: Clear model offset when selecting a new model
      if (shouldClearModelOffset(selected_model_id, selected_object_id)) {
        clearModelOffsets();
      }
      
      dispatch(set_selected_model_id(selected_object_id));
      dispatch(set_object_selected(true));
      dispatch(set_cursor_type("grab"));
    }
  }

  const hasIntersections = useCallback((intersections: any[]) => {
    return intersections && intersections.length > 0;
  }, []);

  const getAllIntersections = useCallback((raycaster: any, objects: any[]) => {
    return raycaster.intersectObjects(objects, true);
  }, []);

  const clearModelSelection = useCallback(() => {
    dispatch(set_selected_model_id(''));
    dispatch(set_selected_object_list([]));
  }, [dispatch]);

  function CanvasClick(_event: React.MouseEvent<HTMLDivElement, MouseEvent>) {
    try {
      if (page_mode === "edit" && !model_creation_state) {
        const intersections = getAllIntersections(raycaster, []);
        
        if (hasIntersections(intersections)) {
          clearModelSelection();
        }
      }
    } catch (error) {
      console.error("Error in CanvasClick:", error);
    }
  }

  function MeshOnMissed() {
    try {
      if (page_mode === "edit" && !model_creation_state) {
        const intersections = getAllIntersections(raycaster, []);
        
        if (hasIntersections(intersections)) {
          clearModelSelection();
        }
      }
    } catch (error) {
      console.error("Error in MeshOnMissed:", error);
    }
  }

  const moveSelectedObject = (axis: "x" | "y" | "z", direction: number) => {
    const canMoveModel = (modelId: string, modelTransforms: any): boolean => {
      return modelId !== "empty" && modelTransforms[modelId];
    };

    const calculateNewPosition = (currentPosition: any, axis: string, direction: number, distance: number) => {
      const newPosition = { ...currentPosition };
      newPosition[axis] += direction * distance;
      return newPosition;
    };

    set_models_data((prevTransforms) => {
      const updatedModelTransforms = { ...prevTransforms };

      if (canMoveModel(selected_model_id, updatedModelTransforms)) {
        const currentPosition = updatedModelTransforms[selected_model_id].position;
        const newPosition = calculateNewPosition(currentPosition, axis, direction, unit_distance_number);

        updatedModelTransforms[selected_model_id] = {
          ...updatedModelTransforms[selected_model_id],
          position: newPosition,
        };
      }

      return updatedModelTransforms;
    });
  };

  const RotateSelectedObject = (objectId: string, direction: string) => {
    set_models_data((prevTransforms) => {
      const updatedModelTransforms = { ...prevTransforms };

      const rotationDirection = direction === "left" ? -1 : 1;

      if (updatedModelTransforms[objectId]) {
        const newRotation = updatedModelTransforms[objectId].rotation.clone();

        newRotation.y += THREE.MathUtils.degToRad(object_rotation_degree * rotationDirection);

        updatedModelTransforms[objectId] = {
          ...updatedModelTransforms[objectId],
          rotation: newRotation,
        };
      }

      return updatedModelTransforms;
    });
  };

  // Helper function to upgrade model tier
  const upgradeModelTier = (model: string): string | null => {
    if (model.includes("Metal")) {
      return model.replace(/Metal/g, "Armored");
    } else if (model.includes("Stone")) {
      return model.replace(/Stone/gi, "Metal");
    }
    return null;
  };

  // Helper function to downgrade model tier
  const downgradeModelTier = (model: string): string | null => {
    if (model.includes("Metal")) {
      return model.replace(/Metal/gi, "Stone");
    } else if (model.includes("Armored")) {
      return model.replace(/Armored/g, "Metal");
    }
    return null;
  };

  function UpdateSelectedModelTier(selected_model_id: string) {
    const modelData = modelsData[selected_model_id];

    if (modelData) {
      let { model, position, rotation } = modelData;
      let updatedModel: string | null = null;

      if (model_tier_change === "upgrade") {
        updatedModel = upgradeModelTier(model);
      } else if (model_tier_change === "downgrade") {
        updatedModel = downgradeModelTier(model);
      }

      if (!updatedModel) return;
      model = updatedModel;

      const modelClass = model_type_map[model as keyof typeof model_type_map];

      set_models_data((prevTransforms: any) => ({
        ...prevTransforms,
        [generated_id]: {
          position: {x: position.x, z: position.z, y: position.y}, //prettier-ignore
          rotation: new THREE.Euler(0, rotation.y, 0, "XYZ"),
          model: model,
        },
      }));
      playSound("build_sound");

      set_generated_id(randomIdGenerator());
      AddModel(modelClass, generated_id, default_object_rotation);
    } else {
    // console.log(`No model found with ID: ${selected_model_id}`);
    }
  }

  const RemoveSelectedModel = (id: string) => {
    set_models((prevModels) => prevModels.filter((model) => model.id !== id));
    dispatch(set_cursor_type("default"));
  };

  const RemoveAllModels = () => {
    set_models([]);
    dispatch(set_cursor_type("default"));
  };

  function PivotDrag(type: "start" | "end", index: string) {
    if (page_mode === "edit") {
      if (type === "start") {
        dispatch(set_selected_model_id(index));
        dispatch(set_object_selected(true));
        set_camera_rotation(false);
        dispatch(set_cursor_type("grab"));
      } else if (type === "end") {
        set_camera_rotation(true);
        dispatch(set_selected_model_id("empty"));
        dispatch(set_object_selected(false));
      }
    }
  }

  function DeleteAllObjects() {
    dispatch(set_delete_object_mode("delete_all_object"));
    dispatch(set_delete_object_mouse_trigger(delete_object_mouse_trigger + 1));
  }

  useEffect(() => {
    dispatch(set_canvas_models_array(storeCanvasModelsNames(models)));
  }, [models]);

  useEffect(() => {
    set_prevent_actions_after_canvas_drag("allow");
    RemoveSelectedModel(selected_model_id);
    removeModelsDataObjectInfo(selected_model_id);
    UpdateSelectedModelTier(selected_model_id);
  }, [model_upgrade_trigger, model_downgrade_trigger]);

  //SubSection ───────────────────────── ↓ Models 3.Data ↓ ─────────────────────────

  function randomIdGenerator() {
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let random_id = "";
    for (let i = 0; i < 10; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      random_id += characters[randomIndex];
    }
    return random_id;
  }

  const removeModelsDataObjectInfo = (id: string) => {
    const updatedModelsData = { ...modelsData };
    if (updatedModelsData[id]) {
      delete updatedModelsData[id];
      set_models_data(updatedModelsData);
    }
  };

  function storeCanvasModelsNames(models: any[]) {
    return models.map((model) => model.component.displayName);
  }

  function IsOffsetActive(): boolean {
    return !!(model_x_position_offset || model_z_position_offset);
  }

  function ChangeDefaultModelRotation(direction: string) {
    const rotationFactor = direction === "right" ? -1 : 1;
    const newRotation = modified_model_rotation + rotationFactor * object_rotation_degree * (Math.PI / 180);
    set_modified_model_rotation(newRotation);
  }

  useEffect(() => {
    dispatch(set_selected_model_id("empty"));
    dispatch(set_object_selected(false));
  }, [model_creation_state]);

  useEffect(() => {
    set_modified_model_rotation(0);
  }, [object_rotation_degree]);

  useEffect(() => {
    set_model_x_position_offset(0);
    set_model_z_position_offset(0);
  }, [selected_object_list]);

  useEffect(() => {
    if (
      model_type_to_create &&
      [
        "StoneFoundationSquareHigh",
        "StoneFoundationSquareMid",
        "StoneFoundationSquareLow",
        "StoneFoundationTriangleHigh",
        "StoneFoundationTriangleMid",
        "StoneFoundationTriangleLow",
        //
        "MetalFoundationSquareHigh",
        "MetalFoundationSquareMid",
        "MetalFoundationSquareLow",
        "MetalFoundationTriangleHigh",
        "MetalFoundationTriangleMid",
        "MetalFoundationTriangleLow",
        //
        "ArmoredFoundationSquareHigh",
        "ArmoredFoundationSquareMid",
        "ArmoredFoundationSquareLow",
        "ArmoredFoundationTriangleHigh",
        "ArmoredFoundationTriangleMid",
        "ArmoredFoundationTriangleLow",
        //
        "PrebuildBaseI",
        "PrebuildBaseII",
        "PrebuildBaseIII",
        "PrebuildBaseIV",
        "PrebuildBaseV",
        "ImportedBase",
      ].includes(model_type_to_create)
    ) {
      set_model_foundation_elevation(0);
    } else {
      set_model_foundation_elevation(0.05);
    }
  }, [model_type_to_create]);

  //[SectionNav] starter base
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Starter base on page load ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  //@ Adding a starter base to the canvas on page load

  // CreateStarterBase function completely removed - no starter base loading

  //[SectionNav] perspective camera, ortographic camera, 3d camera, 2d camera
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Perspective (3D) + Ortographic (2D) camera ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  //@ Camera direction calculator based on the Pi rotation

  const Camera3DDirection = () => {
    const camera = getCameraFromControls();
    if (!camera) return;
    
    const rotationZ = getCameraRotationZ(camera);
    if (rotationZ === null) return;
    
    const direction = calculateCameraDirection(rotationZ);
    if (direction) {
      dispatch(set_camera_3d_direction(direction));
    }
  };
  
  const getCameraFromControls = () => {
    return perspectiveCameraControlsRef.current?.camera;
  };
  
  const getCameraRotationZ = (camera: any) => {
    if (!camera?.rotation) return null;
    
    const camera_rotation = camera.rotation.toArray();
    const rotationZ = camera_rotation[2];
    
    return typeof rotationZ === "number" ? rotationZ : null;
  };
  
  const calculateCameraDirection = (rotationZ: number): string | null => {
    const directions = {
      north: { min: -0.4, max: 0.45 },
      south: { ranges: [{ min: 2.65, max: 3.14 }, { min: -3.14, max: -2.65 }] },
      east: { min: -2.65, max: -0.4 },
      west: { min: 0.45, max: 2.65 }
    };
    
    if (isInRange(rotationZ, directions.north.min, directions.north.max)) {
      return "north";
    }
    
    if (isInSouthRange(rotationZ, directions.south.ranges)) {
      return "south";
    }
    
    if (isInRange(rotationZ, directions.east.min, directions.east.max)) {
      return "east";
    }
    
    if (isInRange(rotationZ, directions.west.min, directions.west.max)) {
      return "west";
    }
    
    return null;
  };
  
  const isInRange = (value: number, min: number, max: number): boolean => {
    return value > min && value < max;
  };
  
  const isInSouthRange = (value: number, ranges: Array<{min: number, max: number}>): boolean => {
    return ranges.some(range => isInRange(value, range.min, range.max));
  };

  const PerspectiveCameraReset = () => {
    if (perspectiveCameraControlsRef.current) {
      perspectiveCameraControlsRef.current.reset(true);
    }
  };

  useEffect(() => {
    PerspectiveCameraReset();
  }, [camera_3d_reset]);

  //[SectionNav] keyboard input, keyboard controls
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Keyboard Input Catcher + Controls ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  //@ Used to catch the currently pressed keyboard key
  //@ move the selected object on the canvas using the WSAD or ARROW keys
  //@ rotate the selected object using the QE keys
  //@ elevate the selected object using the SPACE key
  //@ lower the selected object using the L-CTRL key
  //@ offset the selected object using the WSAD or ARROW keys

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      set_button_input(event.code);
      set_button_trigger(button_trigger + 1);
    };
    window.addEventListener("keydown", handleKeyDown);

    if (model_creation_state || selected_model_id !== "empty") {
      if ((button_input === "KeyE" || button_input === "KeyQ") && !create_prebuilt_base_state) {
        playSound("rotation_sound");
      } else if (
        (button_input === "KeyW" ||
          button_input === "KeyA" ||
          button_input === "KeyS" ||
          button_input === "KeyD" ||
          button_input === "ArrowUp" ||
          button_input === "ArrowDown" ||
          button_input === "ArrowLeft" ||
          button_input === "ArrowRight") &&
        !create_prebuilt_base_state
      ) {
        playSound("controls_sound");
      }
    }
    if (page_mode === "edit" && !model_creation_state) {
      if (selected_model_id !== "empty" && (button_input === "ControlLeft" || button_input === "Space")) {
        playSound("controls_sound");
      }
    }

    if (page_mode === "edit" && !model_creation_state) {
      {
        if (button_input === "KeyW" || button_input === "ArrowUp") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("z", -1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("z", +1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("x", +1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("x", -1);
          } else if (
            camera_2d_direction === "front" ||
            camera_2d_direction === "left" ||
            camera_2d_direction === "right" ||
            camera_2d_direction === "back"
          ) {
            moveSelectedObject("y", +1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("z", -1);
          }
        } else if (button_input === "KeyA" || button_input === "ArrowLeft") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("x", -1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("x", +1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("z", -1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("z", +1);
          } else if (camera_2d_direction === "left") {
            moveSelectedObject("z", -1);
          } else if (camera_2d_direction === "right") {
            moveSelectedObject("z", +1);
          } else if (camera_2d_direction === "front") {
            moveSelectedObject("x", -1);
          } else if (camera_2d_direction === "back") {
            moveSelectedObject("x", +1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("x", -1);
          }
        } else if (button_input === "KeyS" || button_input === "ArrowDown") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("z", +1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("z", -1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("x", -1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("x", +1);
          } else if (
            camera_2d_direction === "front" ||
            camera_2d_direction === "left" ||
            camera_2d_direction === "right" ||
            camera_2d_direction === "back"
          ) {
            moveSelectedObject("y", -1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("z", +1);
          }
        } else if (button_input === "KeyD" || button_input === "ArrowRight") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("x", +1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("x", -1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("z", +1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("z", -1);
          } else if (camera_2d_direction === "left") {
            moveSelectedObject("z", +1);
          } else if (camera_2d_direction === "right") {
            moveSelectedObject("z", -1);
          } else if (camera_2d_direction === "front") {
            moveSelectedObject("x", +1);
          } else if (camera_2d_direction === "back") {
            moveSelectedObject("x", -1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("x", +1);
          }
        } else if (button_input === "KeyQ" && !create_prebuilt_base_state) {
          RotateSelectedObject(selected_model_id, "right");
        } else if (button_input === "KeyE" && !create_prebuilt_base_state) {
          RotateSelectedObject(selected_model_id, "left");
        } else if (button_input === "Space") {
          moveSelectedObject("y", +1);
        } else if (button_input === "ControlLeft") {
          moveSelectedObject("y", -1);
        }
      }
    } else if (page_mode === "edit" && model_creation_state) {
      if (button_input === "KeyQ" && !create_prebuilt_base_state) {
        ChangeDefaultModelRotation("left");
      } else if (button_input === "KeyE" && !create_prebuilt_base_state) {
        ChangeDefaultModelRotation("right");
      } else if (button_input === "KeyW" && !symmetry_x_enabled && !symmetry_z_enabled && !create_prebuilt_base_state) {
        if (camera_3d_direction === "north") {
          set_model_z_position_offset(model_z_position_offset - 0.125);
        } else if (camera_3d_direction === "south") {
          set_model_z_position_offset(model_z_position_offset + 0.125);
        } else if (camera_3d_direction === "east") {
          set_model_x_position_offset(model_x_position_offset + 0.125);
        } else if (camera_3d_direction === "west") {
          set_model_x_position_offset(model_x_position_offset - 0.125);
        }
      } else if (button_input === "KeyS" && !symmetry_x_enabled && !symmetry_z_enabled && !create_prebuilt_base_state) {
        if (camera_3d_direction === "north") {
          set_model_z_position_offset(model_z_position_offset + 0.125);
        } else if (camera_3d_direction === "south") {
          set_model_z_position_offset(model_z_position_offset - 0.125);
        } else if (camera_3d_direction === "east") {
          set_model_x_position_offset(model_x_position_offset - 0.125);
        } else if (camera_3d_direction === "west") {
          set_model_x_position_offset(model_x_position_offset + 0.125);
        }
      } else if (button_input === "KeyA" && !symmetry_x_enabled && !symmetry_z_enabled && !create_prebuilt_base_state) {
        if (camera_3d_direction === "north") {
          set_model_x_position_offset(model_x_position_offset - 0.125);
        } else if (camera_3d_direction === "south") {
          set_model_x_position_offset(model_x_position_offset + 0.125);
        } else if (camera_3d_direction === "east") {
          set_model_z_position_offset(model_z_position_offset - 0.125);
        } else if (camera_3d_direction === "west") {
          set_model_z_position_offset(model_z_position_offset + 0.125);
        }
      } else if (button_input === "KeyD" && !symmetry_x_enabled && !symmetry_z_enabled && !create_prebuilt_base_state) {
        if (camera_3d_direction === "north") {
          set_model_x_position_offset(model_x_position_offset + 0.125);
        } else if (camera_3d_direction === "south") {
          set_model_x_position_offset(model_x_position_offset - 0.125);
        } else if (camera_3d_direction === "east") {
          set_model_z_position_offset(model_z_position_offset + 0.125);
        } else if (camera_3d_direction === "west") {
          set_model_z_position_offset(model_z_position_offset - 0.125);
        }
      }
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [button_trigger, model_creation_state]);

  //[SectionNav] mouse input, button input
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Mouse + Button Input ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  //@ change the position, rotation and elevation of selected objects using the mouse + controls button click

  useEffect(() => {
    if (page_mode === "edit" && !model_creation_state) {
      if (selected_model_id !== "empty") {
        playSound("controls_sound");
      }
      {
        if (button_input === "move_left") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("x", -1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("x", +1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("z", -1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("z", +1);
          } else if (camera_2d_direction === "left") {
            moveSelectedObject("z", -1);
          } else if (camera_2d_direction === "right") {
            moveSelectedObject("z", +1);
          } else if (camera_2d_direction === "front") {
            moveSelectedObject("x", -1);
          } else if (camera_2d_direction === "back") {
            moveSelectedObject("x", +1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("x", -1);
          }
        } else if (button_input === "move_front") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("z", -1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("z", +1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("x", +1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("x", -1);
          } else if (
            camera_2d_direction === "front" ||
            camera_2d_direction === "left" ||
            camera_2d_direction === "right" ||
            camera_2d_direction === "back"
          ) {
            moveSelectedObject("y", +1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("z", -1);
          }
        } else if (button_input === "move_right") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("x", +1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("x", -1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("z", +1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("z", -1);
          } else if (camera_2d_direction === "left") {
            moveSelectedObject("z", +1);
          } else if (camera_2d_direction === "right") {
            moveSelectedObject("z", -1);
          } else if (camera_2d_direction === "front") {
            moveSelectedObject("x", +1);
          } else if (camera_2d_direction === "back") {
            moveSelectedObject("x", -1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("x", +1);
          }
        } else if (button_input === "move_back") {
          if (camera_3d_direction === "north") {
            moveSelectedObject("z", +1);
          } else if (camera_3d_direction === "south") {
            moveSelectedObject("z", -1);
          } else if (camera_3d_direction === "east") {
            moveSelectedObject("x", -1);
          } else if (camera_3d_direction === "west") {
            moveSelectedObject("x", +1);
          } else if (
            camera_2d_direction === "front" ||
            camera_2d_direction === "left" ||
            camera_2d_direction === "right" ||
            camera_2d_direction === "back"
          ) {
            moveSelectedObject("y", -1);
          } else if (camera_2d_direction === "top") {
            moveSelectedObject("z", +1);
          }
        } else if (button_input === "move_up") {
          moveSelectedObject("y", +1);
        } else if (button_input === "move_down") {
          moveSelectedObject("y", -1);
        } else if (button_input === "rotate_left") {
          RotateSelectedObject(selected_model_id, "left");
        } else if (button_input === "rotate_right") {
          RotateSelectedObject(selected_model_id, "right");
        }
      }
    }
  }, [button_trigger]);

  //[SectionNav] model delete, backspace, delete input
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Keyboard + Mouse Delete Input Catcher ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  //@ it detects any DELETE and BACKSPACE keyboard input and mouse delete input (both bins to delete the selected objects)
  //@ and deletes either the selected or all objects based on the input type

  useEffect(() => {
    const handleDelete = (event: KeyboardEvent) => {
      set_button_input(event.code);
      set_delete_object_trigger(delete_object_trigger + 1);
    };
    window.addEventListener("keydown", handleDelete);

    if (delete_object_mode === "delete_selected_object" || button_input === "Backspace" || button_input === "Delete") {
      if (selected_model_id !== "empty") {
        playSound("delete_sound");
      }
      RemoveSelectedModel(selected_model_id);
      removeModelsDataObjectInfo(selected_model_id);
      dispatch(set_selected_model_id("empty"));
      dispatch(set_delete_object_mode("none"));
      dispatch(set_object_selected(false));
    }
    if (delete_object_mode === "delete_all_object") {
      RemoveAllModels();
      set_models_data({});
      dispatch(set_selected_model_id("empty"));
      dispatch(set_delete_object_mode("none"));
      dispatch(set_object_selected(false));
      playSound("delete_sound");
    }

    return () => {
      window.removeEventListener("keydown", handleDelete);
    };
  }, [delete_object_trigger, delete_object_mouse_trigger]);

  //[SectionNav] page load
  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ↓ Execute on page load ↓ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  useEffect(() => {
    // Always start with empty base - no loading of any kind
    if (!hasModelsDataChanged.current) {
      dispatch(set_allow_canvas_interaction_after_first_load(true));
      hasModelsDataChanged.current = true;
    }
  }, []);

  document.body.style.cursor = cursor_type;

  //Section ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  return (
    <>
      {page_mode === "edit" && (
        <>
          {model_creation_state && (
            <div className="offset_container_main">
              <div className="offset_container_sub offset_container_x">X offset: {model_x_position_offset}</div>
              <div className="offset_container_sub offset_container_y">Z offset: {-model_z_position_offset}</div>
            </div>
          )}
        </>
      )}

      <div className="canvas_container">
        <Canvas
          onClick={() => {CanvasOnClick()}} //prettier-ignore
          onPointerDown={(event) => {CanvasPointerDown(event)}} //prettier-ignore
          onPointerUp={(event) => CanvasPointerUp(event)}
          onMouseMove={(event) => {CanvasMouseOverIntersectionCoordinates(event), CaptureMouseCanvasDrag(event)}} //prettier-ignore
          onMouseUp={() => Camera3DDirection()}
          onPointerMissed={() => {MeshOnMissed()}} //prettier-ignore
        >
          {performance_monitor_state && <PerformanceStats />}
          <CanvasLights />
          <CanvasGrids />

          {camera_type === "camera_3d" && (
            <>
              {/* prettier-ignore */}
              <PerspectiveCamera 
              makeDefault 
              fov={camera_fov} 
              position={[0, 15, 15]} 
              near={0.1} 
              far={150} 
              />

              <CameraControls
                ref={perspectiveCameraControlsRef}
                maxPolarAngle={Math.PI / 2.1}
                enabled={camera_rotation}
                mouseButtons={{ left: 1, right: 2, middle: 0, wheel: 8 }}
              />
            </>
          )}
          {camera_type === "camera_2d" && (
            <>
              <OrthographicCamera
                key={camera_2d_position.join(",")}
                makeDefault
                zoom={25}
                position={camera_2d_position as [number, number, number]}
                near={0.1}
                far={100}
              />
              <CameraControls enabled={camera_rotation} mouseButtons={{ left: 2, right: 2, middle: 0, wheel: 16 }} />
            </>
          )}
          <Box ref={raycasterBottomIntersector} scale={[100, 0.1, 100]} position={[0, -0.5, 0]}>
            <meshStandardMaterial transparent opacity={0} />
          </Box>

          <Box ref={raycasterFrontIntersector} scale={[1000, 1000, 0.1]} position={[0, -0.5, -150]}>
            <meshStandardMaterial transparent opacity={0} />
          </Box>

          <Box ref={raycasterRightIntersector} scale={[0.1, 1000, 1000]} position={[150, -0.5, 0]}>
            <meshStandardMaterial transparent opacity={0} />
          </Box>

          <Box ref={raycasterBackIntersector} scale={[1000, 1000, 0.1]} position={[0, -0.5, 150]}>
            <meshStandardMaterial transparent opacity={0} />
          </Box>

          <Box ref={raycasterLeftIntersector} scale={[0.1, 1000, 1000]} position={[-150, -0.5, 0]}>
            <meshStandardMaterial transparent opacity={0} />
          </Box>

          {models.map((model) => {
            const { id, component: ModelComponent } = model;
            const modelTransform = modelsData[id] || {
              position: { x: 0, z: 0, y: 0 },
              rotation: new THREE.Euler(0, 0, 0),
            };
            return (
              <PivotControls
                offset={[modelTransform.position.x, modelTransform.position.y, modelTransform.position.z]}
                visible={selected_model_id === id && page_mode === "edit" ? true : false}
                key={id}
                scale={selected_model_id === id && (pivot_controls_x_enabled || pivot_controls_y_enabled || pivot_controls_z_enabled) ? 3 : 0} //prettier-ignore
                lineWidth={1}
                depthTest={false}
                activeAxes={[pivot_controls_x_enabled, pivot_controls_y_enabled, pivot_controls_z_enabled]}
                axisColors={["#ffcc80", "#ffcc80", "#ffcc80"]}
                hoveredColor={"#ffe0b3"}
                onDragStart={() => PivotDrag("start", id)}
                onDragEnd={() => PivotDrag("end", id)}
                disableScaling={true}
                disableRotations={true}
              >
                <mesh
                  position={[modelTransform.position.x, modelTransform.position.y, modelTransform.position.z]}
                  rotation={modelTransform.rotation}
                  key={id}
                  onClick={(e) => {
                    e.stopPropagation();
                    // Fix: Prevent double selection by checking if already selected
                    if (selected_model_id !== id) {
                      MeshOnClick(id);
                    }
                  }}
                  onPointerUp={(e) => {
                    // Fix: Handle raid mode destruction on mouse up instead of down
                    if (page_mode === "raid" && e.button === 0) {
                      e.stopPropagation();
                      RemoveSelectedModel(id);
                      removeModelsDataObjectInfo(id);
                      playSound("delete_sound");
                    }
                  }}
                >
                  <ModelComponent />
                </mesh>
              </PivotControls>
            );
          })}
          {page_mode === "edit" && model_creation_state && (
            <>
              <GhostModel
                model_type={model_type_to_create}
                model_x_position={mouse_canvas_x_coordinate + model_x_position_offset}
                model_y_position={model_y_position}
                model_z_position={mouse_canvas_z_coordinate + model_z_position_offset}
                model_y_rotation={modified_model_rotation}
                symmetry_x_enabled={symmetry_x_enabled}
                symmetry_z_enabled={symmetry_z_enabled}
                model_offset_active={IsOffsetActive() || false}
                model_x_offset_position={mouse_canvas_x_coordinate}
                model_z_offset_position={mouse_canvas_z_coordinate}
                prebuilt_base={create_prebuilt_base_state}
              />
            </>
          )}
          {!performance_mode && <Postprocessing />}
        </Canvas>
      </div>

      <div className="local_storage_container">
        <div className="local_storage_delete_button_container">
          <button
            className="local_storage_button"
            onClick={() => {
              SaveCurrentBaseToLocalStorage();
              playSound("menu_sound");
            }}
          >
            <FontAwesomeIcon icon={faFloppyDisk} style={{ width: "70%", height: "70%" }} />
          </button>
          <span className="local_storage_button_text">save</span>
        </div>

        <div className="local_storage_save_button_container">
          <button
            className="local_storage_button"
            onClick={() => {
              set_display_remove_saved_data_question(true);
              playSound("menu_sound");
            }}
          >
            <FontAwesomeIcon icon={faTrashCan} style={{ width: "65%", height: "60%" }} />
          </button>
          <span className="local_storage_button_text">delete</span>
        </div>
      </div>

      {page_mode === "edit" && (
        <div className="delete_canvas_models_main_container">
          <div className="erase_canvas_models_button_container">
            <button
              className="erase_canvas_models_button"
              onClick={() => {
                if (canvas_model_eraser === "off") {set_canvas_model_eraser("on")} else set_canvas_model_eraser("off") //prettier-ignore
                playSound("menu_sound");
              }}
            >
              {/*prettier-ignore */}
              <FontAwesomeIcon icon={faEraser} style={{ width: "80%", height: "80%", color: canvas_model_eraser === "on" ? "#ffd5b3" : "#bbbbbb"}} />
            </button>
            <span className="erase_canvas_models_button_description">model eraser ({canvas_model_eraser})</span>
          </div>

          <div className="delete_all_canvas_models_button_container">
            <button
              className="delete_all_canvas_models_button"
              onClick={() => {set_display_remove_all_models_question(true); playSound("menu_sound")}} //prettier-ignore
            >
              <FontAwesomeIcon icon={faDumpster} style={{ width: "80%", height: "80%" }} />
            </button>
            <span className="delete_all_canvas_models_button_description">delete all models</span>
          </div>
        </div>
      )}

      {display_remove_all_models_question && (
        <div className="delete_all_models_question_main_container">
          {/*prettier-ignore*/}
          <div className="delete_all_models_question_description">are you sure you want to delete all the objects?</div>
          {/*prettier-ignore*/}
          <div className="delete_all_models_answer_container">
            <div onClick={() => {DeleteAllObjects(), set_display_remove_all_models_question(false)}} className="delete_all_models_answer_button">yes</div>
            <div onClick={() => {set_display_remove_all_models_question(false); playSound("menu_sound")}} className="delete_all_models_answer_button">no</div>
          </div>
        </div>
      )}

      {display_remove_saved_data_question && (
        <div className="delete_saved_data_question_main_container">
          {/*prettier-ignore*/}
          <div className="delete_saved_data_question_description">are you sure you want to delete the saved data? This process is irreversible.</div>
          {/*prettier-ignore*/}
          <div className="delete_saved_data_answer_container">
            <div onClick={() => {set_display_remove_saved_data_question(false); DeleteCurrentBaseFromLocalStorage(); playSound("menu_sound");}} 
              className="delete_saved_data_answer_button">yes</div>
            <div onClick={() => {set_display_remove_saved_data_question(false); playSound("menu_sound")}} className="delete_saved_data_answer_button">no</div>
          </div>
        </div>
      )}

      {page_mode === "edit" && (
        <TransferModelsData canvas_models_data={modelsData} data_index={imported_base_data_length_index} />
      )}
      {/* <button
        className="test_button"
        onClick={() => {
    // console.log(prebuilt_base_objects_set);
        }}
      ></button> */}
    </>
  );
}
