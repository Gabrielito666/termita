/**
 * @file
 * @description box element: contenedor con dimensiones y borde
 */

const Element = require("#lib/element/index.js");

const Box = class extends Element
{
	/**
	 * @param {number} width
	 * @param {number} height
	 */
	constructor(width, height)
	{
		super();

		this.width = width;
		this.height = height;

		this.#drawBorder();
	}
	/**
	 * @returns {void}
	 */
	#drawBorder()
	{
		const matrix = this.matrix;
		const top = "\u250C" + "\u2500".repeat(this.width - 2) + "\u2510";
		const bottom = "\u2514" + "\u2500".repeat(this.width - 2) + "\u2518";
		const side = "\u2502";

		matrix.setString(top, 0, 0);
		matrix.setString(bottom, 0, this.height - 1);
		for(let y = 1; y < this.height - 1; y++)
		{
			matrix.set(0, y, side);
			matrix.set(this.width - 1, y, side);
		}
	}
}

module.exports = Box;
