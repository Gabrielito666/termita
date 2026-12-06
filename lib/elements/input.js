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
		this.inputY = this.matrix.height + 2;
	}
	/**
	 * @param {boolean} [password=false]
	 * @returns {Promise<string>}
	 */
	use(password=false)
	{
		const chars = /**@type {string[]} */([]);

		process.stdin.setRawMode(true);
		process.stdin.resume();
		process.stdin.setEncoding('utf8');

		let cursorCurrentX = this.position.x;

		this.matrix.set(this.position.x, this.inputY, "\u2588");
		this.refresh();
		const _this = this;

		return new Promise(resolve => process.stdin.on('data', function onData(char)
		{
    			if (char === '\r' || char === '\n')
			{
				process.stdin.setRawMode(false);
				process.stdin.pause();
				process.stdin.removeListener('data', onData);
				
				resolve(chars.join(""));
			}
			else if (char === '\u0003')
			{ // Ctrl+C
				process.exit();
			}
			else if (char === '\u007f')
			{ // Backspace
				if(chars.length === 0) return;
				chars.pop();
				_this.matrix.remove(cursorCurrentX, _this.inputY);
				cursorCurrentX--;
				_this.matrix.set(cursorCurrentX, _this.inputY, "\u2588");
				_this.refresh();
    			}
			else
			{
				chars.push(char.toString());
				_this.matrix.setString(
					password ? "*█" : char.toString() + "█",
					cursorCurrentX,
					_this.inputY,
				);
				cursorCurrentX++;
				_this.refresh();
			}
		}));
	}
}

module.exports = Input;
