# ALDERMOOR: EL SELLO QUEBRADO
Documento de diseño (GDD) · RPG de acción 2D top-down · Phaser 3 · GitHub Pages

Este documento es la referencia única del proyecto: tareas, lore, mecánicas,
números y animaciones. Si un valor cambia en el código (`src/config.js`),
se cambia también aquí.

---------------------------------------------------------------------------
## 1. FICHA RÁPIDA
---------------------------------------------------------------------------
- Género: aventura / RPG de acción, vista aérea, pantallas conectadas.
- Motor: Phaser 3 (Arcade Physics), JavaScript ES6 con módulos, sin compilación.
- Resolución interna: 1280 x 832 (HUD de 64 px arriba + vista de 1280 x 768).
- Tile: 64 x 64 px. Cada pantalla/sala mide 20 x 12 tiles.
- Mapas: JSON de Tiled (capas de tiles + capa de objetos).
- Guardado: LocalStorage (clave `aldermoor.save.v1`, formato versión 2).
- Estilo: vectorial estilizado pintado con sombreado suave (nada de 8 bits, nada de 3D).
- Alcance de esta versión: supramundo de 12 pantallas, 2 mazmorras con jefe
  (Cripta de las Brasas y Torre del Vendaval) y 6 misiones secundarias.
- Regla de diseño: cada mazmorra da UN premio grande (un hechizo, un arma u
  objeto nuevo). Cripta: Vendaval. Torre: Gancho. Los demás hechizos salen de
  misiones secundarias.

---------------------------------------------------------------------------
## 2. LISTA DE COSAS QUE HACER
---------------------------------------------------------------------------
Leyenda: [x] hecho en esta versión · [ ] pendiente

### Fase 0 — Base del proyecto
- [x] Estructura de carpetas (index.html, /src, /assets, /lib, /tools)
- [x] Phaser 3 incluido en /lib (sin depender de CDN)
- [x] Configuración de Phaser (escala FIT, Arcade Physics, escenas)
- [x] README con pasos para GitHub Pages

### Fase 1 — Arte y mapas
- [x] Tileset del supramundo (hierba, camino, agua, autotiles de borde)
- [x] Tileset de mazmorra (suelo, muros, foso, puente)
- [x] Hoja del héroe (3 direcciones + espejo)
- [x] Hojas de enemigos (limo, murciélago, caballero hueco, jefe)
- [x] NPCs (anciana, herrero, niña, guardia, ermitaño)
- [x] Objetos (antorcha, cristal, placa, bloque, cofre, puertas, zarza, niebla)
- [x] Proyectiles y efectos (brasa, vendaval, impacto)
- [x] Iconos de interfaz (corazones, hechizos, llaves)
- [x] Mapa del supramundo en JSON de Tiled (9 pantallas)
- [x] Mapa de la Cripta de las Brasas en JSON de Tiled (8 salas)

### Fase 2 — Jugador
- [x] Movimiento en 8 direcciones con físicas (WASD / flechas)
- [x] Animaciones: reposo, andar, atacar, lanzar, escudo, daño
- [x] Espada con hitbox frontal
- [x] Escudo (bloquea ataques y proyectiles de frente)
- [x] Corazones, invulnerabilidad tras golpe, retroceso, muerte y reaparición

### Fase 3 — Magia
- [x] Barra de maná con regeneración
- [x] Brasa (fuego, ataque)
- [x] Vendaval (viento, ataque/empuje)
- [x] Revelación (utilidad: muestra secretos)
- [x] Égida (utilidad: invulnerabilidad temporal)
- [x] Selector de hechizo en el HUD

### Fase 4 — Mundo
- [x] Cámara por pantallas con desplazamiento suave
- [x] Cambio de mapa (supramundo <-> mazmorra) con fundido
- [x] NPCs con diálogo por texto (páginas, efecto máquina de escribir)
- [x] Carteles
- [x] Zarzas (se queman con Brasa) y niebla de ceniza (se disipa con Vendaval)
- [x] Arbustos y vasijas rompibles con botín

### Fase 5 — Enemigos
- [x] Limo de ceniza
- [x] Murciélago de cripta
- [x] Caballero Hueco (bloqueo frontal, carga)
- [x] Jefe: Ser Caldric, el Guardián Calcinado

### Fase 6 — Mazmorra y puzles
- [x] Antorchas que se encienden con Brasa y abren puertas
- [x] Bloque empujable + placa de presión
- [x] Cristal interruptor activado por proyectil mágico (extiende puente)
- [x] Sala de emboscada (rejas hasta derrotar a todos)
- [x] Puente oculto que aparece con Revelación
- [x] Llaves pequeñas, llave del jefe, mapa de mazmorra
- [x] Fragmento de reliquia + contenedor de corazón al vencer al jefe

### Fase 7 — Interfaz y guardado
- [x] HUD: corazones, maná, hechizo activo, llaves, fragmentos
- [x] Pantalla de título (Continuar / Nueva partida)
- [x] Guardado automático en LocalStorage
- [x] Mapa de mazmorra (tecla M)
- [x] Pausa
- [x] Efectos de sonido sintetizados (WebAudio, sin archivos)

### Versión 1.1
- [x] Jefe rehecho con truco: vela en la espalda, más vida, aturdimiento corto
- [x] Animación de espada nueva: preparación, tajo, remate, estela, hit-stop
- [x] Sistema de objetivos (aviso en pantalla + pausa) y portal tras el jefe

### Versión 1.2 — Misiones secundarias y nueva progresión
- [x] Revelación deja de regalarse: premio de la misión de Oswin (farolillos)
- [x] Misiones de Lina (muñeca) y Bruna (placas de acero -> espada templada)
- [x] Piezas de corazón (4 = 1 corazón): Lina, lago, zarzal, ladera
- [x] Santuario con braseros -> Égida
- [x] Diario de misiones en la pausa
- [x] Guardado v2 por mazmorra; conversión de partidas antiguas

### Versión 1.3 — Torre del Vendaval
- [x] Supramundo ampliado al este: Sendero de las Cumbres, Cima del Vendaval, Ladera del Viento
- [x] Abismos de cielo: se puede caer (medio corazón y vuelta al último sitio seguro)
- [x] Corrientes de viento que empujan al héroe (el escudo aguanta la mitad)
- [x] Gancho: postes, cofres, aturdir, derribar voladores, traer objetos
- [x] Gárgolas
- [x] Torre de 4 pisos y 11 salas, escaleras entre pisos
- [x] Jefe: el Vigía de la Tormenta (truco: la argolla del pecho)

### Versión 1.4 — Cripta de las Brasas ampliada
- [x] Cripta de 15 salas (antes 8), con dos mitades: antes y después del Vendaval
- [x] Antorchas fugaces y molinos con temporizador (activar el grupo a la vez)
- [x] Muros de llamas eternas (solo los apaga Vendaval) y atajos
- [x] Llama errante (enemigo nuevo)
- [x] Minijefe: el Carcelero (escudo de madera que arde, bola con cadena)
- [x] Las partidas a medias en la Cripta antigua la empiezan de nuevo

### Pendiente para versiones futuras
- [ ] Mazmorra 3: Catacumbas de la Vigilia (fragmento de la Vigilia)
- [ ] Interior del Castillo de Cuervonegro y combate final contra el Rey Hueco
- [ ] Música (ahora solo hay efectos)
- [ ] Controles táctiles y mando
- [ ] Tienda, monedas e inventario de consumibles
- [ ] Más hechizos (hielo, luz) y mejoras de espada/escudo
- [ ] Interiores de las casas
- [ ] Ciclo día/noche y clima
- [ ] Traducción (ahora solo español)

---------------------------------------------------------------------------
## 3. LORE
---------------------------------------------------------------------------
### 3.1 El mundo
Aldermoor es un reino feudal de páramos, bosques viejos y fortalezas de piedra
negra. Lo gobiernan barones que juran lealtad a un trono que lleva tres siglos
vacío.

### 3.2 El mal antiguo
Hace trescientos años reinó Morvane, un rey-brujo que cambió su corazón por la
inmortalidad. Sin corazón no sentía hambre, ni miedo, ni piedad: lo llamaron
EL REY HUECO. Sus caballeros bebieron de la misma magia y quedaron vacíos como
él, armaduras que caminan con una brasa donde hubo un alma.

Tres órdenes se alzaron contra él:
- la Orden de la Brasa (herreros y guerreros del fuego),
- la Orden del Vendaval (mensajeros y arqueros de las cumbres),
- la Orden de la Vigilia (monjes guardianes de los muertos).

No pudieron matarlo, porque no se puede matar a quien no tiene corazón. Lo
encerraron bajo el Castillo de Cuervonegro tras el SELLO DEL ALBA, un disco de
oro blanco forjado con la magia de las tres órdenes.

### 3.3 El Sello quebrado
Para que nadie pudiera romper el Sello de un solo golpe, se partió en tres
fragmentos y cada orden escondió el suyo en una mazmorra:
- Fragmento de la Brasa — Cripta de las Brasas (ruinas de Piedralba).
- Fragmento del Vendaval — Torre del Vendaval (cumbres del norte).
- Fragmento de la Vigilia — Catacumbas de la Vigilia (bajo el pantano).

Las órdenes murieron con los siglos. Los fragmentos se debilitan y el Sello
con ellos.

### 3.4 El presente
Una niebla de ceniza baja del castillo. Los caballeros del barón Halbrecht
vuelven de patrulla con los ojos encendidos y sin voz: son los nuevos Huecos.
Ser Edric, último caballero que conocía la historia del Sello, partió hacia
las ruinas de Piedralba y no ha regresado.

### 3.5 El héroe
Aren, escudero de Ser Edric, criado en la aldea de Brezal. Solo tiene la
espada vieja y el escudo de su maestro. La anciana Maelis, última heredera de
la Orden de la Brasa, le enseña el primer hechizo y le encarga reunir los tres
fragmentos antes de que el Sello ceda.

### 3.6 Personajes
- Maelis, la anciana de Brezal: enseña BRASA. Guía principal.
- Bruna, la herrera: explica el combate y el escudo.
- Lina, una niña: da pistas sobre el lago y su secreto.
- Guardia Tobías: vigila el cruce; habla del castillo y de la niebla.
- Oswin, el ermitaño del bosque: antiguo monje de la Vigilia; enseña REVELACIÓN.
- Ser Edric: desaparecido. Su destino se descubre en la Cripta.
- Ser Caldric, el Guardián Calcinado: jefe de la Cripta. Fue el campeón de la
  Orden de la Brasa; lleva tres siglos ardiendo junto al fragmento que juró
  proteger y ya no distingue amigo de enemigo.

- El Vigía de la Tormenta: jefe de la Torre. Un grifo de piedra y bronce que
  la Orden del Vendaval dejó de guardia en la cima. Lleva al cuello la argolla
  con la que los monjes lo ataban: su punto débil.

### 3.7 Arco de esta versión
1. Brezal: Maelis entrega Brasa. Bruna y Lina piden ayuda (misiones).
2. Quemar las zarzas del este y cruzar el bosque de Sauceumbrío.
3. Ruinas de Piedralba: Cripta de las Brasas. Premio: VENDAVAL.
4. Ser Caldric; Fragmento de la Brasa (1 de 3). Maelis señala la Torre.
5. Vendaval disipa el remolino de ceniza al este de Sauceumbrío Norte.
6. Sendero de las Cumbres -> Torre del Vendaval. Premio: GANCHO.
7. El Vigía de la Tormenta; Fragmento del Vendaval (2 de 3).
8. Maelis habla del tercero, bajo el pantano: "Continuará".
Secundarias en cualquier momento: farolillos de Oswin (REVELACIÓN), muñeca
de Lina, placas para Bruna (espada templada), santuario (ÉGIDA), piezas de
corazón del lago, el zarzal y la isla de la ladera.

---------------------------------------------------------------------------
## 4. EL MUNDO
---------------------------------------------------------------------------
### 4.1 Supramundo (4 x 3 pantallas, 80 x 36 tiles)

    +----------------+----------------+----------------+----------------+
    | SANTUARIO      | PUERTA DE      | RUINAS DE      | CIMA DEL       |
    | OLVIDADO       | CUERVONEGRO    | PIEDRALBA      | VENDAVAL       |
    | braseros,Égida | (3 fragmentos) | -> Cripta      | -> Torre       |
    +----------------+----------------+----------------+----------------+
    | CLARO DE       | CRUCE DEL REY  | SAUCEUMBRÍO    | SENDERO DE LAS |
    | CENIZA         | guardia Tobías | NORTE          | CUMBRES        |
    | niebla,farol 3 |                | Oswin, muñeca  | viento, abismo |
    |                |                | remolino (E)   |                |
    +----------------+----------------+----------------+----------------+
    | LAGO DEL       | ALDEA DE       | SAUCEUMBRÍO    | LADERA DEL     |
    | ESPEJO         | BREZAL         | SUR            | VIENTO         |
    | farol 2, cofre | Maelis, Bruna, | farol 1,       | isla (Gancho)  |
    | oculto (pieza) | Lina           | zarzal (pieza) | pieza          |
    +----------------+----------------+----------------+----------------+

Conexiones: Brezal -> este (zarzas) -> Sauceumbrío sur -> norte -> Oswin ->
norte -> Piedralba. Sauceumbrío norte -> este (remolino, Vendaval) -> Sendero
-> norte -> Cima del Vendaval (Torre); Sendero -> sur -> Ladera. Brezal ->
norte -> Cruce -> norte -> Puerta. Cruce -> oeste -> Claro -> norte (niebla)
-> Santuario. Brezal -> oeste -> Lago.

### 4.2 Cripta de las Brasas (4 x 4 salas, 15 salas)
Primera mitad con Brasa, espada y bloques; el Carcelero guarda el VENDAVAL,
que abre la segunda mitad (muros de llamas, niebla, molinos, llamas errantes).

    +----------------+----------------+----------------+----------------+
    | PUENTE DEL     | CÁMARA DEL     | CELDA DEL      | SALA DE LA     |
    | MOLINO         | GUARDIÁN       | CARCELERO      | LLAVE MAYOR    |
    | molino, llave 3| JEFE: Caldric  | minijefe,      | emboscada,     |
    |                |                | VENDAVAL       | LLAVE DEL JEFE |
    +----------------+----------------+----------------+----------------+
    | SALA DE LA     | ANTECÁMARA     | PASILLO DE LOS | MOLINOS        |
    | NIEBLA         | puerta jefe (N)| CABALLEROS     | GEMELOS        |
    | niebla + 3     | llamas O y E   | cerradura (N)  | 2 molinos a la |
    | antorchas 7 s  |                | llamas (O)     | vez, cerradura |
    +----------------+----------------+----------------+----------------+
    | SALA DE LA     | GRAN SALÓN     | PUENTE DE      | GALERÍA DE LAS |
    | LOSA           | cerradura (E)  | CRISTAL        | LLAMAS         |
    | bloque, llave 2| inscripción    | cristal, llamas| ERRANTES       |
    +----------------+----------------+----------------+----------------+
    | OSARIO         | VESTÍBULO      | GALERÍA DE LAS |    (roca)      |
    | despejar: MAPA | 2 antorchas    | ANTORCHAS      |                |
    |                | entrada        | FUGACES 10 s   |                |
    +----------------+----------------+----------------+----------------+

Recorrido previsto:
1. Vestíbulo: encender las 2 antorchas con Brasa -> se abre la reja norte.
2. Osario (oeste): al despejarlo aparece el cofre del MAPA.
3. Galería de las Antorchas Fugaces (este): tres antorchas que se apagan a los
   10 s; hay que encenderlas todas a tiempo -> LLAVE 1.
4. Gran Salón: cerradura del este -> Puente de Cristal: Brasa al cristal del
   otro lado del abismo -> puente al norte. (Al este, un muro de llamas.)
5. Sala de la Losa (oeste del Gran Salón): llevar el bloque hasta la losa
   (cuatro empujones a la izquierda y uno abajo) -> LLAVE 2.
6. Pasillo de los Caballeros: dos caballeros; cerradura del norte.
7. Celda del Carcelero (emboscada): el minijefe -> cofre con el VENDAVAL.
8. Vendaval apaga los muros de llamas: atajo del pasillo a la Antecámara y
   paso del oeste de la Antecámara.
9. Sala de la Niebla: disipar la niebla que tapa una antorcha y encender las
   tres (7 s) entre llamas errantes -> reja norte.
10. Puente del Molino: Vendaval al molino -> puente -> LLAVE 3.
11. Puente de Cristal: apagar el muro del este. Galería de las Llamas
    Errantes: despejarla abre la reja norte.
12. Molinos Gemelos: cada molino gira 6 s y solo se le acierta desde arriba o
    desde fuera (columnas); los dos a la vez tienden el puente. Cerradura norte.
13. Sala de la Llave Mayor: emboscada -> LLAVE DEL JEFE.
14. Antecámara: puerta del jefe -> Ser Caldric.
Las llaves pequeñas valen para cualquier cerradura: hay 3 llaves y 3
cerraduras, y la tercera de cada solo se alcanza con Vendaval (sin bloqueos).

### 4.3 Torre del Vendaval (3 x 4 salas, 4 pisos)
Cada fila es un piso; los pisos solo se comunican por escaleras.

    CIMA        |  (muro)          | CIMA DE LA       | TERRAZA DE LA    |
                |                  | TORMENTA (JEFE)  | TORMENTA         |
    PLANTA 2    | GALERÍA DE LOS   | SALA DE LA LLAVE | PASILLO DEL      |
                | POSTES           | cofre isla       | VENDAVAL         |
    PLANTA 1    | SALA DEL GANCHO  | SALA DEL PUENTE  | RELLANO ESTE     |
                | emboscada        | cristal, mapa    | gárgolas         |
    PLANTA BAJA | SALA DE LAS      | VESTÍBULO DE LOS | PUERTA DE LA     |
                | CORRIENTES       | VIENTOS (entrada)| ESCALERA         |

Recorrido previsto:
1. Vestíbulo: inscripción con pistas (el escudo aguanta el viento).
2. Sala de las Corrientes (oeste): una corriente empuja al abismo. Vendaval al
   molino desde la franja en calma de la entrada -> se para -> LLAVE.
3. Puerta de la Escalera (este): abrir la cerradura y subir a la planta 1.
4. Rellano Este: gárgolas. Sala del Puente: disparar al cristal del otro lado
   del abismo -> puente. Cofre con el MAPA.
5. Sala del Gancho: emboscada (caballero y gárgolas) -> cofre con el GANCHO.
   Gancho al poste de la repisa norte -> escalera a la planta 2.
6. Galería de los Postes: de poste en poste sobre el cielo (una corriente
   empuja hacia abajo en la isla del medio).
7. Sala de la Llave: Gancho al cofre de la isla -> LLAVE; poste del otro lado.
8. Pasillo del Vendaval: viento de frente muy fuerte; encadenar dos postes
   (el gancho pasa de largo el poste al que estás agarrado) -> LLAVE DEL JEFE.
9. Terraza de la Tormenta -> puerta del jefe -> el Vigía de la Tormenta.

---------------------------------------------------------------------------
## 5. CONTROLES
---------------------------------------------------------------------------
    Moverse ................ WASD o flechas (8 direcciones)
    Espada ................. Espacio o J
    Escudo (mantener) ...... Shift o K
    Lanzar hechizo ......... L o F
    Gancho ................. G
    Cambiar hechizo ........ 1, 2, 3, 4  (o Q para el siguiente)
    Hablar / abrir / leer .. E o Enter
    Mapa de mazmorra ....... M
    Pausa .................. Esc o P

---------------------------------------------------------------------------
## 6. MECÁNICAS
---------------------------------------------------------------------------
### 6.1 Movimiento
- 8 direcciones de movimiento, 4 direcciones de orientación (abajo, arriba,
  izquierda, derecha). La diagonal está normalizada (misma velocidad).
- La orientación se conserva mientras se mantiene el escudo o se ataca.
- Caja de colisión pequeña a la altura de los pies (36 x 26 px) para poder
  pasar "por detrás" de árboles y muros.
- Los objetos se ordenan en profundidad por su coordenada Y.

### 6.2 Espada
- Golpe en arco frente al héroe. Dura 0,25 s: preparación (55 ms), tajo (95 ms)
  y remate (100 ms). Durante el tajo el héroe da un pequeño paso adelante.
- Hitbox de 88 x 88 px delante del héroe, activa durante el tajo.
- Estela del tajo como efecto aparte, sincronizada con la hoja.
- Al conectar: chispas, destello, sacudida leve de cámara y micro-pausa de
  55 ms (hit-stop) para que el golpe "pese".
- Corta arbustos y rompe vasijas.
- No golpea a través del escudo de un Caballero Hueco (ver 7.3).

### 6.3 Escudo
- Mientras se mantiene: velocidad reducida y no se puede atacar.
- Bloquea el daño que llega desde el frente (arco de 120 grados): contacto,
  cargas y proyectiles. El bloqueo empuja un poco al héroe hacia atrás.
- No bloquea ataques por la espalda o los flancos.

### 6.4 Salud
- La vida se mide en medios corazones (PV). 1 corazón = 2 PV.
- Tras recibir daño: 1,0 s de invulnerabilidad (parpadeo) y retroceso.
- A 0 PV: animación de caída, fundido y reaparición en el último punto de
  control (entrada de la mazmorra o la aldea) con 3 corazones mínimo.
- Los contenedores de corazón aumentan el máximo en 1 corazón y curan del todo.

### 6.5 Magia y maná
- Barra de maná azul bajo los corazones.
- Lanzar un hechizo consume maná. Sin maná suficiente: sonido de fallo y la
  barra parpadea en rojo.
- Regeneración pasiva tras 1,2 s sin lanzar hechizos.
- Los viales de maná (botín) recargan 12 puntos.
- Enfriamiento global entre hechizos: 0,35 s.
- Los hechizos se aprenden de NPCs, misiones o cofres; el activo se ve en el HUD.

### 6.6 Hechizos y su uso en el entorno
- BRASA (ataque): bola de fuego recta. Enciende antorchas, quema zarzas,
  activa cristales.
- VENDAVAL (ataque/empuje): ráfaga rápida. Empuja y aturde enemigos, disipa
  niebla de ceniza, empuja bloques a distancia, apaga el aura del jefe,
  activa cristales.
- REVELACIÓN (utilidad): pulso que recorre la sala. Hace visibles y sólidos
  los cofres y puentes ocultos. Lo revelado se queda revelado.
- ÉGIDA (utilidad): burbuja dorada. Invulnerabilidad total durante 4 s.

### 6.7 Puzles
- Antorcha: se enciende con Brasa. Cuando todas las de un grupo están
  encendidas, se abre la puerta enlazada.
- Bloque empujable: se empuja caminando contra él 0,3 s (o con Vendaval).
  Se mueve una casilla. Vuelve a su sitio al salir de la sala si el puzle no
  está resuelto.
- Placa de presión: se activa con un bloque encima.
- Cristal interruptor: lo activa cualquier proyectil mágico. Permite puzles
  a distancia (al otro lado de un foso).
- Rejas: se abren por antorchas, placas, cristales o al derrotar enemigos.
- Puerta con cerradura: gasta 1 llave pequeña. Puerta del jefe: llave del jefe.
- Lo resuelto queda guardado en la partida.

### 6.7b Puzles con temporizador y muros de llamas
- Antorchas fugaces (propiedad `timer`): arden unos segundos y se apagan. En
  los dos últimos segundos parpadean y suena un tic-tac. Si todo su grupo arde
  a la vez, quedan encendidas para siempre (bandera `torches:<grupo>`).
- Molinos con temporizador: igual, se van frenando (bandera `mills:<grupo>`).
- Muro de llamas eternas: bloquea un paso y quema (medio corazón) al tocarlo.
  Ni la espada ni Brasa lo apagan; un Vendaval sí (bandera `flame:<id>`). Un
  mismo muro puede verse desde las dos salas (mismo id).

### 6.8 Progresión (qué desbloquea qué)
    Brasa (Maelis) ........ zarzas del este           -> bosque y Cripta
                            farolillos de la Vigilia  -> Revelación (Oswin)
    Vendaval (Cripta) ..... remolino de Sauceumbrío N.-> Cumbres y Torre
                            niebla del Claro          -> santuario (Égida)
                            muros de llamas, molinos, niebla de la Cripta
                                                      -> segunda mitad de la Cripta
    Gancho (Torre) ........ postes y cofres lejanos   -> pisos 2-4 de la Torre
                            isla de la Ladera         -> pieza de corazón
                            argolla del Vigía         -> derribarlo
    Revelación (misión) ... cofre oculto del lago     -> pieza de corazón
    3 fragmentos .......... puerta de Cuervonegro     -> (futuro)

### 6.12 Gancho
- Tecla G. Sale en la dirección en la que mira el héroe hasta 7 casillas.
- Postes con argolla y cofres: el héroe sale volando hasta ellos por encima
  de abismos y agua (sin colisiones durante el tirón) y aterriza delante.
- Si ya está agarrado a un poste, el gancho pasa de largo hacia el siguiente.
- Enemigos: 1 de daño y aturdidos 1,5 s. Gárgolas en vuelo: derribadas.
  Vigía de la Tormenta: si atrapa su argolla, lo estrella contra el suelo.
- Corazones, viales y objetos de misión: los trae hasta el héroe.
- Cristales: los activa. Vasijas y arbustos: los rompe.
- Muros, columnas y demás: rebota con un chasquido.

### 6.13 Abismos y corrientes de viento
- Los abismos (fosos de la Cripta y cielo abierto de la Torre y las Cumbres)
  se pueden pisar: el héroe cae, pierde medio corazón y vuelve al último sitio
  seguro (lejos de abismos y fuera de corrientes).
- Corrientes de viento: zonas que empujan al héroe en una dirección (de 80 a
  230 px/s). Con el escudo alzado el empuje se reduce a menos de la mitad.
  Algunas se apagan con un molino (Vendaval). Se ven como rachas de partículas.
- Los enemigos no caen a los abismos (no los pisan).

### 6.14 Misiones secundarias
    Misión                      Quién    Qué hay que hacer                      Premio
    --------------------------  -------  -------------------------------------  ----------------
    Los farolillos de la Vigilia Oswin   encender con Brasa 3 farolillos        REVELACIÓN
                                         (Sauceumbrío Sur, Lago, Claro)
    La muñeca de Lina           Lina     encontrar a Pip entre los arbustos     pieza de corazón
                                         de Sauceumbrío Norte
    Acero hueco                 Bruna    3 placas de Caballeros Huecos          espada templada
                                         (solo caen con la misión activa)       (daño 3)
    El tesoro del lago          -        Revelación al final de la lengua de    pieza de corazón
                                         tierra del Lago del Espejo
    El zarzal                   -        quemar el zarzal de Sauceumbrío Sur    pieza de corazón
    La isla de la ladera        -        Gancho al poste de la isla             pieza de corazón
    El Santuario Olvidado       Tobías   Vendaval a la niebla del Claro y       ÉGIDA
                                         Brasa a los dos braseros del altar
4 piezas de corazón forman un corazón nuevo. El diario está en la pausa.

### 6.9 Cámara
- La cámara está limitada a la pantalla actual (20 x 12 tiles).
- Al cruzar un borde, el juego se congela 0,55 s y la cámara se desliza a la
  pantalla vecina (transición suave por cuadrícula).
- Los enemigos solo existen en la pantalla actual y reaparecen al volver
  (salvo salas de emboscada ya superadas y el jefe).

### 6.9b Objetivos
- El juego calcula el objetivo principal a partir de la partida
  (`src/data/objectives.js`) y lo anuncia con un aviso "Nuevo objetivo"
  arriba a la izquierda cada vez que cambia.
- El menú de pausa (Esc) muestra siempre el objetivo actual, las misiones
  secundarias disponibles y los controles.
- Al vencer al jefe y recoger el fragmento se abre un portal de luz en la sala
  que saca de la mazmorra.
- Tras llevar el fragmento a Maelis, el objetivo indica que la historia de
  esta versión ha terminado y quedan las secundarias (Égida y el lago).

### 6.10 Diálogos
- Caja de texto inferior con nombre del hablante y efecto máquina de escribir.
- E / Enter / Espacio: completar la línea o pasar página.
- El texto de cada NPC depende del progreso (banderas de la partida).

### 6.11 Guardado (LocalStorage)
- Automático: al cambiar de pantalla, abrir cofres, aprender hechizos y
  resolver puzles.
- Se guarda: mapa y posición, PV y PV máximos, maná, hechizos, hechizo activo,
  llaves, objetos de mazmorra, fragmentos, banderas (cofres, puertas, puzles,
  diálogos) y salas visitadas.
- "Nueva partida" en el título borra la partida anterior.

---------------------------------------------------------------------------
## 7. ESTADÍSTICAS
---------------------------------------------------------------------------
### 7.1 Héroe
    PV iniciales ................ 6  (3 corazones)
    PV máximos en esta versión .. 12 (6 corazones: +1 por jefe, +1 por 4 piezas)
    PV máximos previstos ........ 20 (10 corazones)
    Maná máximo ................. 40
    Regeneración de maná ........ 3 por segundo (tras 1,2 s sin lanzar)
    Velocidad ................... 250 px/s (3,9 tiles/s)
    Velocidad con escudo ........ 110 px/s
    Daño de espada .............. 2 (templada: 3)
    Duración del golpe .......... 0,25 s
    Caída a un abismo ........... 1 PV (medio corazón)
    Gancho ...................... 7 casillas, sale a 900 px/s, tira a 820 px/s
    Invulnerabilidad tras daño .. 1,0 s
    Retroceso al recibir daño ... 420 px/s durante 0,16 s

### 7.2 Hechizos
    Hechizo      Coste  Daño  Velocidad   Alcance     Efecto extra
    -----------  -----  ----  ----------  ----------  --------------------------
    Brasa          6     2    520 px/s    1,1 s       enciende / quema
    Vendaval       6     1    640 px/s    0,9 s       empuja 2 tiles, aturde 1 s
    Revelación    12     -    -           sala        revela secretos
    Égida         20     -    -           propio      invulnerable 4 s

### 7.3 Enemigos
    Enemigo             PV  Daño  Velocidad            Comportamiento
    ------------------  --  ----  -------------------  ---------------------------
    Limo de ceniza       2   1    saltos de 150 px/s   Espera 0,9 s y salta hacia
                                                       el héroe. Vulnerable a todo.
    Murciélago cripta    1   1    210 px/s             Reposa; a menos de 5 tiles
                                                       se lanza en curva y se aleja.
    Caballero Hueco      6   2    patrulla 70 px/s     Patrulla. Si ve al héroe en
                                  carga 320 px/s       línea (6 tiles) avisa 0,5 s y
                                                       carga; luego queda 0,9 s
                                                       expuesto.

    Gárgola              4   2    vuelo 200 px/s       Posada es piedra (invulnerable).
                                  picado 430 px/s      A 4,5 casillas despierta, vuela
                                                       en círculos alto (la espada no
                                                       llega) y cada 1,5 s se lanza en
                                                       picado. Gancho o Vendaval la
                                                       derriban 2 s; Brasa le da en vuelo.

    Llama errante        2   2    150 px/s, rebota     Ardiendo, la espada rebota y
                                  en diagonal          Brasa no le hace nada. Vendaval
                                                       la apaga 3,2 s: ascua en el suelo
                                                       que muere de un tajo.

Reglas del Caballero Hueco:
- De frente su escudo desvía la espada (chispa, sin daño, empuja al héroe).
- Por los flancos o la espalda recibe daño normal.
- Brasa le hace daño completo desde cualquier lado.
- Vendaval lo empuja y lo deja aturdido 1 s (baja el escudo: vulnerable).

Daño expresado en PV (medios corazones). Tocar a un enemigo = su daño.

### 7.4 Jefe: Ser Caldric, el Guardián Calcinado
Principio para todos los jefes: cada uno tiene un "truco" (al estilo de los
Zelda modernos) que se aprende observando, se puede vencer sin él pero cuesta
mucho más, y usarlo bien abre una ventana de daño corta.

    PV ............................ 40
    Daño por contacto ............. 2
    Daño de bola de fuego ......... 2
    Daño de carga ................. 3
    Velocidad andando ............. 90 px/s (fase 2: 120)
    Velocidad de carga ............ 430 px/s, recta hasta chocar
    Retraso al girarse ............ 0,65 s (fase 2: 0,42 s)
    Aturdido tras chocar .......... 1,3 s (fase 2: 1,05 s)
    De rodillas sin vela .......... 1,6 s (fase 2: 1,2 s)

Truco: la VELA ritual que lleva sujeta a la espalda.
- Mientras arde, su armadura para la espada de frente (0 daño) y por la
  espalda o los flancos solo entra 1 de daño. Brasa no le hace nada.
- Un VENDAVAL que le llegue por la espalda apaga la vela: cae de rodillas
  1,6 s y cada espadazo hace 3. Un Vendaval de frente rebota en la armadura.
- Al levantarse vuelve a encender la vela con una onda que empuja al héroe.
- Cómo llegarle a la espalda: esquivar su embestida (va recta hacia donde
  mira) para que se estrelle contra un muro y quede aturdido mirando a la
  pared; o rodearlo mientras camina, porque se gira con retraso.

Ciclo: camina hacia el héroe -> se planta y lanza un abanico de 3 bolas de
fuego -> cada dos abanicos se prepara (tiembla) y embiste.
Fase 2 (20 PV o menos): abanicos de 5 bolas, doble embestida, gira más
rápido, se arrodilla menos tiempo y al reencender suelta un anillo de 8 bolas.

Duración medida con juego perfecto (simulado): unos 30 s usando el Vendaval
(3-4 apagados) frente a unos 70 s solo con espada. Jugando a mano, bastante más.
El escudo del héroe detiene las bolas de fuego de frente, pero no la embestida.
Recompensa: contenedor de corazón + Fragmento de la Brasa + portal de salida.

### 7.4a Minijefe: el Carcelero (Cripta, guarda el Vendaval)
    PV ............................ 30
    Daño por contacto ............. 1
    Bola de hierro ................ 2 (gira a 46-104 px en espiral; se lanza
                                    a 330 px cada 3,2 s, fase 2: 2,3 s)
    Pisotón ....................... 1 y empujón, si el héroe se le pega 0,8 s
    Clavado tirando de la cadena .. 1,4 s (fase 2: 1,1 s) + lo que tarda en
                                    recogerla
    Escudo de madera .............. para la espada de frente; 3 Brasas lo queman

Truco: la madera arde. Con el escudo quemado la espada entra por todos lados
y él se enfada (fase 2: más rápido). Tras cada lanzamiento se queda clavado:
es el momento de rodearlo. Simulado con un jugador que no esquiva: unos 15 s
y 7 corazones perdidos; esquivando, 30-45 s.

### 7.4b Jefe: el Vigía de la Tormenta (Torre del Vendaval)
    PV ............................ 40
    Daño por contacto (picotazo) .. 2
    Daño de pluma cortante ........ 2 (300 px/s; abanico de 3, fase 2: 5)
    Ráfaga de aletazos ............ empuja 260 px/s desde el grifo, 1,5 s
    Derribado con el Gancho ....... 1,5 s (fase 2: 1,1 s); espada x3
    Picotazo tras el picado ....... 1 s en el suelo; espada 1
    Guardia tras levantarse ....... 3 s con la argolla cubierta por las alas

Truco: la ARGOLLA de bronce de su pecho.
- Vuela alto en un ocho sobre la arena (la espada no llega; Vendaval no le hace
  nada). Si el Gancho atrapa la argolla, se estrella contra el suelo.
- Sin Gancho: tras cada picado se queda picoteando 1 s y la espada hace 1.
- La arena está rodeada de cielo: sus ráfagas empujan al héroe al abismo
  (el escudo ayuda). Cuatro postes permiten moverse rápido.
Fase 2 (20 PV o menos): más rápido, 5 plumas, ráfagas más frecuentes, picado doble.
Duración con juego perfecto (simulado): unos 30 s con el Gancho; alrededor de
1 min 45 s solo con espada.

### 7.5 Botín
    Origen            Corazón (+2 PV)   Vial de maná (+12)   Nada
    ----------------  ---------------   ------------------   ----
    Enemigo común          22 %               28 %           50 %
    Arbusto                12 %               12 %           76 %
    Vasija                 25 %               30 %           45 %

### 7.6 Objetos
    Objeto                 Dónde                         Efecto
    ---------------------  ----------------------------  -------------------------
    Espada de Ser Edric    inicio                        ataque cuerpo a cuerpo
    Escudo de roble        inicio                        bloqueo frontal
    Brasa                  Maelis (Brezal)               hechizo 1
    Revelación             misión de Oswin               hechizo 3
    Mapa de la Cripta      Armería                       muestra todas las salas
    Espada templada        misión de Bruna               daño 3
    Pieza de corazón       Lina, lago, zarzal, ladera    4 = +1 corazón
    Gancho                 Torre: Sala del Gancho        ver 6.12
    Mapa de la Torre       Torre: Sala del Puente        muestra todas las salas
    3 llaves pequeñas      Cripta: Antorchas Fugaces, Sala de la Losa, Puente del Molino
    Fragmento del Vendaval jefe de la Torre              2 de 3 reliquias
    Llave pequeña          Sala del bloque               abre 1 cerradura
    Vendaval               Sala de emboscada             hechizo 2
    Llave del jefe         Sala del abismo               abre la Cámara
    Contenedor corazón     jefes                         +1 corazón máximo
    Fragmento de la Brasa  jefe                          1 de 3 reliquias
    Égida                  Santuario olvidado (braseros) hechizo 4

---------------------------------------------------------------------------
## 8. ANIMACIONES (frames y velocidad)
---------------------------------------------------------------------------
Todas las hojas se generan con `tools/gen_sprites.py`. La izquierda es la derecha
en espejo (flipX), así que solo se dibujan 3 direcciones: abajo, arriba, lado.

### 8.1 Humanoides (héroe, Caballero Hueco, NPCs, jefe)
Frame de 96 x 96 px (jefe: 160 x 160). Hoja de 16 columnas x 3 filas
(fila 0 abajo, fila 1 arriba, fila 2 lado) + 1 frame extra.

    Animación        Columnas  Frames  FPS  Bucle  Notas
    ---------------  --------  ------  ---  -----  ---------------------------
    reposo (idle)     0-1        2      3    sí    respiración
    andar (walk)      2-7        6     12    sí    ciclo de pies + balanceo
    atacar (attack)   8-11       4      -    no    55/45/50/100 ms: preparación,
                                                   tajo, tajo extendido, remate
    lanzar (cast)    12-13       2     10    no    brazo extendido
    escudo (guard)   14          1      -    -     se mantiene
    daño (hurt)      15          1      -    -     se mantiene 0,16 s
    objeto (item)    frame 48    1      -    -     solo héroe: brazos en alto
    muerte           -           -      -    -     giro de 4 reposos + fundido

Total héroe: 49 frames. Los NPCs usan solo reposo y andar. El Caballero Hueco
usa reposo, andar, atacar (pose de carga) y daño.

### 8.2 Enemigos no humanoides
    Sprite               Tamaño    Animación     Frames  FPS  Bucle
    -------------------  --------  ------------  ------  ---  -----
    Limo de ceniza       64 x 64   latido/salto    4      8    sí
    Murciélago cripta    64 x 64   aleteo          4     14    sí
    Gárgola              64 x 64   posada / vuelo  1+3   12    sí   (+ derribada)
    Llama errante        64 x 64   ardiendo        4     12    sí   (+ ascua)
    Carcelero           144x144   hoja humanoide (andar, lanzar, herido), x1,25
                                  + escudo 56x72 (2 estados) + bola 48x48
    Vigía de la Tormenta 192x192   vuelo           4      8    sí   (+ en tierra, derribado)

### 8.3 Objetos
    Sprite               Tamaño    Animación     Frames  FPS  Bucle
    -------------------  --------  ------------  ------  ---  -----
    Antorcha             64 x 96   apagada         1      -    -
                                   encendida       4     10    sí
    Cristal interruptor  64 x 64   apagado/activo  2      -    -   (+ pulso)
    Placa de presión     64 x 64   arriba/abajo    2      -    -
    Cofre                64 x 64   cerrado/abierto 2      -    -
    Reja                 64 x 64   cerrada         1      -    -   (se desliza)
    Niebla de ceniza     64 x 64   ondulación      2      2    sí
    Zarza                64 x 64   estática        1      -    -   (arde: partículas)
    Farolillo Vigilia    64 x 96   apagado/llama   1+4    6    sí
    Molino de viento     64 x 96   girando         4     14    sí
    Muro de llamas       64 x 96   ardiendo        4     10    sí
    Poste del Gancho     64 x 96   estático        1      -    -
    Torre (exterior)    256 x 448  estática        1      -    -

### 8.4 Proyectiles y efectos
    Sprite               Tamaño    Animación     Frames  FPS  Bucle
    -------------------  --------  ------------  ------  ---  -----
    Estela de espada    128 x 128  tajo            4      -    no    45/50/55/60 ms
    Vela del jefe        48 x 88   encendida       4     12    sí   (+ frame apagada)
    Brasa                48 x 48   vuelo           4     16    sí
    Vendaval             64 x 64   vuelo           4     16    sí
    Bola del jefe        48 x 48   vuelo           4     16    sí
    Pluma cortante       48 x 48   estática        1      -    -   (girada)
    Cabeza del gancho    32 x 32   estática        1      -    -   (+ cadena dibujada)
    Impacto / explosión  64 x 64   estallido       5     20    no

### 8.5 Interfaz
    Corazón 40 x 40: lleno, medio, vacío (3 frames estáticos)
    Iconos de hechizo 48 x 48: Brasa, Vendaval, Revelación, Égida (4 frames)
    Iconos de objeto 40 x 40: llave, llave del jefe, mapa, fragmento,
                              contenedor, vial, corazón, pieza de corazón,
                              muñeca, placa de acero, gancho, espada (12 frames)

---------------------------------------------------------------------------
## 9. ESTILO VISUAL
---------------------------------------------------------------------------
- Formas vectoriales con contorno oscuro, sombreado en dos tonos y luces
  suaves; texturas pintadas en los tiles (hierba, piedra, agua).
- Paleta de fantasía oscura: verdes apagados, piedra azulada, ocres y el
  naranja de las brasas como color de acento. Magia: naranja (fuego), turquesa
  (viento), violeta (revelación), oro (égida).
- Viñeta suave en pantalla y luz cálida alrededor de antorchas en la mazmorra.
- Tipografías: Cinzel (títulos) y Alegreya (texto), incluidas en el proyecto.

---------------------------------------------------------------------------
## 10. NOTAS TÉCNICAS
---------------------------------------------------------------------------
### 10.1 Estructura
    index.html            página del juego
    style.css             estilos de la página
    lib/phaser.min.js     Phaser 3
    src/main.js           configuración de Phaser
    src/config.js         constantes y tablas de este documento
    src/save.js           guardado en LocalStorage
    src/sfx.js            efectos de sonido sintetizados
    src/data/             diálogos y textos
    src/scenes/           Boot, Title, World, UI
    src/entities/         Player, enemigos, jefe, proyectiles
    src/systems/          magia, salas/cámara, puzles
    assets/tilesets/      imágenes de tiles
    assets/maps/          mapas JSON de Tiled
    assets/sprites/       hojas de sprites
    assets/ui/            iconos
    assets/fonts/         tipografías
    tools/                generadores de arte y mapas (Python):
                          gen_tiles.py, gen_sprites.py, gen_maps.py

### 10.2 Capas de los mapas de Tiled
    ground    (tiles)    suelo; algunos tiles colisionan (agua, muro, foso)
    solid     (tiles)    bloqueos invisibles bajo árboles, casas y rocas
    objects   (objetos)  todo lo interactivo; el campo "type" decide qué es

Tipos de objeto: spawn, npc, sign, enemy, tree, rock, bush, house, deco,
bramble, fog, torch, crystal, plate, block, chest, door, bridge, warp, pot, boss,
windmill, post, wind (corriente: dir, strength, off_on), qitem (objeto de misión),
flamewall. Antorchas y molinos admiten group y timer.
Las propiedades enlazan puzles: por ejemplo una reja con `opens_on = torches:t1`
se abre cuando todas las antorchas con `group = t1` están encendidas.

### 10.3 Formato de la partida (versión 2)
    {
      "v": 2, "cv": 2,
      "map": "overworld", "spawn": "start", "x": 1900, "y": 2010, "dir": "down",
      "hp": 6, "maxHp": 6, "mana": 40, "maxMana": 40,
      "spells": ["brasa"], "spell": "brasa",
      "keys": { "cripta": 1 }, "dmap": { "cripta": true }, "bossKey": { "torre": true },
      "gear": { "gancho": false, "sword": 1 },
      "heartPieces": 2, "qi": { "muneca": true, "placas": 1 },
      "fragments": 1,
      "flags": { "chest:key1": true, "clear:cripta:2,0": true, "q:lina:start": true },
      "visited": { "cripta": ["1,2", "1,1"] },
      "checkpoint": { "map": "overworld", "spawn": "start" }
    }
Las partidas de la versión 1 se convierten al cargarlas (`src/save.js`).
`cv` es la versión del plano de la Cripta: con `cv` < 2 la Cripta se reinicia.
