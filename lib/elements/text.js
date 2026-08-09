/**
 * @file
 * @description A element with single text
 */

const Element = require("#lib/element/index.js");
const COLORS = require("#lib/colors/index.js");

const Text = class extends Element
{
	/**
	 * @param {string} value
	 * @param {keyof COLORS} [color]
	 */
	constructor(value, color)
	{
		super();
		if(color)
		{
			value = COLORS[color] + value + COLORS.reset;
		}
		this.matrix.setString(value);
	}
}

module.exports = Text;
