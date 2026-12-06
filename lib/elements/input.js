/**
 * @file
 * @description A element with the user cli input
 */

const Element = require("#lib/element/index.js");

/**
 * @import {Styles} from "#lib/types/index.d.js"
 */

const Input = class extends Element
{
	/**
	 * @param {string} prompt
	 * @param {Styles} [styles]
	 */
	constructor(prompt, styles)
	{
		super(styles);

		this.matrix.setString(prompt);
		/**@type {number}*/
		this.inputY = this.matrix.height + 2;
	}
	/**
	 * @param {boolean} [password=false]
	 * @returns {Promise<string>}
	 */
	use(password=false)
	{
		const chars = /**@type {string[]} */([]);
		/**@type {number}*/
		let cursorCurrentX = this.position.x;
		const _this = this;

		return new Promise(resolve =>
		{
			this.screen.captureKeys(function onKey(info)
			{
				if(info.key === "enter")
				{
					_this.screen.releaseKeys();
					_this.matrix.remove(cursorCurrentX, _this.inputY); // quitar el cursor del render
					_this.refresh();
					resolve(chars.join(""));
				}
				else if(info.key === "ctrl+c")
				{
					_this.screen.releaseKeys();
					process.kill(process.pid, "SIGINT");
				}
				else if(info.key === "backspace")
				{
					if(chars.length === 0) return;
					chars.pop();
					_this.matrix.remove(cursorCurrentX, _this.inputY);
					cursorCurrentX--;
					_this.matrix.set(cursorCurrentX, _this.inputY, "\u2588");
					_this.refresh();
				}
				else
				{
					// teclas de navegacion (up/down/left/right/escape) no son texto
					const text = info.key === "space" ? " " : info.key.length === 1 ? info.key : null;
					if(text === null) return;
					chars.push(text);
					_this.matrix.setString(
						password ? "*\u2588" : text + "\u2588",
						cursorCurrentX,
						_this.inputY,
					);
					cursorCurrentX++;
					_this.refresh();
				}
			});

			this.matrix.set(this.position.x, this.inputY, "\u2588");
			this.refresh();
		});
	}
}

module.exports = Input;
