/**
 * @file
 * @description The main class to manage elements in screen
 */

/**
 * @import {IScreen} from "#lib/types/index.d.js"
 */

const Element = require("#lib/element/index.js");
const Canvas = require("#lib/canvas/index.js");

/**
 * @class
 * @implements {IScreen}
 */
const Screen = class extends Element
{
	/**@type {boolean}*/
	#running;
	/**@type {Canvas}*/
	#canvas;
	/**@type {Map<string, Set<(info: { key: string, raw: string })=>any>>}*/
	#handlers = new Map();
	/**@type {Array<(info: { key: string, raw: string })=>any>}*/
	#captures = [];
	/**@type {((data: string)=>void)|null}*/
	#keyListener = null;
	constructor()
	{
		super();
		this.__attachScreen(this);
		this.#canvas = new Canvas(this);
		this.#running = false;

		process.stdout.on("resize", () =>
		{
			this.#canvas.resize();
			if(this.#running) this.refresh();
		});
		process.on("exit", () =>
		{
			if(this.#running) this.stop();
		});
		process.on("SIGINT", () => process.exit()); // Ctrl+C
	}
	get canvas(){ return this.#canvas };
	get parent()
	{
		throw new Error("[TERMITA ERROR]: Screen is the root element and cannot have a parent.");
		return this;
	}
	start()
	{
		if(this.#running) return void 0;
		this.#running = true;
		process.stdout.write("\x1b[?25l"); // ocultar cursor
		this.refresh();
	}
	stop()
	{
		if(!this.#running) return void 0;
		this.#running = false;
		this.#captures = [];
		if(this.#keyListener)
		{
			process.stdin.removeListener("data", this.#keyListener);
			this.#keyListener = null;
			process.stdin.setRawMode?.(false);
			process.stdin.pause();
		}
		process.stdout.write("\x1b[H"); // cursor a inicio
		process.stdout.write("\x1b[2J"); // limpiar
		process.stdout.write("\x1b[?25h"); // mostrar cursor de nuevo
	}
	#listenStdin()
	{
		if(this.#keyListener) return;
		this.#keyListener = (chunk) =>
		{
			// stdin entrega Buffer: cada tecla se procesa aparte, las secuencias ESC enteras
			const data = String(chunk);
			const strokes = [];
			for(let i = 0; i < data.length; i++)
			{
				if(data[i] === "\x1b")
				{
					const m = /^\x1b\[[0-9;]*[A-Za-z~]/.exec(data.slice(i));
					if(m)
					{
						strokes.push(m[0]);
						i += m[0].length - 1;
						continue;
					}
					strokes.push("\x1b");
					continue;
				}
				strokes.push(data[i]);
			}
			for(const raw of strokes)
			{
				const info = { key: Screen.#decodeKey(raw), raw };
				const captor = this.#captures[this.#captures.length - 1];
				if(captor)
				{
					captor(info);
					continue;
				}
				const subs = this.#handlers.get(info.key);
				if(subs?.size) subs.forEach(fn => fn(info));
				// raw mode traga el SIGINT del terminal: si nadie reclama ctrl+c, se relanza
				else if(info.key === "ctrl+c") process.kill(process.pid, "SIGINT");
			}
		};
		process.stdin.setRawMode?.(true);
		process.stdin.setEncoding("utf8");
		process.stdin.resume();
		process.stdin.on("data", this.#keyListener);
	}
	/**
	 * Suscribe handler a una o varias teclas: "a", "enter", "up", etc.
	 * Silenciadas mientras exista una captura activa.
	 * @param {string|string[]} keys
	 * @param {(info: { key: string, raw: string })=>any} handler
	 * @returns {void}
	 */
	onKey(keys, handler)
	{
		this.#listenStdin();
		[keys].flat().forEach(key =>
		{
			if(!this.#handlers.has(key)) this.#handlers.set(key, new Set());
			this.#handlers.get(key).add(handler);
		});
	}
	/**
	 * Modo modal: el capturador ve todas las teclas y los handlers globales se silenciaban.
	 * Apilable (modal sobre modal). Liberar con releaseKeys().
	 * @param {(info: { key: string, raw: string })=>any} handler
	 * @returns {void}
	 */
	captureKeys(handler)
	{
		this.#listenStdin();
		this.#captures.push(handler);
	}
	/**
	 * @returns {void}
	 */
	releaseKeys()
	{
		this.#captures.pop();
	}
	/**
	 * @param {string} data
	 * @returns {string}
	 */
	static #decodeKey(data)
	{
		const arrows = { A: "up", B: "down", C: "right", D: "left" };
		if(data === "\x1b") return "escape";
		const arrow = /^\x1b\[([ABCD])$/.exec(data);
		if(arrow) return arrows[arrow[1]];
		const named = { "\r": "enter", "\n": "enter", "\t": "tab", " ": "space", "\x1b[3~": "delete", "\x03": "ctrl+c", "\x7f": "backspace", "\b": "backspace" };
		return named[data] || data.toLowerCase();
	}
	refresh()
	{
		process.stdout.write("\x1b[H"); // cursor a (0,0)
		process.stdout.write(this.#canvas.getString());
	}
}

module.exports = new Screen();
