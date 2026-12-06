/**
 * @file
 * @description box element: contenedor con dimensiones y borde opcional (styles.border)
 */

/**
 * @import {BoxStyles} from "#lib/types/index.d.js"
 */
const Element = require("#lib/element/index.js");

const BORDERS = {
	solid: { tl: "┌", tr: "┐", bl: "└", br: "┘", h: "─", v: "│" },
	double: { tl: "╔", tr: "╗", bl: "╚", br: "╝", h: "═", v: "║" },
	rounded: { tl: "╭", tr: "╮", bl: "╰", br: "╯", h: "─", v: "│" },
	heavy: { tl: "┏", tr: "┓", bl: "┗", br: "┛", h: "━", v: "┃" },
	ascii: { tl: "+", tr: "+", bl: "+", br: "+", h: "-", v: "|" },
};

const Box = class extends Element
{
	/**@type {boolean}*/
	#filled = false;
	/**@type {string}*/
	#fillChar = " ";
	/**@type {Set<number>}*/
	#extraRows = new Set();
	/**
	 * @param {number} width
	 * @param {number} height
	 * @param {BoxStyles} [styles]
	 */
	constructor(width, height, styles)
	{
		super(styles);

		this.width = width;
		this.height = height;

		this.#drawBorder();
	}
	/**@returns {BoxStyles}*/
	get styles(){ return super.styles };
	/**
	 * @param {BoxStyles} styles
	 */
	set styles(styles)
	{
		super.styles = styles;
		this.#redraw();
	}
	/**
	 * Rellena el interior para que los propios de estilos (backgroundColor) cubran todo el rectangulo.
	 * @param {string} [char=" "]
	 * @returns {void}
	 */
	fill(char = " ")
	{
		this.#filled = true;
		this.#fillChar = char;
		this.#paintInterior();
		this.__invalidate();
	}
	/**
	 * Rellena una fila completa y la recuerda para sobrevive a los redraws (items de altura 1).
	 * @param {number} y
	 * @param {string} [char=" "]
	 * @returns {void}
	 */
	fillRow(y, char = " ")
	{
		this.#filled = true;
		this.#fillChar = char;
		this.#extraRows.add(y);
		this.#paintRow(y);
		this.__invalidate();
	}
	/**
	 * Rectangulo de recorte para los hijos, en coords de screen.
	 * @param {{ x: number; y: number }} origin
	 * @returns {{ x0: number; y0: number; x1: number; y1: number }}
	 */
	getClipRect(origin)
	{
		const inset = BORDERS[this.styles.border] ? 1 : 0;
		return {
			x0: origin.x + inset,
			y0: origin.y + inset,
			x1: origin.x + this.width - inset,
			y1: origin.y + this.height - inset,
		};
	}
	/**
	 * @returns {void}
	 */
	#redraw()
	{
		this.matrix.reset();
		this.#drawBorder();
		if(this.#filled) this.#paintInterior();
		this.#extraRows.forEach(y => this.#paintRow(y));
		this.__invalidate();
	}
	/**
	 * Rellena el interior sin tocar las paredes laterales.
	 * @returns {void}
	 */
	#paintInterior()
	{
		for(let y = 1; y < this.height - 1; y++)
		{
			for(let x = 1; x < this.width - 1; x++)
			{
				this.matrix.set(x, y, this.#fillChar);
			}
		}
	}
	/**
	 * @param {number} y
	 * @returns {void}
	 */
	#paintRow(y)
	{
		for(let x = 0; x < this.width; x++)
		{
			this.matrix.set(x, y, this.#fillChar);
		}
	}
	/**
	 * @returns {void}
	 */
	#drawBorder()
	{
		const glyphset = BORDERS[this.styles.border];
		if(!glyphset) return;

		const matrix = this.matrix;
		matrix.setString(glyphset.tl + glyphset.h.repeat(this.width - 2) + glyphset.tr, 0, 0);
		matrix.setString(glyphset.bl + glyphset.h.repeat(this.width - 2) + glyphset.br, 0, this.height - 1);
		for(let y = 1; y < this.height - 1; y++)
		{
			matrix.set(0, y, glyphset.v);
			matrix.set(this.width - 1, y, glyphset.v);
		}
	}
}

module.exports = Box;
