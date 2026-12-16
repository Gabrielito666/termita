/**
 * @file
 * @description Demo de Input con value/type: hjkl selecciona, enter dispara use(), r cicla el type del seleccionado.
 *
 * node fixtures/input.js
 *
 * La caja double+cyan marca el input seleccionado. Durante use() la captura modal silencia
 * los handlers globales: hjkl/r quedan inactivos hasta presionar enter de nuevo.
 */

const screen = require("#lib/screen/index.js");
const Box = require("#lib/elements/box.js");
const Text = require("#lib/elements/text.js");
const Input = require("#lib/elements/input.js");

/**@type {("normal"|"password"|"hidden-password")[]}*/
const TYPES = ["normal", "password", "hidden-password"];
const KEYS = ["h", "j", "k", "l", "enter", "r", "ctrl+c"];

const leyenda = new Text("hjkl mover | enter editar | r cambiar type | ctrl+c salir", "brightBlack");
screen.append(leyenda, 2, 0);

const configs = [
	{ prompt: "usuario: ", type: /**@type {const}*/("normal") },
	{ prompt: "clave: ", type: /**@type {const}*/("password") },
	{ prompt: "secreto: ", type: /**@type {const}*/("hidden-password") },
];

const cajas = [];
const labels = [];
const inputs = configs.map((cfg, i) =>
{
	const caja = new Box(40, 6, { border: "solid", color: "brightBlack" });
	screen.append(caja, 2, 2 + i * 7);
	const input = new Input(cfg.prompt);
	caja.append(input, 1, 1);
	input.type = cfg.type;
	const label = new Text("[" + cfg.type + "]", "brightBlack");
	caja.append(label, 21, 1);
	cajas.push(caja);
	labels.push(label);
	return input;
});

const status = new Text("listo", "brightYellow");
screen.append(status, 2, 2 + configs.length * 7);

let sel = 0;

const render = () =>
{
	cajas.forEach((caja, i) =>
	{
		caja.styles = { border: i === sel ? "double" : "solid", color: i === sel ? "brightCyan" : "brightBlack" };
	});
};

const waitKey = () => new Promise(resolve => screen.onKey(KEYS, resolve));

const main = async () =>
{
	render();
	inputs[0].value = "valor inicial";
	while(true)
	{
		const info = await waitKey();

		if(info.key === "ctrl+c") break;

		if(info.key === "j" || info.key === "l") sel = (sel + 1) % inputs.length;
		else if(info.key === "k" || info.key === "h") sel = (sel + inputs.length - 1) % inputs.length;
		else if(info.key === "r")
		{
			const next = TYPES[(TYPES.indexOf(inputs[sel].type) + 1) % TYPES.length];
			inputs[sel].type = next;
			labels[sel].set("[" + next + "]");
		}
		else if(info.key === "enter")
		{
			const value = await inputs[sel].use();
			status.set(`guardado (${inputs[sel].type}): ${value} | len=${value.length}`);
		}
		render();
	}
	screen.stop();
	process.exit(0);
};

screen.start();
main();
