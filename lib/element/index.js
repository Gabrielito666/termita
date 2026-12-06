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
	/**@type {{ x: number; y: number }}*/
	#view_point = { x: 0, y: 0 };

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
		const merged = { ...this.#styles, ...styles };
		for(const key in merged) if(merged[key] === undefined) delete merged[key];
		this.#styles = /**@type {Styles}*/(merged);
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
		if(element.#parent && element.#parent !== this) element.#parent.removeChild(element);
		if(this.#screen) element.__attachScreen(this.#screen);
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
		element.__attachScreen(null);
		element.__attachParent(null);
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
	/**@returns {{ x: number; y: number }}*/
	get view_point(){ return this.#view_point };
	/**
	 * Mueve el punto de vista del elemento: sus hijos se desplazan, su propio contenido no.
	 * @param {number} x
	 * @param {number} y
	 * @returns {void}
	 */
	scrollTo(x, y)
	{
		this.#view_point = { x, y };
		this.__invalidate();
	}
	/**
	 * Rectangulo de recorte propio en coords de screen. Null = no recorta a sus hijos.
	 * @returns {{ x0: number; y0: number; x1: number; y1: number }|null}
	 */
	getClipRect()
	{
		return null;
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
	 * @param {IScreen|null} screen
	 */
	__attachScreen(screen)
	{
		this.#screen = screen;
		this.#children.forEach(child => child.__attachScreen(screen));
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
