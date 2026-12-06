/**
 * @file
 * @description Demo del modelo pregunta/respuesta: await list.use() y await input.use() en secuencia.
 *
 * node fixtures/login.js
 *
 * El borde DOUBLE marca quien tiene el teclado. Sin state machines: el flujo es un script lineal.
 */

const screen = require("#lib/screen/index.js");
const Box = require("#lib/elements/box.js");
const Text = require("#lib/elements/text.js");
const Input = require("#lib/elements/input.js");
const List = require("#lib/elements/list.js");

const leyenda = new Text("la caja con borde doble tiene el teclado", "brightBlack");
screen.append(leyenda, 2, 0);

const menu = new Box(26, 6, { border: "double", color: "brightCyan" });
screen.append(menu, 2, 2);
const list = new List(22, ["ir al input", "enviar", "salir"], {
	backgroundColor: "bgBlack",
	color: "white",
	selectedBgColor: "bgBlue",
	selectedChar: "> ",
});
menu.append(list, 1, 1);

const cajaInput = new Box(36, 7, { border: "solid", color: "brightGreen" });
screen.append(cajaInput, 2, 9);
const input = new Input("mensaje: ");
cajaInput.append(input, 2, 1);

const status = new Text("listo", "brightYellow");
screen.append(status, 2, 17);

const setFocus = (onMenu) =>
{
	menu.styles = { border: onMenu ? "double" : "solid" };
	cajaInput.styles = { border: onMenu ? "solid" : "double" };
};

let saved = "";

const main = async () =>
{
	while(true)
	{
		setFocus(true);
		const choice = await list.use();

		if(choice === "salir") break;

		if(choice === "ir al input")
		{
			setFocus(false);
			const value = await input.use();
			if(value) saved = value;
			status.set(`guardado: ${saved || "(nada todavia)"}`);
		}
		else if(choice === "enviar")
		{
			status.set(`enviado: ${saved || "(nada guardado todavia)"}`);
		}
	}

	setFocus(false);
	status.set("adios");
	screen.stop();
	process.exit(0);
};

screen.start();
main();
