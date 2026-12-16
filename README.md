# termita

I named it **termita** because it is for the **term**inal, and because it is a tiny,
annoying package that gets in your way in the best possible way. I built it for my
personal projects to avoid installing a giant TUI library just to put a box with text
in a terminal.

- Zero runtime dependencies
- CommonJS, works with plain `require()`
- No async, no build step, no react-style reconciler — you mutate, it renders

```sh
npm i termita-tui
```

## Quick start

```js
const screen = require("termita-tui");        // the screen singleton (also "termita/screen")
const Text = require("termita-tui/text");

screen.append(new Text("hello world", "green"), 2, 1);
screen.start();                           // hides the cursor, renders, keeps terminal clean
```

`Ctrl+C` restores the terminal (clear screen, show cursor) on the way out.

The screen is a singleton per process — one root of the element tree, one keyboard.
Every element hangs from it with `screen.append(element, x, y)`.

## Elements

```js
const Text = require("termita-tui/text");
const Box = require("termita-tui/box");
const List = require("termita-tui/list");
const Input = require("termita-tui/input");
```

### `Text`

```js
new Text("value", "red");
new Text("value", { color: "yellow", backgroundColor: "bgBlue", fontWeight: "bold" });
new Text("long paragraph...", { width: 20, textWrap: "wrap" });      // never overflows its width
new Text("long line...", { width: 20, textOverflow: "ellipsis" });   // cut with "…"
```

`t.set(newText)` replaces the content and re-renders.

### `Box`

The only element that draws a frame, and the only one that accepts `border`:

```js
const panel = new Box(24, 6, { border: "solid", backgroundColor: "bgBlack" });
panel.fill();            // paint the interior so the background covers the whole rect
panel.fillRow(0);        // paint one full row (for height-1 boxes)
```

Borders: `"solid" | "double" | "rounded" | "heavy" | "ascii"` — or omitted for an invisible div.
A `Box` **clips its children** to its rect: overflow is hidden by design.

### `List`

A menu of strings. `use()` captures the keyboard (arrows/j/k move, enter picks,
escape returns `null`) and resolves with the chosen text:

```js
const menu = new List(20, ["compile", "deploy", "quit"], { selectedBgColor: "bgBlue", selectedChar: ">" });
screen.append(menu, 2, 2);

const choice = await menu.use();
if (choice === "quit") screen.stop();
```

### `Input`

```js
const input = new Input("username: ");
screen.append(input, 2, 5);

input.value = "pre-filled";        // getter/setter: the setter redraws the row
input.type = "password";           // "normal" | "password" | "hidden-password"

const value = await input.use();   // no args; resolves with input.value
```

`value` **persists** across `use()` calls: the next one starts with the old value
and the cursor at its end. `password` shows one `*` per char, `hidden-password`
shows nothing. While editing: `←`/`→` move the cursor (insertions and `backspace`
happen at it, `delete` removes the char under it).

## Nothing is mandatory

Every bundled element is just an `Element`. If you dislike a style, want a different
selection color, or need a widget that does not exist — **extend `Element` and put it
on the screen**. The compositor does not care about your classes: it only reads each
element's character grid, its `x/y`, its `styles` and its children.

```js
const Element = require("termita/element");

class ProgressBar extends Element
{
	setValue(value)
	{
		const cells = Math.round(value * 10);
		this.matrix.setString("[" + "#".repeat(cells) + "-".repeat(10 - cells) + "]");
		this.refresh();
	}
}

const bar = new ProgressBar();
screen.append(bar, 4, 3);
bar.setValue(0.6);
```

`screen.append(panel, 0, 0)`, `panel.append(new Text("x", "red"), 2, 1)` and
`child.move(4, 2)` work for anything — including your own classes.

## Styles

Every element has a `styles` object (`color`, `backgroundColor`, `fontWeight`,
`fontStyle`, `textDecoration`) and **styles cascade**: children inherit what the
parent declares and override what they declare themselves.

```js
panel.styles = { backgroundColor: "bgYellow" };  // children sit on yellow
label.styles = { color: "red" };                 // ...with red text, yellow bg kept
label.styles = { backgroundColor: undefined };   // undefined removes a key: inherits again
```

`Box` adds `border` (its own type, `BoxStyles`). `Text` adds `width` + `textWrap` /
`textOverflow` together (`TextOptions`); using them without `width` is a type error.
`List` adds the `selected*` options.

## Scrolling

Any element can scroll **its children** (its own frame/background stays still):

```js
panel.scrollTo(0, 3);        // x, y — negative and decimal values are allowed
panel.view_point;            // { x, y }, read only
```

The library imposes no limits; clamp (or don't) in your own code.

## Keyboard

```js
screen.onKey("enter", (info) => console.log(info.key, info.raw));
screen.onKey(["j", "k", "down", "up"], moveSelection);
```

Named keys: `enter`, `escape`, `space`, `tab`, `backspace`, `delete`,
`up | down | left | right` — anything else printable is the lowercase character.
Combos: `ctrl+a`–`ctrl+z` and `alt+x` (named `"alt+a"`). Caveats: shift is
indistinguishable from uppercase (`"S"` *is* shift+s), `ctrl+shift+x` arrives as
`ctrl+x`, and ctrl+`i`/`j`/`m`/`h` collide with `tab`/`newline`/`enter`/`backspace`
(named wins). By default `ctrl+c` ends the program (cleanly); subscribe to it to
take control.

Subscriptions are removable: `onKey` returns a disposer (see `fixtures/screens.js`
for a mount/unmount pattern):

```js
const off = screen.onKey("tab", onTab);
off();                                     // gone
screen.offKey(["j", "k"], moveSelection);  // or remove by reference
```

`screen.ANY_KEY` fires for **every** key, after the specific handlers (it does not
claim the key: the `ctrl+c` default stays alive):

```js
screen.onKey(screen.ANY_KEY, (info) => log.push(info.key));
```

Modal capture — while active, **global handlers go silent** (that's how `Input.use()`
and `List.use()` coexist with `onKey`):

```js
const release = screen.captureKeys((info) => { /* only I see the keys */ });
screen.releaseKeys();  // pops the top of the stack
release();             // or removes this exact captor, safe under stacked modals
```

## Screens

```js
screen.start();
screen.stop();           // restore cursor + clear
screen.refresh();        // re-render on demand (structure changes auto-render)
```

## License

MIT — Gabriel Antonio Farias Ravanal
