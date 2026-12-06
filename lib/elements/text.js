/**
 * @file
 * @description A element with single text
 */

const Element = require("#lib/element/index.js");

/**
 * @import {TColorName, Styles, TextOptions} from "#lib/types/index.d.js"
 */

const ELLIPSIS = "\u2026";

const Text = class extends Element
{
	/**@type {string}*/
	#value = "";
	/**@type {number|null}*/
	#width = null;
	/**@type {"wrap" | "nowrap"}*/
	#textWrap = "nowrap";
	/**@type {"clip" | "ellipsis"}*/
	#textOverflow = "clip";
	/**
	 * @param {string} value
	 * @param {TColorName | TextOptions} [color] color rapido o estilos completos (+layout opcional)
	 */
	constructor(value, color)
	{
		const opts = /**@type {TextOptions}*/(typeof color === "string" ? { color } : color || {});
		const styles = /**@type {Styles}*/({ ...opts });
		delete styles.width;
		delete styles.textWrap;
		delete styles.textOverflow;
		super(styles);

		this.#width = opts.width ?? null;
		this.#textWrap = opts.textWrap || "nowrap";
		this.#textOverflow = opts.textOverflow || "clip";
		this.#value = value;
		this.#render();
	}
	/**
	 * @param {string} value
	 * @returns {void}
	 */
	set(value)
	{
		this.#value = value;
		this.#render();
		this.__invalidate();
	}
	/**@returns {string}*/
	get(){ return this.#value };
	/**@returns {number|null}*/
	get width(){ return this.#width };
	/**
	 * @param {number|null} width
	 * @returns {void}
	 */
	set width(width)
	{
		this.#width = width;
		this.#render();
		this.__invalidate();
	}
	/**
	 * @returns {void}
	 */
	#render()
	{
		this.matrix.reset();
		this.#layout().forEach((line, y) =>
		{
			if(line) this.matrix.setString(line, 0, y);
		});
	}
	/**
	 * @returns {string[]}
	 */
	#layout()
	{
		const lines = this.#value.split("\n");
		if(this.#width === null) return lines;
		if(this.#textWrap === "wrap") return this.#wrapAll(lines);
		return lines.map(line => this.#fitLine(line));
	}
	/**
	 * @param {string} line
	 * @returns {string}
	 */
	#fitLine(line)
	{
		const w = /**@type {number}*/(this.#width);
		if(line.length <= w) return line;
		if(this.#textOverflow === "ellipsis" && w > 0) return line.slice(0, w - 1) + ELLIPSIS;
		return line.slice(0, w);
	}
	/**
	 * Word-wrap greedy: palabras que entran van en la linea; palabra mas larga que el ancho se parte.
	 * @param {string[]} lines
	 * @returns {string[]}
	 */
	#wrapAll(lines)
	{
		const w = /**@type {number}*/(this.#width);
		/**@type {string[]}*/
		const out = [];
		for(const line of lines)
		{
			/**@type {string}*/
			let current = "";
			for(const word of line.split(" "))
			{
				const candidate = current ? current + " " + word : word;
				if(candidate.length <= w)
				{
					current = candidate;
					continue;
				}
				if(current)
				{
					out.push(current);
					current = "";
				}
				let rest = word;
				while(rest.length > w)
				{
					out.push(rest.slice(0, w));
					rest = rest.slice(w);
				}
				current = rest;
			}
			out.push(current);
		}
		return out.filter(l => l.length > 0);
	}
}

module.exports = Text;
