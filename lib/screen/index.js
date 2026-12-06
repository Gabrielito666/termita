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
		process.stdout.write("\x1b[H"); // cursor a inicio
		process.stdout.write("\x1b[2J"); // limpiar
		process.stdout.write("\x1b[?25h"); // mostrar cursor de nuevo
	}
	refresh()
	{
		process.stdout.write("\x1b[H"); // cursor a (0,0)
		process.stdout.write(this.#canvas.getString());
	}
}

module.exports = new Screen();
