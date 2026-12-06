/**
 * @file
 * @description A element with single text
 */

const Element = require("#lib/element/index.js");

/**
 * @import {TColorName, Styles} from "#lib/types/index.d.js"
 */

const Text = class extends Element
{
	/**
	 * @param {string} value
	 * @param {TColorName | Styles} [color] color rapido o estilos completos
	 */
	constructor(value, color)
	{
		super(typeof color === "string" ? { color } : color);
		this.matrix.setString(value);
	}
}

module.exports = Text;
