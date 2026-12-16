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
	/**@type {string}*/
	#value = "";
	/**@type {"normal"|"password"|"hidden-password"}*/
	#type = "normal";
	/**@type {boolean}*/
	#capturing = false;
	/**@type {number}*/
	#cursor = 0;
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
	 * @returns {string}
	 */
	get value()
	{
		return this.#value;
	}
	/**
	 * @param {string} value
	 */
	set value(value)
	{
		this.#value = String(value);
		this.#draw();
	}
	/**
	 * @returns {"normal"|"password"|"hidden-password"}
	 */
	get type()
	{
		return this.#type;
	}
	/**
	 * @param {"normal"|"password"|"hidden-password"} type
	 */
	set type(type)
	{
		if(!["normal", "password", "hidden-password"].includes(type))
			throw new Error(`[TERMITA ERROR]: Invalid input type "${type}". Use "normal", "password" or "hidden-password".`);
		this.#type = type;
		this.#draw();
	}
	#draw()
	{
		const x0 = this.position.x;
		for(let x = x0; this.matrix.get(x, this.inputY) !== null; x++)
			this.matrix.remove(x, this.inputY);

		const visible =
			this.#type === "normal" ? this.#value :
				this.#type === "password" ? "*".repeat(this.#value.length) : "";
		const row =
			this.#capturing ? visible.slice(0, this.#cursor) + "\u2588" + visible.slice(this.#cursor + 1) : visible;
		this.matrix.setString(row, x0, this.inputY);
		this.refresh();
	}
	/**
	 * @returns {Promise<string>}
	 */
	use()
	{
		const _this = this;

		return new Promise(resolve =>
		{
			_this.#capturing = true;
			_this.#cursor = _this.#value.length;
			_this.#draw();

			this.screen.captureKeys(function onKey(info)
			{
				if(info.key === "enter")
				{
					_this.screen.releaseKeys();
					_this.#capturing = false;
					_this.#draw();
					resolve(_this.#value);
				}
				else if(info.key === "ctrl+c")
				{
					_this.screen.releaseKeys();
					process.kill(process.pid, "SIGINT");
				}
				else if(info.key === "left")
				{
					if(_this.#cursor === 0) return;
					_this.#cursor--;
					_this.#draw();
				}
				else if(info.key === "right")
				{
					if(_this.#cursor === _this.#value.length) return;
					_this.#cursor++;
					_this.#draw();
				}
				else if(info.key === "backspace")
				{
					if(_this.#cursor === 0) return;
					_this.#value = _this.#value.slice(0, _this.#cursor - 1) + _this.#value.slice(_this.#cursor);
					_this.#cursor--;
					_this.#draw();
				}
				else if(info.key === "delete")
				{
					if(_this.#cursor === _this.#value.length) return;
					_this.#value = _this.#value.slice(0, _this.#cursor) + _this.#value.slice(_this.#cursor + 1);
					_this.#draw();
				}
				else
				{
					const text = info.key === "space" ? " " : info.key.length === 1 ? info.key : null;
					if(text === null) return;
					_this.#value = _this.#value.slice(0, _this.#cursor) + text + _this.#value.slice(_this.#cursor);
					_this.#cursor++;
					_this.#draw();
				}
			});
		});
	}
}

module.exports = Input;
