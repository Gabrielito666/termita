/**
 * @file
 * @description A class to manage the element geometry
 */

//	col1	col2	col3
//row1				|
//row2				|
//row3				|
//row4				|
//------------------------------+--x
//				|
//				y

const Matrix = class
{
	/**@type {Record<number, Record<number, string>>}*/
	#values = {};
	constructor()
	{
		this.#values = {};
	}
	get width()
	{
		let max = 0;
		Object.values(this.#values).forEach(row =>
		{
			const maxX = Math.max(...Object.keys(row).map(Number));
			if(maxX > max) max = maxX;
		});
		return max + 1; // +1 porque x es índice base 0
	}

	get height()
	{
		if(!Object.keys(this.#values).length) return 0;
		const maxY = Math.max(...Object.keys(this.#values).map(Number));
		return maxY + 1; // +1 porque y es índice base 0
	}
	/**
	 * @param {number} x
	 * @param {number} y
	 * @param {string} char
	 */
	set(x, y, char)
	{
		if(!this.#values[y]) this.#values[y] = {};
		this.#values[y][x] = char;
	}
	/**
	 * @param {number} x
	 * @param {number} y
	 * @returns {string|null}
	 */
	get(x, y)
	{
		if(this.#values[y] && this.#values[y][x]) return this.#values[y][x];
		return null;
	}
	/**
	 * @param {number} x
	 * @param {number} y
	 */
	remove(x, y)
	{
		if(!this.#values[y]) return;

		delete this.#values[y][x];

		if(Object.keys(this.#values[y]).length === 0)
		{
			delete this.#values[y];
		}
	}
	/**
	 * @returns {void}
	 */
	reset()
	{
		this.#values = {};
	}
	/**
	 * @param {(x:number, y:number, char:string)=>void} cb
	 * @returns {void}
	 */
	forEachChar(cb)
	{
		Object.keys(this.#values).forEach(string_y =>
		{
			const y = Number(string_y);
			Object.keys(this.#values[y]).forEach(string_x =>
			{
				const x = Number(string_x);
				cb(x, y, this.#values[y][x]);
			});
		})
	}
	/**
	 * @param {string} str
	 * @param {number} x
	 * @param {number} y
	 */
	setString(str, x=0, y=0)
	{
		const lines = str.split("\n");
		const maxWidth = lines.reduce((acc, line) => Math.max(acc, line.length), 0);

		lines.forEach((line, lineIndex) =>
		{
			for(let charIndex = 0; charIndex < maxWidth; charIndex++)
			{
				if(line[charIndex])this.set(charIndex+x, lineIndex+y, line[charIndex]);
			}
		});

	}
	/**
	 * @param {Matrix} childMatrix
	 * @param {number} [x=0]
	 * @param {number} [y=0]
	 */
	overlap(childMatrix, x=0, y=0)
	{
		childMatrix.forEachChar((child_x, child_y, char) =>
		{
			this.set(x + child_x, y + child_y, char);
		});
	}
};

module.exports = Matrix;
