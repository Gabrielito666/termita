/**
 * @file
 * @description box element
 */

/**
 * @import {TElement} from "#lib/element/index.js"
 */
const ScreenElement = require("#lib/element/index.js");
	
const Box = class extends ScreenElement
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

		/**@type {Set<TElement>}*/
		this.components = new Set();
	}
	/**
	 * @param {TElement} element
	 * @param {number} x
	 * @param {number} y
	 */
	append(element, x, y)
	{
		element.inScreen = true;
		element.position.x = x;
		element.position.y = y;
		this.components.add(element);
		this.refresh();
	}
	/**
	 * @param {TElement} element
	 * @returns {void}
	 */
	removeChild(element)
	{
		this.components.delete(element);
		element.inScreen = false;
		this.refresh()
	}
	refresh()
	{
		this.matrix.reset();
		this.components.forEach(c =>
		{
			this.matrix.overlap(c.matrix, c.position.x, c.position.y);
		});

		this.screen.refresh();
	}
}

module.exports = Box;
