/**
 * Logical SAFE AREA (16:9). Everything important (characters, HUD, text) must fit inside it.
 * The canvas uses Scale.EXPAND: on wider or taller screens the game area grows beyond this
 * size, and backgrounds/decoration fill the extra space. Read the live size from
 * `scene.scale.width/height` and lay out relative to it.
 */
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
