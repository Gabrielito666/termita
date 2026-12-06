/**
 * @file
 * @description Canvas to global calcs. Compone el arbol de elementos en filas de tramos (pieces)
 */

/**
 * @import {IScreen, IElement, Styles} from "#lib/types/index.d.js"
 */

const COLORS = require("#lib/colors/index.js");

/**
 * @typedef {{
 *	element_source: IElement;
 *	start: number;
 *	length: number;
 *	element_origin: { x: number; y: number };
 *	inherited: Styles;
 * }} ICanvasPiece
 * @typedef {{
 *	readonly pieces: Array<ICanvasPiece>;
 *	insert(x: number, piece: ICanvasPiece): void;
 *	reset(): void;
 * }} ICanvasRow
 */

/**
 * @param {Styles} styles
 * @returns {string}
 */
const stylesToAnsi = function(styles)
{
	const parts = [];
	if(styles.fontWeight === "bold") parts.push(COLORS.bold);
	if(styles.fontWeight === "dim") parts.push(COLORS.dim);
	if(styles.fontStyle === "italic") parts.push(COLORS.italic);
	if(styles.textDecoration === "underline") parts.push(COLORS.underline);
	if(styles.textDecoration === "line-through") parts.push(COLORS.strikethrough);
	if(styles.color) parts.push(COLORS[styles.color]);
	if(styles.backgroundColor) parts.push(COLORS[styles.backgroundColor]);
	return parts.join("");
}

/**
 * Interseccion de dos rects de clip (el clip de un hijo nunca amplía al del padre).
 * @param {{ x0: number; y0: number; x1: number; y1: number }} a
 * @param {{ x0: number; y0: number; x1: number; y1: number }} b
 * @returns {{ x0: number; y0: number; x1: number; y1: number }}
 */
const clipIntersection = function(a, b)
{
	return {
		x0: Math.max(a.x0, b.x0),
		y0: Math.max(a.y0, b.y0),
		x1: Math.min(a.x1, b.x1),
		y1: Math.min(a.y1, b.y1),
	};
}

/**
 * @class
 * @implements {ICanvasPiece}
 */
const CanvasPiece = class
{
	/**
	 * @param {IElement} element_source
	 * @param {number} start columna absoluta donde comienza el tramo en esta fila
	 * @param {number} length
	 * @param {{ x: number; y: number }} element_origin origen absoluto de la matrix del elemento
	 * @param {Styles} inherited estilos heredados del padre
	 */
	constructor(element_source, start, length, element_origin, inherited)
	{
		this.element_source = element_source;
		this.start = start;
		this.length = length;
		this.element_origin = element_origin;
		this.inherited = inherited;
	}
}

/**
 * @class
 * @implements {ICanvasRow}
 */
const CanvasRow = class
{
	/**@type {number}*/
	#width;
	/**@type {Array<ICanvasPiece|null>}*/
	#painted;
	/**@type {Array<ICanvasPiece>|null}*/
	#pieces = null;
	/**
	 * @param {number} width
	 */
	constructor(width)
	{
		this.#width = width;
		this.#painted = new Array(width).fill(null);
	}
	/**@returns {Array<ICanvasPiece>}*/
	get pieces()
	{
		if(!this.#pieces) this.#pieces = this.#compress();
		return this.#pieces;
	}
	/**
	 * Pinta el piece sobre [x, x + length). Lo ultimo pintado gana: el z-order se controla por orden de pintado.
	 * @param {number} x
	 * @param {ICanvasPiece} piece
	 * @returns {void}
	 */
	insert(x, piece)
	{
		const start = Math.max(0, x);
		const end = Math.min(this.#width, x + piece.length);
		for(let i = start; i < end; i++)
		{
			this.#painted[i] = piece;
		}
		this.#pieces = null;
	}
	/**
	 * @returns {void}
	 */
	reset()
	{
		this.#painted.fill(null);
		this.#pieces = null;
	}
	/**
	 * Run length encoding del array pintado. Dos celdas se fusionan solo si apuntan al mismo objeto piece.
	 * El offset de lectura se calcula contra element_origin, asi que el start memorizado aca es la
	 * columna real de pantalla (incluso para tramos cortados por el borde izquierdo).
	 * @returns {Array<ICanvasPiece>}
	 */
	#compress()
	{
		/**@type {ICanvasPiece[]}*/
		const pieces = [];
		/**@type {ICanvasPiece|null}*/
		let source = null;
		/**@type {ICanvasPiece|null}*/
		let current = null;
		for(let x = 0; x < this.#width; x++)
		{
			const ref = this.#painted[x];
			if(!ref || ref !== source)
			{
				source = ref;
				current = ref ? new CanvasPiece(ref.element_source, x, 1, ref.element_origin, ref.inherited) : null;
				if(current) pieces.push(current);
				continue;
			}
			/**@type {ICanvasPiece}*/(current).length++;
		}
		return pieces;
	}
}

/**
 * @class
 */
const Canvas = class
{
	/**@type {IScreen}*/
	#screen;
	/**@type {CanvasRow[]}*/
	#rows = [];
	/**@type {number}*/
	#width = 0;
	/**@type {number}*/
	#height = 0;
	/**@type {boolean}*/
	#dirty = true;
	/**
	 * @param {IScreen} screen
	 */
	constructor(screen)
	{
		this.#screen = screen;
		this.resize();
	}
	get width(){ return this.#width }
	get height(){ return this.#height }
	/**
	 * Reconstruye las filas al tamano de la viewport. Llamar en resize() de la terminal.
	 * @returns {void}
	 */
	resize()
	{
		this.#width = process.stdout.columns || 80;
		this.#height = process.stdout.rows || 24;
		this.#rows = Array.from({ length: this.#height }, () => new CanvasRow(this.#width));
		this.#dirty = true;
	}
	/**
	 * Marca estructura cambiada (move/append/removeChild) o contenido que agrando la matrix.
	 * El recalc real es perezoso en getString().
	 * @returns {void}
	 */
	mark()
	{
		this.#dirty = true;
	}
	/**
	 * @returns {void}
	 */
	recalc()
	{
		this.#rows.forEach(row => row.reset());
		this.#paint(this.#screen, { x: 0, y: 0 }, {});
		this.#dirty = false;
	}
	/**
	 * Composicion final: string de pantalla listo para escribir en stdout.
	 * Si hay cambios estructurales marca la diferencia: recalc corre solo cuando hace falta.
	 * @returns {string}
	 */
	getString()
	{
		if(this.#dirty) this.recalc();
		const lines = [];
		/**@type {string}*/
		let active = "";
		for(let y = 0; y < this.#height; y++)
		{
			let line = "";
			let cursor = 0;
			for(const piece of this.#rows[y].pieces)
			{
				if(piece.start > cursor)
				{
					if(active)
					{
						line += COLORS.reset;
						active = "";
					}
					line += " ".repeat(piece.start - cursor);
				}
				const ansi = stylesToAnsi({ ...piece.inherited, ...piece.element_source.styles });
				if(ansi !== active)
				{
					line += COLORS.reset + ansi;
					active = ansi;
				}
				const matrix_y = y - piece.element_origin.y;
				const matrix_x = piece.start - piece.element_origin.x;
				for(let i = 0; i < piece.length; i++)
				{
					line += piece.element_source.matrix.get(matrix_x + i, matrix_y) || " ";
				}
				cursor = piece.start + piece.length;
			}
			if(cursor < this.#width)
			{
				if(active)
				{
					line += COLORS.reset;
					active = "";
				}
				line += " ".repeat(this.#width - cursor);
			}
			if(active)
			{
				line += COLORS.reset;
				active = "";
			}
			lines.push(line);
		}
		return lines.join("\n");
	}
	/**
	 * Pinta las runs no vacias de un elemento y luego desciende a sus hijos.
	 * Padre antes que hijos, hermanos en orden de llegada (el ultimo queda arriba).
	 * @param {IElement} element
	 * @param {{ x: number; y: number }} origin
	 * @param {Styles} inherited
	 * @param {{ x0: number; y0: number; x1: number; y1: number }|null} [clip]
	 */
	#paint(element, origin, inherited, clip = null)
	{
		const computed = { ...inherited, ...element.styles };
		const matrix = element.matrix;
		const x0 = clip ? Math.max(0, clip.x0) : 0;
		const x1 = clip ? Math.min(this.#width, clip.x1) : this.#width;
		for(let y = 0; y < matrix.height; y++)
		{
			const abs_y = origin.y + y;
			if(abs_y < 0 || abs_y >= this.#height) continue;
			if(clip && (abs_y < clip.y0 || abs_y >= clip.y1)) continue;
			const row = this.#rows[abs_y];

			/**@type {ICanvasPiece|null}*/
			let run = null;
			for(let x = 0; x <= matrix.width; x++)
			{
				const filled = x < matrix.width && matrix.get(x, y) !== null;
				if(filled)
				{
					if(run) run.length++;
					else run = new CanvasPiece(element, origin.x + x, 1, origin, inherited);
				}
				else if(run)
				{
					const start = Math.max(run.start, x0);
					const end = Math.min(run.start + run.length, x1);
					if(start < end)
					{
						run = new CanvasPiece(element, start, end - start, origin, inherited);
						row.insert(start, run);
					}
					run = null;
				}
			}
		}
		const own = element.getClipRect(origin);
		const inner = own ? (clip ? clipIntersection(clip, own) : own) : clip;
		element.children.forEach(child =>
		{
			this.#paint(child,
				{
					// el view_point admite fracciones y negativos: la grilla se cuantiza aca, no en scrollTo
					x: Math.floor(origin.x + child.position.x - element.view_point.x),
					y: Math.floor(origin.y + child.position.y - element.view_point.y),
				},
				computed,
				inner);
		});
	}
}

module.exports = Canvas;
