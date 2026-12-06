/**
 * @file
 * @description Class to extends to screen elements
 */

const Matrix = require("#lib/matrix/index.js");

/**
 * @import {IScreen, IElement, IMatrix, Styles} from "#lib/types/index.d.js"
 */

/**
 * @class
 * @implements {IElement}
 */
const Element = class
{
	/**@type {IScreen|null}*/
	#screen;
	/**@type {{ x: number; y: number }}*/
	#position;
	/**@type {IElement | null}*/
	#parent;
	/**@type {Set<IElement>}*/
	#children;
	/**@type {IMatrix}*/
	#matrix;
	/**@type {Styles}*/
	#styles;

	/**
	 * @param {Styles} [styles]
	 */
	constructor(styles = {})
	{
		this.#screen = null;
		this.#parent = null;
		this.#position = { x: 0, y: 0 };
		this.#children = new Set();
		this.#styles = { ...styles };

		this.#matrix = new Matrix();
	}
	/**@returns {IScreen}*/
	get screen()
	{
		if(!this.#screen) throw new Error("[TERMITA ERROR]: Element has no screen attached. Add it with screen.append(element, x, y) before accessing .screen.");
		return this.#screen;

	};
	
	get parent()
	{
		if(!this.#parent) throw new Error("[TERMITA ERROR]: Element has no parent. Root elements (added directly to the screen) have no parent; to attach children use parent.append(element, x, y).");
		return this.#parent;
	};
	get position()
	{
		const _this = this;
		return {
			get x() {
				return _this.#position.x
			},
			get y() {
				return _this.#position.y
			}
		}
	}
	get children(){ return this.#children };
	get matrix(){ return this.#matrix };
	/**@returns {Styles}*/
	get styles(){ return this.#styles }
	/**
	 * Ajusta estilos parciales (se mezclan con los existentes).
	 * @param {Styles} styles
	 */
	set styles(styles)
	{
		this.#styles = { ...this.#styles, ...styles };
		this.__invalidate();
	}
	/**
	 * @param {number} x
	 * @param {number} y
	 */
	move(x, y)
	{
		this.#position.x = x;
		this.#position.y = y;
		this.__invalidate();
	}
	/**
	 * @param {IElement} element
	 * @param {number} x
	 * @param {number} y
	 */
	append(element, x, y)
	{
		element.__attachScreen(this.screen);
		element.__attachParent(this);
		element.move(x, y);
		this.#children.add(element);
		this.__invalidate();
	}
	/**
	 * @param {IElement} element
	 * @returns {void}
	 */
	removeChild(element)
	{
		this.#children.delete(element);
		this.__invalidate();
	}
	remove()
	{
		this.parent.removeChild(this);
	}
	refresh()
	{
		this.__invalidate();
	}
	/**
	 * Marca el canvas y re-renderiza. No-op si el elemento aun no tiene screen.
	 */
	__invalidate()
	{
		if(!this.#screen) return;
		this.#screen.canvas.mark();
		this.#screen.refresh();
	}
	/**
	 * @param {IScreen} screen
	 */
	__attachScreen(screen)
	{
		this.#screen = screen;
	}

	/**
	 * @param {IElement} parent
	 */
	__attachParent(parent)
	{
		this.#parent = parent;
	}

}

module.exports = Element;
