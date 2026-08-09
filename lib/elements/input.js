/**
 * @file
 * @description A element with the user cli input
 */

const ScreenElement = require("#lib/cli/screen-element/index.js");

const Input = class extends ScreenElement
{
	/**
	 * @param {string} prompt
	 */
	constructor(prompt)
	{
		super();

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

		this.matrix.set(this.position.x, this.inputY, "█");
		this.screen.refresh();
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
				_this.matrix.set(cursorCurrentX, _this.inputY, "█");
				_this.screen.refresh();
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
				_this.screen.refresh();
			}
		}));
	}
}

module.exports = Input;
