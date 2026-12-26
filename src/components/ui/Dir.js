import React from "react";
import * as Fi from "react-icons/fi";

/**
 * Icons that point somewhere. In Arabic the page reads right to left, so
 * "next" points left: these carry a class the stylesheet mirrors.
 */
const dir = (Icon) =>
  function DirIcon({ className = "", ...rest }) {
    return <Icon {...rest} className={`${className} dir-icon`.trim()} />;
  };

export const FiArrowRight = dir(Fi.FiArrowRight);
export const FiArrowLeft = dir(Fi.FiArrowLeft);
export const FiArrowUpRight = dir(Fi.FiArrowUpRight);
export const FiArrowDownRight = dir(Fi.FiArrowDownRight);
export const FiCornerDownRight = dir(Fi.FiCornerDownRight);
