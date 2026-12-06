/**
 * @file
 * @description box element: contenedor con dimensiones y borde opcional (styles.border)
 */

/**
 * @import {Styles} from "#lib/types/index.d.js"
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
	/**
	 * @param {number} width
	 * @param {number} height
	 * @param {Styles} [styles]
	 */
	constructor(width, height, styles)
	{
		super(styles);

		this.width = width;
		this.height = height;

		this.#drawBorder();
	}
	get styles(){ return super.styles };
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
		this.#paintFill();
		this.__invalidate();
	}
	/**
	 * @returns {void}
	 */
	#redraw()
	{
		this.matrix.reset();
		this.#drawBorder();
		if(this.#filled) this.#paintFill();
		this.__invalidate();
	}
	/**
	 * @returns {void}
	 */
	#paintFill()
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
