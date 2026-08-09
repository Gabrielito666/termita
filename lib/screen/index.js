/**
 * @file
 * @description The main class to manage elements in screen
 */

/**
 * @import {IScreen} from "#lib/types/index.d.js"
 */

const Element = require("#lib/element/index.js");

/**
 * @class
 * @implements {IScreen}
 */
const Screen = class extends Element
{
	/**@type {boolean}*/
	#running;
	constructor()
	{
		super();
		this.__attachScreen(this);
		this.#running = false;

		process.on("exit", () =>
		{
			if(this.#running) this.stop();
		});
		process.on("SIGINT", () => process.exit()); // Ctrl+C
	}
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
		super.refresh();
		/**@type {string[]}*/
		const allChars = [];

		for(let y = 0; y < process.stdout.rows; y++)
		{
			for(let x = 0; x < process.stdout.columns; x++)
			{
				allChars.push(this.matrix.get(x, y) || " ");
			}
			if(y < process.stdout.rows -1) allChars.push("\n");
		}
		process.stdout.write("\x1b[H") // cursor a (0,0)
		process.stdout.write("\x1b[2J"); // limpiar toda la pantalla
		process.stdout.write(allChars.join(""));
	}
}

module.exports = new Screen();
