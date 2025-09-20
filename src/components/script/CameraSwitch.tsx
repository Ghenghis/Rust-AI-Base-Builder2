import React, { MouseEvent } from 'react';
import { useDispatch } from "react-redux";
import {
  set_camera_type,
  set_camera_3d_reset,
  set_camera_3d_direction,
  set_camera_2d_position,
  set_camera_2d_direction,
  set_cursor_type,
} from "../../Store.tsx";

import { RootState } from "../../Store";
import { useSelector } from "react-redux";
import { useState } from "react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpLong, faRightLong, faLeftLong, faCameraRotate } from "@fortawesome/free-solid-svg-icons";

import camera2dThumbnail from "../../icons/camera_2d.png";
import camera3dThumbnail from "../../icons/camera_3d.png";
import posthog from "posthog-js";

//? ----------------------------------------------------------------------------------------------------

//? This component allows users to switch between 2D and 3D camera modes.

//? Reset the 3D camera position.

//? Change the perspective of the 2D camera (left, right, front, back, top).

//? ----------------------------------------------------------------------------------------------------

export default function CameraType() {
  const dispatch = useDispatch();

  const camera_type = useSelector((state: RootState) => state.camerasSettings.camera_type); //prettier-ignore
  const camera_3d_reset = useSelector((state: RootState) => state.camerasSettings.camera_3d_reset);
  const camera_2d_position = useSelector((state: RootState) => state.camerasSettings.camera_2d_position);

  const [camera_switch_button_text, set_camera_switch_button_text] = useState<string>("3D");
  const [camera_2d_top_hover, set_camera_2d_top_hover] = useState<boolean>(false);
  const [camera_2d_right_hover, set_camera_2d_right_hover] = useState<boolean>(false);
  const [camera_2d_left_hover, set_camera_2d_left_hover] = useState<boolean>(false);
  const [camera_3d_reset_hover, set_camera_3d_reset_hover] = useState<boolean>(false);

  const setOrtographicCameraPosition = (position: number[]) => {
    return set_camera_2d_position(position);
  };

  // Helper function to determine current camera direction
  const getCurrentDirection = (): string => {
    const [x, y, z] = camera_2d_position;
    const directions = {
      top: [0, 45, 0],
      front: [0, 0, 45],
      left: [-45, 0, 0],
      back: [0, 0, -45],
      right: [45, 0, 0]
    };
    
    const coordsMatch = (coords1: number[], coords2: number[]): boolean => {
      return coords1[0] === coords2[0] && coords1[1] === coords2[1] && coords1[2] === coords2[2];
    };
    
    for (const [direction, coords] of Object.entries(directions)) {
      if (coordsMatch(coords, [x, y, z])) {
        return direction;
      }
    }
    return 'front'; // default
  };

  // -------------------------  change the camera buttons colors -------------------------

  // Helper function to get button color based on camera type and hover state
  const getButtonColor = (isHovered: boolean, activeType: string) => {
    const colors = {
      active: isHovered ? "#d4d4d4" : "#a8a8a8",
      inactive: "rgba(255, 255, 255, 0.1)"
    };
    
    return {
      color: camera_type === activeType ? colors.active : colors.inactive
    };
  };

  function CameraButtonsColorChange(button: boolean) {
    return getButtonColor(button, "camera_2d");
  }

  function CameraResetColorChange(button: boolean) {
    return getButtonColor(button, "camera_3d");
  }

  // -------------------------  rotate the 2D camera 90° to the left -------------------------

  // Helper function to get rotation mappings
  const getRotationMappings = () => {
    return {
      left: {
        'front': { position: [-45, 0, 0], direction: 'left', text: '2D left' },
        'left': { position: [0, 0, -45], direction: 'back', text: '2D back' },
        'back': { position: [45, 0, 0], direction: 'right', text: '2D right' },
        'right': { position: [0, 0, 45], direction: 'front', text: '2D front' },
        'top': { position: [-45, 0, 0], direction: 'left', text: '2D left' }
      },
      right: {
        'front': { position: [45, 0, 0], direction: 'right', text: '2D right' },
        'right': { position: [0, 0, -45], direction: 'back', text: '2D back' },
        'back': { position: [-45, 0, 0], direction: 'left', text: '2D left' },
        'left': { position: [0, 0, 45], direction: 'front', text: '2D front' },
        'top': { position: [45, 0, 0], direction: 'right', text: '2D right' }
      }
    };
  };

  // Helper function to apply camera rotation
  const applyCameraRotation = (rotationType: 'left' | 'right') => {
    if (camera_type !== "camera_2d") return;
    
    const currentDirection = getCurrentDirection();
    const rotations = getRotationMappings()[rotationType];
    const rotation = rotations[currentDirection as keyof typeof rotations] || rotations['front'];
    
    set_camera_switch_button_text(rotation.text);
    dispatch(setOrtographicCameraPosition(rotation.position));
    dispatch(set_camera_2d_direction(rotation.direction));
  };

  function CameraLeftView() {
    applyCameraRotation('left');
  }

  // -------------------------  rotate the 2D camera 90° to the right -------------------------

  function CameraRightView() {
    applyCameraRotation('right');
  }

  // -------------------------  rotate the 2D camera to the top -------------------------

  function CameraTopView() {
    if (camera_type === "camera_2d") {
      const new_camera_position = [0, 45, 0];
      set_camera_switch_button_text("2D top");
      dispatch(setOrtographicCameraPosition(new_camera_position));
      dispatch(set_camera_2d_direction("top"));
    }
  }

  // -------------------------  reset the camera position -------------------------

  function ResetPerspectiveCamera() {
    if (camera_type === "camera_3d") {
      dispatch(set_camera_3d_reset(!camera_3d_reset));
    }
    return;
  }

  // -------------------------  handle camera switch between 2D and 3D -------------------------

  const handleCameraSwitch = () => {
    if (camera_type === "camera_3d") {
      switchTo2DCamera();
    } else if (camera_type === "camera_2d") {
      switchTo3DCamera();
    }
  };

  const switchTo2DCamera = () => {
    dispatch(set_camera_type("camera_2d"));
    dispatch(set_cursor_type("move"));
    const new_camera_position = [0, 0, 45];
    dispatch(setOrtographicCameraPosition(new_camera_position));
    set_camera_switch_button_text("2D front");
    dispatch(set_camera_2d_direction("front"));
    dispatch(set_camera_3d_direction(""));
  };

  const switchTo3DCamera = () => {
    dispatch(set_camera_type("camera_3d"));
    dispatch(set_cursor_type("default"));
    set_camera_switch_button_text("3D");
    dispatch(set_camera_2d_direction(""));
    dispatch(set_camera_3d_direction("north"));
  };

  return (
    <>
      <button
        className="camera_switch_button"
        onClick={() => {
          posthog.capture("Camera type clicked (2d-3d)");
          handleCameraSwitch();
        }}
        style={{
          backgroundImage: `url(${camera_type === "camera_3d" ? camera3dThumbnail : camera2dThumbnail})`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center center",
        }}
      >
        <div></div>
        <div className={"camera_text"}>{camera_switch_button_text}</div>
      </button>
      <button
        className="camera_button_switch switch_top"
        onMouseEnter={() => set_camera_2d_top_hover(true)}
        onMouseLeave={() => set_camera_2d_top_hover(false)}
        onClick={() => {
          CameraTopView();
        }}
      >
        <FontAwesomeIcon icon={faUpLong} size="2xl" style={CameraButtonsColorChange(camera_2d_top_hover)} />
      </button>
      <button
        className="camera_button_switch switch_right"
        onMouseEnter={() => set_camera_2d_right_hover(true)}
        onMouseLeave={() => set_camera_2d_right_hover(false)}
        onClick={() => {
          CameraRightView();
        }}
      >
        <FontAwesomeIcon icon={faRightLong} size="2xl" style={CameraButtonsColorChange(camera_2d_right_hover)} />
      </button>
      <button
        className="camera_button_switch switch_left"
        onClick={() => {
          CameraLeftView();
        }}
        onMouseEnter={() => set_camera_2d_left_hover(true)}
        onMouseLeave={() => set_camera_2d_left_hover(false)}
      >
        <FontAwesomeIcon icon={faLeftLong} size="2xl" style={CameraButtonsColorChange(camera_2d_left_hover)} />
      </button>
      <button
        className="camera_3d_reset"
        onMouseEnter={() => set_camera_3d_reset_hover(true)}
        onMouseLeave={() => set_camera_3d_reset_hover(false)}
        onClick={() => ResetPerspectiveCamera()}
      >
        <FontAwesomeIcon icon={faCameraRotate} size="2xl" style={CameraResetColorChange(camera_3d_reset_hover)} />
        <div
          className={
            camera_type === "camera_3d" ? "camera_reset_text reset_text_white" : "camera_reset_text reset_text_black"
          }
        >
          reset
        </div>
      </button>
    </>
  );
}
