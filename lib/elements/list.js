/**
 * @file
 * @description List: coleccion de items navegables con k/j. Cada item es un Box sin borde con un Text.
 */

/**
 * @import {IElement} from "#lib/types/index.d.js"
 */
const Element = require("#lib/element/index.js");
const Box = require("#lib/elements/box.js");
const Text = require("#lib/elements/text.js");

/**
 * @typedef {{ text: string, active?: boolean }} ListItem
 */

const List = class extends Element
{
	/**@type {Array<{ box: Box, label: Text }>}*/
	#items = [];
	/**@type {number}*/
	#selected = 0;
	/**@type {(index: number, text: string)=>void}*/
	#onSelect;
	/**
	 * @param {number} width
	 * @param {Array<{ text: string }>} items
	 * @param {(index: number, text: string)=>void} [onSelect]
	 */
	constructor(width, items, onSelect)
	{
		super();

		this.width = width;
		this.#onSelect = onSelect || (() => {});

		items.forEach((item, i) =>
		{
			const box = new Box(width, 1, { border: "none" });
			box.fillRow(0);
			const label = new Text("", "white");
			box.append(label, 1, 0);
			this.append(box, 0, i);
			this.#items.push({ box, label, text: item.text });
		});
		this.#renderSelection();
	}
	get selected(){ return this.#selected };
	/**
	 * Mueve la seleccion (clamp a los extremos). Retorna false si no se movio.
	 * @param {number} delta
	 * @returns {boolean}
	 */
	select(delta)
	{
		const next = Math.max(0, Math.min(this.#items.length - 1, this.#selected + delta));
		if(next === this.#selected) return false;
		this.#selected = next;
		this.#renderSelection();
		this.#onSelect(next, this.#items[next].text);
		return true;
	}
	/**
	 * @returns {void}
	 */
	#renderSelection()
	{
		this.#items.forEach(({ box, label, text }, i) =>
		{
			const on = i === this.#selected;
			box.styles = { backgroundColor: on ? "bgBlue" : "bgBlack" };
			label.styles = { color: on ? "brightWhite" : "white" };
			label.matrix.reset();
			label.matrix.setString((on ? ">" : " ") + text);
		});
	}
}

module.exports = List;
