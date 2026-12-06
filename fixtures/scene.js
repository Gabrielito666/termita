const screen = require("#lib/screen/index.js");
const Text = require("#lib/elements/text.js");
const Box = require("#lib/elements/box.js");
const List = require("#lib/elements/list.js");

const caja = new Box(24, 5, { backgroundColor: "bgYellow", border: "solid" });
caja.fill();
screen.append(caja, 8, 2);

const titulo = new Text("termita demo", { color: "yellow", backgroundColor: "bgBlue", fontWeight: "bold" });
screen.append(titulo, 10, 0);

const spinner = new Text("·", "cyan");
caja.append(spinner, 2, 2);

const contador = new Text("frames: 0", "green");
caja.append(contador, 6, 2);

screen.append(new Text("*", "red"), 0, 0);

// demo de layout de Text: wrap y ellipsis (sin desborde posible)
const cajaWrap = new Box(22, 7, { border: "rounded", color: "brightMagenta" });
screen.append(cajaWrap, 33, 1);
cajaWrap.append(new Text("textWrap: wrap", "brightMagenta"), 1, 1);
cajaWrap.append(new Text("este parrafo se envuelve solo y jamas pasa del ancho de su caja", { width: 20, textWrap: "wrap" }), 1, 2);

const cajaEll = new Box(22, 4, { border: "double", color: "brightGreen" });
screen.append(cajaEll, 56, 1);
cajaEll.append(new Text("overflow: ellipsis", "brightGreen"), 1, 1);
cajaEll.append(new Text("este texto es demasiado largo para este espacio", { width: 20, textOverflow: "ellipsis" }), 1, 2);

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

// caja scrolleable con una List adentro: los items desbordan hacia abajo (se ve el recorte)
const scrollBox = new Box(26, 7, { border: "solid", color: "brightRed" });
screen.append(scrollBox, 2, 15);

const status = new Text("ok", "brightYellow");
screen.append(status, 30, 22);

const ITEMS = [
	"compilar",
	"testear",
	"deployar",
	"limpiar cache",
	"reboot server",
	"este item cuelga y hay que scrollear a la derecha para leerlo entero",
];
// los items miden el texto mas largo: asi el scroll horizontal tiene contenido real que revelar
const list = new List(Math.max(...ITEMS.map(t => t.length)) + 3, ITEMS, {
	backgroundColor: "bgBlack",
	color: "white",
	selectedBgColor: "bgBlue",
	selectedChar: ">",
});
scrollBox.append(list, 1, 1);

// scrollBox = caja CON limites: el tope vive en el handler, no en scrollTo
const INNER_W = scrollBox.width - 2;
const INNER_H = scrollBox.height - 2;
const MAX_X = Math.max(0, list.width - INNER_W);
const MAX_Y = Math.max(0, ITEMS.length - INNER_H);
const sbStatus = new Text(`sb vp 0,0`, "brightRed");
screen.append(sbStatus, 2, 14);
const showSb = () =>
{
	sbStatus.matrix.reset();
	sbStatus.matrix.setString(`sb vp ${scrollBox.view_point.x},${scrollBox.view_point.y} max ${MAX_X},${MAX_Y}`);
	sbStatus.refresh();
};

screen.onKey(["j", "k"], ({ key }) =>
{
	list.select(key === "j" ? 1 : -1);   // scrollIntoView vive ahora adentro de la List
	status.matrix.reset();
	status.matrix.setString(`sel: ${list.selected} -> ${ITEMS[list.selected].slice(0, 30)}`);
	status.refresh();
	showSb();
});
screen.onKey(["up", "down", "left", "right", "h", "l"], ({ key }) =>
{
	// caja CON limites: el tope (0 y MAX) vive en el handler, no en scrollTo
	const p = scrollBox.view_point;
	const dx = key === "left" || key === "h" ? -1 : key === "right" || key === "l" ? 1 : 0;
	const dy = key === "up" ? -1 : key === "down" ? 1 : 0;
	scrollBox.scrollTo(Math.max(0, Math.min(MAX_X, p.x + dx)), Math.max(0, Math.min(MAX_Y, p.y + dy)));
	showSb();
});

// caja de scroll LIBRE: sin ningun tope (negativos incluidos). El mapa tiene reglas para que
// cada celda de movimiento sea visible. wasd = 1 celda, x/z = 0.5 (la fraccion se ve en el
// status, el mapa avanza cuantizado de a una)
const libre = new Box(18, 8, { border: "rounded", color: "brightYellow" });
screen.append(libre, 50, 14);

const mundo = new Box(40, 24, { border: "double", color: "white" });
for(let y = 1; y < 23; y++)
{
	mundo.append(new Text(`y${String(y).padStart(2, "0")} ···· linea del mapa numero ${y}`, y % 4 === 0 ? "brightCyan" : "brightWhite"), 1, y);
}
mundo.append(new Text("borde OESTE del mundo", "brightGreen"), 1, 0);
mundo.append(new Text("<<< borde ESTE", "brightRed"), 24, 12);
libre.append(mundo, 0, 0);

const libreStatus = new Text("wasd|xz vp 0,0", "brightYellow");
screen.append(libreStatus, 50, 13);
screen.onKey(["w", "a", "s", "d", "x", "z"], ({ key }) =>
{
	// caja LIBRE: sin ningun tope, negativos incluidos
	const p = libre.view_point;
	const step = { w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], x: [0.5, 0.5], z: [-0.5, -0.5] }[key];
	libre.scrollTo(p.x + step[0], p.y + step[1]);
	libreStatus.matrix.reset();
	libreStatus.matrix.setString(`wasd|xz vp ${libre.view_point.x},${libre.view_point.y}`);
	libreStatus.refresh();
});

screen.start();

let frame = 0;
setInterval(() => {
	frame++;
	const chars = ["·", "○", "◉", "○"];
	spinner.set(chars[frame % chars.length]);
	contador.set(`frames: ${frame}`);
	if(frame % 4 === 0)
	{
		const borde = BORDES[(frame / 4 | 0) % BORDES.length];
		mutante.styles = { border: borde };
		mutLabel.set(borde);
	}
}, 300);
