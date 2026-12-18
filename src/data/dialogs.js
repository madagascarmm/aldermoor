// Textos del juego. Los diálogos de NPC dependen del progreso (S = partida).

const has = (S, spell) => S.spells.includes(spell);

export const NPCS = {
  maelis: {
    name: 'Maelis',
    talk(S) {
      if (!has(S, 'brasa')) {
        return {
          pages: [
            'Aren... Te esperaba. Ser Edric partió hacia las ruinas de Piedralba hace nueve noches y la ceniza no ha dejado de caer desde entonces.',
            'El Sello del Alba se debilita. Tres fragmentos lo sostienen y los tres duermen en mazmorras que ya nadie guarda. Si ceden, el Rey Hueco despertará bajo Cuervonegro.',
            'Soy la última de la Orden de la Brasa. No puedo empuñar una espada, pero puedo darte nuestro fuego. Extiende la mano.',
          ],
          give: 'brasa',
        };
      }
      if (S.fragments === 0) {
        return {
          pages: [
            'Las zarzas del camino del este arden con facilidad. Cruza el bosque de Sauceumbrío hacia el norte y llegarás a las ruinas de Piedralba. La cripta está bajo el arco.',
            'Y si te sobra el tiempo, ayuda a la gente del camino. Oswin, el ermitaño del bosque, sabía cosas que ni yo sé.',
          ],
        };
      }
      if (!S.flags['talk:maelis_frag']) {
        return {
          pages: [
            '¡El Fragmento de la Brasa! Puedo sentir su calor desde aquí... y también el dolor de Caldric. Le has dado descanso.',
            'El siguiente es el del Vendaval. La Orden lo guardó en una torre, en las Cumbres, al este de Sauceumbrío Norte. Un remolino de ceniza cierra el camino... pero ahora el viento te obedece.',
          ],
          flag: 'talk:maelis_frag',
        };
      }
      if (S.flags['done:torre'] && !S.flags['talk:maelis_frag2']) {
        return {
          pages: [
            'El Fragmento del Vendaval... Dos de tres, Aren. El Sello vuelve a cantar, aunque sea en voz baja.',
            'El último lo guardó la Orden de la Vigilia, en catacumbas bajo el pantano del sur. Oswin sabrá llegar cuando la niebla del pantano se levante.',
          ],
          flag: 'talk:maelis_frag2',
        };
      }
      if (S.flags['done:torre']) return { pages: ['Dos fragmentos. Descansa: el pantano no se moverá de su sitio.'] };
      return { pages: ['La Torre del Vendaval está al este de Sauceumbrío Norte, subiendo por el Sendero de las Cumbres. Que el viento te sea leal, Aren.'] };
    },
  },
  bruna: {
    name: 'Bruna',
    talk(S) {
      if (!S.flags['q:bruna:start']) {
        return {
          pages: [
            'Esa es la espada de Edric. Cuídala. Golpea con ESPACIO y no te quedes plantado delante de un enemigo. Con SHIFT alzas el escudo.',
            'A los Caballeros Huecos no les entra la espada de cara. Rodéalos... o quémalos.',
            'Y escucha: su armadura es acero de la vieja Orden. Tráeme tres placas de esos caballeros y templaré tu hoja como se hacía antes.',
          ],
          flag: 'q:bruna:start',
        };
      }
      if (!S.flags['q:bruna:done']) {
        if (S.qi.placas >= 3) {
          return {
            pages: ['¡Tres placas! Dame la espada... [Bruna trabaja el acero toda la tarde]', 'Ya está. Corta más hondo y no se mella. Edric no la reconocería.'],
            give: 'espada', flag: 'q:bruna:done',
          };
        }
        return { pages: [`Llevas ${S.qi.placas} de 3 placas de acero hueco. Los caballeros rondan la Puerta de Cuervonegro, las ruinas de Piedralba y el Claro de Ceniza.`] };
      }
      return { pages: ['¿Qué tal corta? Ya te dije que el acero viejo era otra cosa.'] };
    },
  },
  lina: {
    name: 'Lina',
    talk(S) {
      if (!S.flags['q:lina:start']) {
        return {
          pages: [
            '¡Un cuervo enorme se ha llevado a Pip, mi muñeca! Voló hacia el norte, al bosque de Sauceumbrío.',
            'Los cuervos esconden cosas entre los arbustos... ¿me ayudas a buscarla? Te daré mi tesoro.',
          ],
          flag: 'q:lina:start',
        };
      }
      if (!S.flags['q:lina:done']) {
        if (S.qi.muneca) {
          return { pages: ['¡PIP! ¡La has encontrado! Toma, mi tesoro. Lo encontré en el pozo y brilla como un corazón.'], give: 'piece', flag: 'q:lina:done' };
        }
        return { pages: ['Pip tiene el pelo amarillo y un vestido rojo. El cuervo voló al bosque del norte, al de Sauceumbrío.'] };
      }
      if (!S.flags['chest:lago']) {
        return {
          pages: [
            'En el lago del oeste hay una lengua de tierra que se mete en el agua. Mi abuelo decía que al final hay un tesoro que solo ven los monjes.',
            'Yo he mirado mil veces y no hay nada. Pero los monjes veían cosas raras, ¿no?',
          ],
        };
      }
      return { pages: ['Pip dice que eres el mejor escudero del reino. Y Pip nunca miente.'] };
    },
  },
  tobias: {
    name: 'Guardia Tobías',
    talk(S) {
      if (has(S, 'vendaval') && !S.flags['chest:egida']) {
        return {
          pages: [
            'Ese viento que llevas... con él podrías abrirte paso por la niebla del Claro de Ceniza, al oeste.',
            'Detrás está el Santuario Olvidado. Dicen que su altar solo se abre cuando arden los dos braseros que lo guardan.',
          ],
        };
      }
      if (S.fragments > 0) return { pages: ['Dicen que la ceniza cae más fina desde que volviste. No sé qué has hecho, escudero, pero sigue haciéndolo.'] };
      return {
        pages: [
          'Alto. Al norte está la Puerta de Cuervonegro. Lleva sellada trescientos años y así debe seguir.',
          'Al oeste, el Claro de Ceniza. Hay una niebla que no deja pasar hacia el viejo santuario. Ni el viento de las cumbres la mueve... haría falta un vendaval.',
          'Mis compañeros salieron a patrullar y volvieron... distintos. Si ves un caballero con los ojos encendidos, no le hables. Corre.',
        ],
      };
    },
  },
  oswin: {
    name: 'Oswin',
    talk(S) {
      if (!S.flags['q:oswin:start']) {
        return {
          pages: [
            'Hueles a brasa. Maelis te envía, entonces. Yo fui monje de la Vigilia, cuando aún quedaban monjes.',
            'La Orden dejó tres farolillos de piedra guardando estas tierras: uno en este bosque, al sur; otro junto al Lago del Espejo; otro en el Claro de Ceniza. Llevan siglos apagados.',
            'Enciéndelos con tu fuego y te enseñaré a mirar como miraban los monjes.',
          ],
          flag: 'q:oswin:start',
        };
      }
      if (!S.flags['q:oswin:done']) {
        if (S.flags['torches:vigilia']) {
          return {
            pages: [
              'Los tres arden. Hacía trescientos años que no sentía esa luz.',
              'Te enseñaré a mirar. Donde un camino parezca terminar, donde un cofre no esté... usa esto.',
            ],
            give: 'revelacion', flag: 'q:oswin:done',
          };
        }
        const n = ['lv1', 'lv2', 'lv3'].filter((id) => S.flags['torch:' + id]).length;
        return { pages: [`Arden ${n} de los 3 farolillos. Recuerda: uno en el sur de este bosque, otro junto al Lago del Espejo y otro en el Claro de Ceniza.`] };
      }
      if (S.fragments === 0) return { pages: ['Las ruinas de Piedralba están al norte. Bajo el arco hay una escalera.'] };
      return { pages: ['Un fragmento. Hace trescientos años que nadie sostenía uno. Guárdalo lejos de la niebla.'] };
    },
  },
};

export const TEXTS = {
  sign_brezal: { name: 'Cartel', pages: ['ALDEA DE BREZAL\nNorte: Cruce del Rey · Este: Bosque de Sauceumbrío · Oeste: Lago del Espejo'] },
  sign_cruce: { name: 'Cartel', pages: ['CRUCE DEL REY\nNorte: Castillo de Cuervonegro (paso prohibido) · Oeste: Claro de Ceniza · Sur: Brezal'] },
  sign_lago: { name: 'Cartel', pages: ['LAGO DEL ESPEJO\n"Lo que el agua guarda, la mirada lo devuelve."'] },
  edric: {
    name: 'Inscripción reciente',
    pages: [
      'Hay palabras rayadas en el pedestal con la punta de una daga:',
      '"Aren: si lees esto, no me busques. Caldric sigue aquí y el fuego ya no lo obedece. Arde por la vela que lleva a la espalda, la que juró no dejar apagar nunca."',
      '"Su armadura aguanta el acero de frente; por detrás es otra cosa. No pude acercarme a la vela. Hace falta un viento que yo no tengo."',
      '"Dicen que la cripta guarda ese viento en la celda del Carcelero. Para llegar hay que abrir dos cerraduras: una al este de este salón y otra al norte, en el pasillo de los caballeros."',
      '"El fragmento está tras él. — Edric"',
    ],
  },
  gate(S) {
    return {
      name: 'Puerta de Cuervonegro',
      pages: [
        'Un sello de oro blanco cierra la puerta. Tiene tres huecos con forma de esquirla.',
        S.fragments > 0
          ? `Uno de los huecos responde al fragmento que llevas. Faltan ${3 - S.fragments}.\n\n(Continuará en la próxima versión.)`
          : 'Los tres huecos están vacíos. Algo respira, muy despacio, al otro lado.',
      ],
    };
  },
  llamas: {
    name: 'Inscripción',
    pages: [
      '"Aquí arden las llamas que nunca se apagan. Sellan las alas de la cripta para que nadie saque lo que guardamos."',
      'Debajo, la letra de Edric: "Ni el acero ni el fuego. Solo un viento sagrado las tumba. El Carcelero lo guarda en su celda, al norte del pasillo de los caballeros."',
    ],
  },
  fugaz: {
    name: 'Inscripción',
    pages: [
      '"GALERÍA DE LAS LLAMAS FUGACES. Lo que aquí se enciende no dura."',
      'Las tres antorchas de esta sala se apagan solas al poco de prenderlas. Hay que encenderlas todas antes de que se apague la primera.',
    ],
  },
  torre_intro: {
    name: 'Inscripción',
    pages: [
      '"La Torre respira. Quien no sepa plantarse ante el viento, caerá al cielo."',
      'Debajo, alguien ha rayado con prisa: "El escudo aguanta el viento. Y los postes de las alturas son para algo."',
    ],
  },
  locked: { name: '', pages: ['La puerta tiene cerradura. Necesitas una llave pequeña.'] },
  bosslocked: { name: '', pages: ['Una cerradura enorme, caliente al tacto. Necesitas la llave del jefe.'] },
  nothing: { name: '', pages: ['No hay nada oculto aquí.'] },
  ending: {
    name: '',
    pages: [
      'El fragmento late en tu mano como un corazón pequeño. Uno de tres.',
      'En el centro de la sala se abre un portal de luz. Te llevará fuera de la mazmorra: lleva el fragmento a Maelis, en Brezal.',
    ],
  },
};

// Objetos: icono = frame de assets/ui/items.png (o de spells.png si spell: true).
// pages puede ser una función de la partida.
export const ITEMS = {
  brasa: {
    spell: true, icon: 0,
    pages: ['¡Has aprendido BRASA!\nLanza una bola de fuego con L o F. Enciende antorchas, quema zarzas y hiere a los enemigos. Gasta maná (la barra azul).'],
  },
  revelacion: {
    spell: true, icon: 2,
    pages: ['¡Has aprendido REVELACIÓN!\nCambia de hechizo con 1-4 o con Q. Revelación muestra lo que está oculto en la sala: cofres, puentes, caminos.'],
  },
  vendaval: {
    spell: true, icon: 1,
    pages: ['¡Has aprendido VENDAVAL!\nUna ráfaga que empuja y aturde, disipa la niebla de ceniza, mueve bloques y molinos a distancia... y apaga el fuego.'],
  },
  egida: {
    spell: true, icon: 3,
    pages: ['¡Has aprendido ÉGIDA!\nDurante unos segundos nada puede herirte. Gasta mucho maná: úsala cuando no haya otra salida.'],
  },
  map: { icon: 2, pages: ['¡Has encontrado el MAPA de la mazmorra!\nPulsa M para ver todas las salas.'] },
  key: { icon: 0, pages: ['¡Una LLAVE PEQUEÑA!\nAbre una puerta con cerradura de esta mazmorra.'] },
  bossKey: { icon: 1, pages: ['¡La LLAVE DEL JEFE!\nAbre la gran puerta de esta mazmorra.'] },
  heart: { icon: 4, pages: ['¡Un CONTENEDOR DE CORAZÓN!\nTu vida máxima aumenta en un corazón.'] },
  piece: {
    icon: 7,
    pages: (S) => (S.heartPieces === 0
      ? ['¡Una PIEZA DE CORAZÓN!\n¡Con esta ya tienes cuatro: se forma un corazón nuevo!']
      : [`¡Una PIEZA DE CORAZÓN!\nLlevas ${S.heartPieces} de 4. Con cuatro piezas se forma un corazón nuevo.`]),
  },
  muneca: { icon: 8, pages: ['¡Has encontrado a PIP, la muñeca de Lina!\nLlévasela a Brezal.'] },
  placa: { icon: 9, pages: (S) => [`Una PLACA DE ACERO HUECO (${S.qi.placas} de 3).${S.qi.placas >= 3 ? '\nLlévaselas a Bruna, en Brezal.' : ''}`] },
  espada: { icon: 11, pages: ['¡ESPADA TEMPLADA!\nTu espada hace más daño: 3 en lugar de 2.'] },
  gancho: {
    icon: 10,
    pages: [
      '¡Has encontrado el GANCHO!\nPúlsalo con G. Se engancha a postes con argolla y a cofres y te lleva volando hasta ellos, por encima de los abismos.',
      'También aturde a los enemigos, derriba a los que vuelan y te trae objetos lejanos.',
    ],
  },
  fragment_vendaval: { icon: 3, pages: ['¡Has obtenido el FRAGMENTO DEL VENDAVAL!\nUna esquirla del Sello del Alba. Silba muy bajito, como el viento en una rendija.'] },
  fragment_brasa: { icon: 3, pages: ['¡Has obtenido el FRAGMENTO DE LA BRASA!\nUna esquirla del Sello del Alba. Arde sin quemar.'] },
};
