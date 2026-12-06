const screen = require("#lib/screen/index.js");
const Text = require("#lib/elements/text.js");

// filas como array + join("\n"): cada linea del arte necesita su propio salto,
// y los backslashes literales van duplicados (hay lineas que terminan en "\")
const termitaStr =
[
	"    ___                                 ____             ___                 ",
	"  ,--.'|_                             ,'  , `.  ,--,   ,--.'|_               ",
	"  |  | :,'             __  ,-.     ,-+-,.' _ |,--.'|   |  | :,'              ",
	"  :  : ' :           ,' ,'/ /|  ,-+-. ;   , |||  |,    :  : ' :              ",
	".;__,'  /     ,---.  '  | |' | ,--.'|'   |  ||`--'_  .;__,'  /    ,--.--.    ",
	"|  |   |     /     \\ |  |   ,'|   |  ,', |  |,,' ,'| |  |   |    /       \\   ",
	":__,'| :    /    /  |'  :  /  |   | /  | |--' '  | | :__,'| :   .--.  .-. |  ",
	"  '  : |__ .    ' / ||  | '   |   : |  | ,    |  | :   '  : |__  \\__\\/: . .  ",
	"  |  | '.'|'   ;   /|;  : |   |   : |  |/     '  : |__ |  | '.'| ,\" .--.; |  ",
	"  ;  :    ;'   |  / ||  , ;   |   | |`-'      |  | '.'|;  :    ;/  /  ,.  |  ",
	"  |  ,   / |   :    | ---'    |   ;/          ;  :    ;|  ,   /;  :   .'   \\ ",
	"   ---`-'   \\   \\  /          '---'           |  ,   /  ---`-' |  ,     .-./ ",
	"             `----'                            ---`-'           `--`---'      "
].join("\n");

screen.append(new Text(termitaStr, { width: 78 }), 1, 1);

screen.start();

setInterval(() => {}, 5000);
