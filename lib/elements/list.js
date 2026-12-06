/**
 * @file
 * @description List: coleccion de items navegables. use() captura el teclado y resuelve con el texto elegido.
 */

const Element = require("#lib/element/index.js");
const Box = require("#lib/elements/box.js");
const Text = require("#lib/elements/text.js");

/**
 * @import {ListOptions, Styles} from "#lib/types/index.d.js"
 */

const STYLE_KEYS = ["color", "backgroundColor", "fontWeight", "fontStyle", "textDecoration"];

/**
 * @param {ListOptions} opts
 * @returns {Styles}
 */
const pickStyles = function(opts)
{
	const styles = /**@type {Styles}*/({});
	for(const key of STYLE_KEYS) styles[key] = opts[key];
	return styles;
}

const DELTA_KEYS = ["color", "backgroundColor", "fontWeight", "fontStyle"];

const List = class extends Element
{
	/**@type {Array<{ box: Box, label: Text, text: string }>}*/
	#items = [];
	/**@type {number}*/
	#selected = 0;
	/**@type {ListOptions}*/
	#opts = {};
	/**
	 * @param {number} width
	 * @param {string[]} items
	 * @param {ListOptions} [opts]
	 */
	constructor(width, items, opts = {})
	{
		super(pickStyles(opts));

		this.#opts = { ...opts };
		this.width = width;

		items.forEach((text, i) =>
		{
			const box = new Box(width, 1, { border: "none" });
			box.fillRow(0);
			const label = new Text("");
			box.append(label, 1, 0);
			this.append(box, 0, i);
			this.#items.push({ box, label, text });
		});
		this.#renderSelection();
	}
	get selected(){ return this.#selected };
	get length(){ return this.#items.length };
	/**@returns {ListOptions}*/
	get options(){ return { ...this.#opts } };
	/**
	 * @param {number} index
	 * @returns {string}
	 */
	itemAt(index)
	{
		return this.#items[index].text;
	}
	/**
	 * @param {number} delta
	 * @returns {boolean}
	 */
	select(delta)
	{
		const next = Math.max(0, Math.min(this.#items.length - 1, this.#selected + delta));
		if(next === this.#selected) return false;
		this.#selected = next;
		this.#renderSelection();
		this.#scrollIntoView();
		return true;
	}
	/**
	 * @param {ListOptions} opts
	 * @returns {void}
	 */
	setOptions(opts)
	{
		const merged = { ...this.#opts, ...opts };
		for(const key in merged) if(merged[key] === null) delete merged[key];
		this.#opts = /**@type {ListOptions}*/(merged);
		this.styles = pickStyles(this.#opts);
		this.#renderSelection();
	}
	/**
	 * Pregunta modal: captura el teclado (up/down/j/k mueven, enter elige, escape cancela).
	 * @returns {Promise<string|null>} null si se cancelo con escape
	 */
	use()
	{
		const _this = this;
		return new Promise(resolve =>
		{
			this.screen.captureKeys(function onKey(info)
			{
				if(info.key === "down" || info.key === "j") _this.select(1);
				else if(info.key === "up" || info.key === "k") _this.select(-1);
				else if(info.key === "enter")
				{
					_this.screen.releaseKeys();
					resolve(_this.#items[_this.#selected].text);
				}
				else if(info.key === "escape")
				{
					_this.screen.releaseKeys();
					resolve(null);
				}
				else if(info.key === "ctrl+c")
				{
					_this.screen.releaseKeys();
					process.kill(process.pid, "SIGINT");
				}
			});
		});
	}
	/**
	 * El unico default es selectedBolder: bold + color brillante, sin tocar lo que el usuario declaro.
	 * @returns {Styles}
	 */
	#selectedDelta()
	{
		const o = this.#opts;
		/**@type {Styles}*/
		const delta = {};
		if(o.selectedBgColor !== undefined) delta.backgroundColor = o.selectedBgColor;
		if(o.selectedColor !== undefined) delta.color = o.selectedColor;
		if(o.selectedFontWeight !== undefined) delta.fontWeight = o.selectedFontWeight;
		if(o.selectedFontStyle !== undefined) delta.fontStyle = o.selectedFontStyle;
		if(o.selectedBolder !== false)
		{
			if(delta.fontWeight === undefined) delta.fontWeight = "bold";
			if(delta.color === undefined) delta.color = "brightWhite";
		}
		return delta;
	}
	/**
	 * @returns {void}
	 */
	#renderSelection()
	{
		const delta = this.#selectedDelta();
		const clear = /**@type {Styles}*/({});
		for(const key of DELTA_KEYS) clear[key] = undefined;

		const marker = this.#opts.selectedChar || "";
		this.#items.forEach(({ box, label, text }, i) =>
		{
			const on = i === this.#selected;
			box.styles = on ? { ...clear, ...delta } : clear;
			label.set((on ? marker : " ".repeat(marker.length)) + text);
		});
	}
	/**
	 * Claves de seleccion de un item con el delta elegido; las demas los hereda del list.
	 * @param {number} index
	 * @returns {Styles}
	 */
	itemStyle(index)
	{
		return index === this.#selected ? this.#selectedDelta() : {};
	}
	/**
	 * Ajusta el view_point del padre para que la opcion seleccionada quede a la vista.
	 * @returns {void}
	 */
	#scrollIntoView()
	{
		/**@type {any}*/
		let parent = null;
		try { parent = this.parent; } catch { return; }
		if(!parent || typeof parent.height !== "number") return;
		const visible = Math.max(1, parent.height - (parent.styles.border ? 2 : 0));
		const i = this.#selected;
		const vp = parent.view_point;
		if(i < vp.y) parent.scrollTo(vp.x, i);
		else if(i > vp.y + visible - 1) parent.scrollTo(vp.x, i - visible + 1);
	}
}

module.exports = List;
