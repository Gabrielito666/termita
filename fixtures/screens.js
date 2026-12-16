/**
 * @file
 * @description Demo de montar/desmontar pantallas con disposers de onKey: tab cambia la pantalla activa
 * y los handlers de la que se va mueren con ella.
 *
 * node fixtures/screens.js
 *
 * Pantalla 1: form con inputs (hjkl mover, enter usa el captura-teclas modal, r cicla type).
 * Pantalla 2: log de teclas via screen.ANY_KEY; ctrl+q vuelve a la pantalla 1.
 * Durante use() el modo modal silencia todo (tab incluido): no se puede cambiar de pantalla a mitad de edicion.
 */

const screen = require("#lib/screen/index.js");
const Box = require("#lib/elements/box.js");
const Text = require("#lib/elements/text.js");
const Input = require("#lib/elements/input.js");

const leyenda = new Text("tab cambiar pantalla | ctrl+c salir", "brightBlack");
screen.append(leyenda, 2, 0);

/**@type {{ mount(): void, unmount(): void }[]}*/
const screens = [];
let current = null;

const switchTo = (s) =>
{
	if(current === s) return;
	if(current) current.unmount();
	current = s;
	s.mount();
};

const makeForm = () =>
{
	/**@type {("normal"|"password"|"hidden-password")[]}*/
	const TYPES = ["normal", "password", "hidden-password"];
	const root = new Box(40, 16, { border: "double", color: "brightGreen" });
	const title = new Text("form (pantalla 1)", "brightGreen");
	root.append(title, 2, 1);

	const configs = [
		{ prompt: "usuario: ", type: /**@type {const}*/("normal") },
		{ prompt: "clave: ", type: /**@type {const}*/("password") },
	];
	const cajas = [];
	const labels = [];
	const inputs = configs.map((cfg, i) =>
	{
		const caja = new Box(34, 6, { border: "solid", color: "brightBlack" });
		root.append(caja, 2, 3 + i * 6);
		const input = new Input(cfg.prompt);
		caja.append(input, 1, 1);
		input.type = cfg.type;
		const label = new Text("[" + cfg.type + "]", "brightBlack");
		caja.append(label, 18, 1);
		cajas.push(caja);
		labels.push(label);
		return input;
	});

	let sel = 0;
	/**@type {(()=>void)[]}*/
	let offs = [];
	const render = () =>
	{
		cajas.forEach((caja, i) =>
		{
			caja.styles = { border: i === sel ? "double" : "solid", color: i === sel ? "brightCyan" : "brightBlack" };
		});
	};
	return {
		mount()
		{
			screen.append(root, 2, 2);
			render();
			offs = [
				screen.onKey(["h", "j", "k", "l"], (info) =>
				{
					sel = (sel + (info.key === "j" || info.key === "l" ? 1 : inputs.length - 1)) % inputs.length;
					render();
				}),
				screen.onKey("r", () =>
				{
					const next = TYPES[(TYPES.indexOf(inputs[sel].type) + 1) % TYPES.length];
					inputs[sel].type = next;
					labels[sel].set("[" + next + "]");
				}),
				screen.onKey("enter", () => inputs[sel].use()),
			];
		},
		unmount()
		{
			offs.forEach(off => off());
			root.remove();
		}
	};
};

const makeLog = () =>
{
	const root = new Box(40, 16, { border: "double", color: "brightCyan" });
	const title = new Text("teclado (pantalla 2)", "brightCyan");
	root.append(title, 2, 1);
	const log = new Text("", { color: "white", width: 34, textWrap: "wrap" });
	root.append(log, 2, 3);
	const hint = new Text("ctrl+q vuelve a la pantalla 1", "brightBlack");
	root.append(hint, 2, 13);

	/**@type {string[]}*/
	const strokes = [];
	/**@type {(()=>void)[]}*/
	let offs = [];
	return {
		mount()
		{
			screen.append(root, 2, 2);
			offs = [
				screen.onKey(screen.ANY_KEY, (info) =>
				{
					strokes.push(info.key);
					if(strokes.length > 60) strokes.shift();
					log.set(strokes.join(" "));
				}),
				screen.onKey("ctrl+q", () => switchTo(screens[0])),
			];
		},
		unmount()
		{
			offs.forEach(off => off());
			root.remove();
		}
	};
};

screens.push(makeForm(), makeLog());

screen.onKey("tab", () => switchTo(current === screens[0] ? screens[1] : screens[0]));
screen.onKey("ctrl+c", () =>
{
	if(current) current.unmount();
	screen.stop();
	process.exit(0);
});

screen.start();
switchTo(screens[0]);
