const screen = require("#lib/screen/index.js");
const Text = require("#lib/elements/text.js");
const Box = require("#lib/elements/box.js");

const caja = new Box(24, 5, { backgroundColor: "bgYellow", border: "solid" });
caja.fill();
screen.append(caja, 8, 2);

const titulo = new Text("termita demo", { color: "yellow", backgroundColor: "bgBlue" });
screen.append(titulo, 10, 0);

const spinner = new Text("·", "cyan");
caja.append(spinner, 2, 2);

const contador = new Text("frames: 0", "green");
caja.append(contador, 6, 2);

screen.append(new Text("*", "red"), 0, 0);

const SHOWCASE = [
	["solid", "green"],
	["double", "cyan"],
	["rounded", "magenta"],
	["heavy", "yellow"],
	["ascii", "brightWhite"],
	["none", "black"], // div puro: sin marco, solo el fondo
];
SHOWCASE.forEach(([border, color], i) => {
	const c = new Box(11, 3, border === "none" ? { color, backgroundColor: "bgWhite" } : { border, color });
	if(border === "none") c.fill();
	screen.append(c, 2 + i * 12, 9);
	c.append(new Text(border, color), 2, 1);
});

const BORDES = ["solid", "double", "rounded", "heavy", "ascii", "none"];
const mutante = new Box(16, 3, { border: "solid", color: "brightCyan" });
screen.append(mutante, 32, 13);
const mutLabel = new Text("solid", "brightCyan");
mutante.append(mutLabel, 3, 1);

screen.start();

let frame = 0;
setInterval(() => {
	frame++;
	const chars = ["·", "○", "◉", "○"];
	spinner.matrix.reset();
	spinner.matrix.setString(chars[frame % chars.length]);
	contador.matrix.reset();
	contador.matrix.setString(`frames: ${frame}`);
	if(frame % 4 === 0)
	{
		const borde = BORDES[(frame / 4 | 0) % BORDES.length];
		mutante.styles = { border: borde };
		mutLabel.matrix.reset();
		mutLabel.matrix.setString(borde);
	}
	screen.canvas.mark(); // el contador ahora tiene mas digitos: hay que recalcular tramos
	screen.refresh();
}, 300);
