/**
 * @file
 * @source ./lib/types/index.d.js
 * @description Centralized types for the mini dom: Styles, Matrix, Screen (like document) and Element (like HTMLElement)
 */

/**
 * @typedef {"black" | "red" | "green" | "yellow" | "blue" | "magenta" | "cyan" | "white"
 *	| "brightBlack" | "brightRed" | "brightGreen" | "brightYellow" | "brightBlue"
 *	| "brightMagenta" | "brightCyan" | "brightWhite"} TColorName
 */

/**
 * @typedef {`bg${Capitalize<TColorName>}`} TBackgroundColorName
 */

/**
 * @typedef {{
 *	color?: TColorName;
 *	backgroundColor?: TBackgroundColorName;
 *	fontWeight?: "normal" | "bold" | "dim";
 *	fontStyle?: "normal" | "italic";
 *	textDecoration?: "none" | "underline" | "line-through";
 *	textWrap?: "wrap" | "nowrap";
 *	textOverflow?: "clip" | "ellipsis";
 *	border?: "none" | "solid" | "double" | "rounded" | "heavy" | "ascii";
 * }} Styles
 */

/**
 * @typedef {{
 *	readonly width: number;
 *	readonly height: number;
 *	set(x: number, y: number, char: string): void;
 *	get(x: number, y: number): string | null;
 *	remove(x: number, y: number): void;
 *	reset(): void;
 *	forEachChar(cb: (x: number, y: number, char: string) => void): void;
 *	setString(str: string, x?: number, y?: number): void;
 *	overlap(childMatrix: IMatrix, x?: number, y?: number): void;
 * }} IMatrix
 */

/**
 * @typedef {{
 *	screen: IScreen;
 *	parent: IElement;
 *	matrix: IMatrix;
 *	styles: Styles;
 *	position: { x: number; y: number };
 *	children: Set<IElement>;
 *	move(x: number, y: number): void;
 *	scrollTo(x: number, y: number): void;
 *	readonly view_point: { x: number; y: number };
 *	getClipRect(origin: { x: number; y: number }): { x0: number; y0: number; x1: number; y1: number } | null;
 *	remove(): void;
 *	append(element: IElement, x: number, y: number): void;
 *	removeChild(element: IElement): void;
 *	refresh(): void;
 *	__attachScreen(screen: IScreen): void;
 *	__attachParent(parent: IElement): void;
 * }} IElement
 */

/**
 * @typedef { IElement & {
 *	start(): void;
 *	stop(): void;
 *	refresh(): void;
 *	canvas: { mark(): void; resize(): void; recalc(): void; getString(): string };
 * }} IScreen
 */
export {}
