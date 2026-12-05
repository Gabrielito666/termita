/**
 * @file
 * @description A element with single text
 */

const Element = require("#lib/element/index.js");

/**
 * @import {TColorName} from "#lib/types/index.d.js"
 */

const Text = class extends Element
{
	/**
	 * @param {string} value
	 * @param {TColorName} [color]
	 */
	constructor(value, color)
	{
		super();
		if(color) this.styles = { color };
		this.matrix.setString(value);
	}
}

module.exports = Text;
