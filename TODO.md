Falta un mecanismo para pintar mejor que overlap de matrix...

algo que primero que nada tenga en cuenta toda la pantalla tipo un canvas de la screen

luego con una estructura de datos que tenga en cuenta los elementos, donde comienzan y donde terminan


+-------------------------------+
|			       	|
|	+----+		       	|
|	|    |		       	|
|	+----+			|
|				|
+-------------------------------+

Esta metadata puede tener datos tipo

en la fila 1, desde 0 a 3 uso los datos del elemento_a
en la fila 1, desde 4 a 7 uso los datos del elemento_b
en la fila 1, desde 8 a 9 uso los datos del elemento_a

en la fila 2 ...

cada elemento podría exponer un metodo para encontrar su punto de origen con respecto a la screen.

Entonces el canvas se construye y contiene los datos de cada tramo de la imagen.

luego se recorren estos trocitos al comenzar se aplican los estilos de si mismo, al finalizar se aplican los estilos del elemento padre. luego se agregan los chars de la matrix directamente

(la matrix podría retornar " " si no tiene datos de una coordenada específica).

una vez construido el string se lanza a la pantalla y eso es todo.

Podríamos sincronizar el Canvas en cada move(), resize() o append() ya que son lo que podría modificar la estructura del canvas... si se cambia un contenido no se hace nada por que el canvas solo guarda posiciones y elementos, el contenido es tarea de matrix.

entonces Element podría asegurarse de que se enviaron los cambios al canvas con alto tipo:

move(), append(), resize()
{
	this.position = {};
	this.screen.canvas.recalc();
}

pero en screen.refresh()
{
	this.canvas.getString();
	...
}

así solo recalculamos las posiciones si es nesesario, y si no utilizamos las posiciones ya calculadas y guardadas.

esto puede ser bueno para un spinner por ejemplo, que el refresh no implique recalcular las posiciones y solo se recalcule cuando la operación lo amertie.


# algunos estilos que hay que mirar

overflow siempre va a ser hidden en esta librería. si tienes un elemento padre los hijos no se veran si se salen

z-index siempre va a ser por orden de llegada, se podrán reordenar pero nunca un padre podrá estar por encima de un hijo y los hermanos tendrá una fila ordenada

postion siempre será absolute, pero se implementarán Elements específicos como VBox y HBox para ordenar elementos predefinidos. (OJO, se predefinira la position inicial, pero si alguien la cambia podrá cambiar de lugar el elemento y nadie se lo va a inpedir).

# temas de punto de vista.

En la matrix se delimitan los bordes de la caja, vamos a permitir cambiar el punto de vista (mover el universo manteniendo el marco), así podremos hacer scroll en cajitas.


# Como sería canvas.recalc()?


bueno... tendría la screen como unico recurso, el orden de superposición de elementos es así:

hijos, sobre padres, hermanos menores sobre hermanos mayores. ([hijo_mayor, hijo_menor]);

Una forma de encontrar los tramos sería:

Tengo el elemento padre mayor (screen) declaro un único tramo por fila dandole la potestad a screen.

comienzo a iterar por la segunda capa de hijos. tengo un elemento que poner dentro de su elemento padre, primero acorto el tramo ya existente , inserto el nuevo tramo del elemento que estoy agregando, si sobra espacio añado un tramo desde el fin del elemento actual hasta el final. Y así hasta llegar al hijo menor de el elemento padre menor
