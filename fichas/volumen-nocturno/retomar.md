## Qué es y qué se busca

ChitON es una aplicación de Android que suaviza los picos de volumen de lo que suena en el móvil. Nació de un caso concreto: dormirse con un programa de humor puesto y que los aplausos, mucho más altos que la voz, no despierten. La idea de partida era que la aplicación «viera el futuro» y bajara el volumen antes del pico.

La carpeta y el repositorio se llaman `volumen-nocturno`; «ChitON» es el nombre de la aplicación.

## Normas del proyecto

- **No dar por bueno lo que no se ha probado en el móvil.** Compilar no es probar. Con el teléfono enchufado se instala, se pulsa, se leen el registro y las capturas.
- **Dejar el móvil como estaba.** El modo anticipado silencia la música y sujeta el volumen de la alarma; al apagar, y también tras un cierre brusco, los dos vuelven a su sitio. Al reinstalar con el modo encendido hay que comprobarlo.
- **Sin bibliotecas añadidas.** Solo lo que trae Android, para que el paquete se pueda fabricar con el guion propio.
- **Textos claros y botones con descripción**, para que se pueda usar sin mirar la pantalla.

## Cómo ponerlo en marcha

En PowerShell, dentro de la carpeta del proyecto:

1. Una sola vez, `preparar_herramientas.ps1`: descarga Java 17 y las piezas mínimas de Android a la carpeta de datos locales del usuario. No hace falta Android Studio ni permisos de administrador.
2. `construir.ps1`: fabrica `salida\volumen-nocturno.apk`. El número de versión está dentro de ese guion.
3. Con el móvil enchufado y la depuración USB activada: `adb install -r salida\volumen-nocturno.apk`.

La clave de firma se crea sola la primera vez en la carpeta `firma`, que no se sube a GitHub. Si se pierde, para instalar una versión nueva hay que desinstalar antes la aplicación.

## Cómo está hecho

Nueve archivos Java en `src`, para Android 9 o posterior (el modo anticipado pide Android 10). La única biblioteca añadida es LiteRT, para el clasificador de sonidos. Las reglas para trabajar en el proyecto están en `CLAUDE.md`.

- `ServicioCalma.java`: el motor. Un servicio en primer plano con los dos modos.
  - Directo: un efecto `DynamicsProcessing` (compresor de una banda y limitador) sobre la sesión de audio 0, que es la salida general. Un `Visualizer` mide el nivel diez veces por segundo.
  - Anticipado: pide permiso de captura (`MediaProjection`), graba el sonido de las otras aplicaciones con `AudioRecord`, lo guarda en una cola de tramos de 20 milisegundos y lo emite con retraso por un `AudioTrack` del canal de alarma. Para cada tramo que sale mira los siguientes (hasta tres décimas) y va bajando la ganancia antes de que llegue el pico.
  - Los dos aprenden el nivel de la «voz normal» (función `aprender`): el nivel medio del último minuto. El umbral va unos decibelios por encima, según la fuerza elegida (tabla `NIVELES`). El anticipado mide sin los graves y decide con el nivel sostenido de las últimas tres décimas, para que una sílaba fuerte no cuente como pico.
  - Los dos apuntan en una «historia» lo que suena y lo que recortan; de ahí sale la gráfica.
- `MainActivity.java`: la pantalla, hecha por código, sin archivos de diseño.
- `Grafica.java`: la gráfica. `Tema.java`: los cinco temas de colores.
- `web/index.html`: la versión para el ordenador. Las cuentas del motor están ahora en tres sitios (Java, JavaScript y `pruebas/simular.py`): si se cambian en uno, hay que cambiarlas en los tres.

El volumen en el modo anticipado tiene dos maneras:

- Volumen natural (la buena). ChitON lee con `dumpsys audio` qué sesiones de audio hay, pone un efecto mudo sobre la de cada aplicación que suena, se excluye a sí mismo de la captura y emite por el canal de música. El volumen del móvil funciona como siempre. Necesita el permiso DUMP, que solo se da por cable: `adb shell pm grant io.github.em3ge.volumennocturno android.permission.DUMP`. En los Realme hay que activar antes «Desactivar supervisión de permisos» en las opciones de desarrollador.
- De reserva, si falta ese permiso. Se silencia el canal de música entero, sin mover su paso, y se emite por el de alarma. ChitON sigue las teclas escuchando los cambios de volumen de los dos canales (con un vídeo sonando van a música; sin él, este móvil las manda a la alarma) y sujeta la alarma un paso por debajo del máximo.

## Dónde está ahora

Versión 3.22 (código 38), del 28 de noviembre de 2026, compilada y SIN probar en el móvil. En el móvil del dueño está la 3.21. La 3.22 trae los arreglos de una revisión de código hecha con la extensión Everything Claude Code (revisores de seguridad, de fallos callados y de Android):

- La música ya no se queda silenciada si el encendido falla a medias, si el motor anticipado o el clasificador se caen (sus hilos van envueltos y pasan al modo directo), ni si Android rearranca el servicio por su cuenta: ahora solo devuelve el volumen y se para.
- No se cierra el modelo del clasificador mientras su hilo lo usa; no se abren dos sesiones de volumen.
- Volumen natural: las reparaciones con prioridad alta, comprobadas, y las que fallan se quedan apuntadas; la sesión se apunta en disco antes de callarla; un solo manejador de fallos.
- Auriculares: el volumen de llamada de antes ya no se pierde al quitarlos.
- Con la ventaja de 0,1 s no se usa el clasificador (llegaba tarde) y el menú lo dice.
- Las órdenes de prueba solo las acepta quien tenga el permiso DUMP (el ordenador por cable), y `construir.ps1` falla si DUMP se cuela en el paquete de Google Play.
- La web y `pruebas/simular.py` tienen otra vez las cuentas de la aplicación, salvo el clasificador.

De la 3.9 a la 3.21 (27 y 28 de noviembre): auriculares probados, pruebas de oído con un micrófono en el ordenador (`pruebas/escuchar.py`, `pruebas/voz.py`, `pruebas/video.py`), reaprender al cambiar de vídeo, pantalla rehecha, cinco idiomas (`Idioma.java`, `textos/`, `pruebas/textos.py`), registro de la noche (`Diario.java`) y todo lo de Google Play en la carpeta `play` (guía en `subir-y-prueba-cerrada.md`).

Lo que sigue es la historia de versiones anteriores.

Versión 3.2, instalada en el móvil del dueño (Android 16) y probada por cable el 26 de noviembre de 2026. La aplicación se llama ahora ChitON (la carpeta, el paquete y el archivo .aab conservan sus nombres).

La 3.0 añadió el clasificador de sonidos (`Clasificador.java`, YAMNet con LiteRT): en el móvil carga y reconoció los aplausos de un programa real; los umbrales están puestos a ojo. La 3.1, lo de Google Play (apunta a Android 16, paquete .aab, pantalla de borde a borde), la animación de inicio, la ayuda «Cómo funciona», el buzón de sugerencias y «Acerca de». La 3.2, el volumen para quien no tenga el permiso DUMP: una sesión de medios con volumen remoto (`abrirSesion`) recibe las teclas; probado retirando el permiso con `adb shell pm revoke` y devolviéndolo después. Lo de la tienda está en la carpeta `play` del proyecto: `pasos.md` dice qué falta.

Versión 3.4, instalada en el móvil y probada por cable el 26 de noviembre de 2026. Añade sobre la 3.2: horario (`Horario.java`; probado: se apaga solo a la hora de fin y espera fuera de hora), puente para las aplicaciones que no dejan capturar su sonido (`revisarPuente`; SIN probar, porque en el móvil no se encontró ninguna que bloquee: Chrome no bloquea), buzón con dirección, licencias dentro de la aplicación y temas con nombre propio.

Fallo serio corregido en la 3.4: con el «volumen natural», si se mata la aplicación de golpe, los silencios puestos sobre otras aplicaciones se quedan en el sistema de sonido del móvil. Quedó callada una aplicación de cámaras. Ahora ese modo es experimental y está apagado de fábrica; el método normal es silenciar el canal de música y abrir una sesión de medios propia. Al abrirse, la aplicación repasa y quita silencios que hubieran quedado. Norma al probar: apagar ChitON con la luna antes de reinstalar, y mirar después con `adb shell dumpsys media.audio_flinger` que no queden efectos «Dynamics Processing» con cero clientes.

Versión 2.2, instalada en el móvil del dueño (Android 16), con el permiso DUMP ya concedido. La 2.2 añadió la pantalla de «Permisos y privacidad» (sale la primera vez y está en el engranaje). Medido el 26 de noviembre con un programa de humor real y fuerza «Fuerte»: en 45 segundos, ningún instante salió más de 7 decibelios por encima de la voz normal, que es el tope de ese nivel. La 2.1 pasó los ajustes a un engranaje con menú desplegable, añadió cinco temas de colores (`Tema.java`) y quitó el botón de comparar.

Hay además una versión para el ordenador: `web/index.html`, una página sola para Chrome o Edge de escritorio. Captura el sonido de una pestaña (la calla con `suppressLocalAudioPlayback`), lo pasa por el mismo motor, escrito en JavaScript dentro de un AudioWorklet, y lo emite. Se abre con `abrir_web.ps1` o con doble clic. Comprobado: carga sin errores y su prueba interna (`#prueba` al final de la dirección) da lo mismo que `pruebas/simular.py`. Sin probar: la captura real con un vídeo, que pide elegir la pestaña a mano.

El móvil avisa de «Riesgos detectados con ChitON» (es el gestor de seguridad de Realme, por los permisos de captura). Si se pulsa «Corregir ahora» puede quitar permisos o la aplicación.

La 1.9 añadió, porque quedaban picos, un tope para los golpes secos (ningún instante pasa de la voz normal más 12, 9 o 7 decibelios según la fuerza) y cambió la voz normal al nivel medio del último minuto, para que un público ruidoso no cuente como voz. Solo está comprobado con `pruebas/simular.py`; con un programa real, sin medir. La 2.0 rehízo la pantalla: sencilla, sin pitido de prueba, con los ajustes plegados.

La 1.8 trae el «volumen natural» (ver «Cómo está hecho»). Probado en el móvil por cable: las teclas mueven el volumen normal de multimedia, la alarma no se toca, el efecto mudo queda puesto sobre la sesión de YouTube y a ChitON le sigue llegando el sonido (la gráfica y el registro lo muestran). Falta que el dueño confirme de oído que no se oye doble.

Lo que sigue, sobre la bajada, viene de la 1.7 y no ha cambiado.

La 1.6 se probó de oído y el dueño no notó que bajara los aplausos ni la música alta. Hubo dos causas. La primera se vio con `pruebas/simular.py`: se bajaba la voz, sílaba a sílaba, tanto como los picos. La segunda salió al medir en el móvil con una charla real: si el vídeo empezaba flojo, se tomaba por voz normal un nivel demasiado bajo y se le quitaban unos 20 decibelios a la propia voz.

La 1.7 corrige las dos. Medida en el móvil con esa charla (registro propio, minuto y medio): la voz normal se asienta en unos diez segundos, la voz queda sin tocar y las risas del público bajan entre 4 y 7 decibelios. Falta la prueba de oído del dueño con sus programas.

Lo que sigue se comprobó con la 1.6.

Comprobado en el móvil real, con capturas de pantalla, el registro del teléfono y pulsaciones simuladas por cable:

- El modo anticipado captura el sonido de su YouTube con la música silenciada.
- La gráfica enseña el pico por venir y el recorte.
- Las teclas de volumen suben y bajan el volumen de ChitON, con vídeo y sin él.
- Al cerrar de golpe y volver a abrir, la música y la alarma vuelven a como estaban.

Sin comprobar:

- Que la 1.7 se note de oído con los programas del dueño. Con la charla de prueba las risas solo pasaban 2 o 3 decibelios del umbral; unos aplausos fuertes deberían bajar más, pero no se ha medido.
- Que el modo anticipado suene limpio, sin doble sonido ni cortes, y que el directo recorte en este móvil.
- El retraso real del modo anticipado: a la ventaja elegida se suma lo que tarda el teléfono en capturar y emitir, y eso no está medido.

Versión 3.7 (27 de noviembre de 2026), compilada y SIN probar en el móvil: arregla los auriculares. Sin el permiso DUMP, lo corregido salía con uso «alarma»; con auriculares Android suena las alarmas también por el altavoz y, si hay música activa (aunque esté silenciada), las limita en los auriculares a unos −36 dB. Ahora, con auriculares, `crearPista()` sale con uso «voz» (`USAGE_VOICE_COMMUNICATION`) y `setPreferredDevice` a los auriculares; `ponerVoz()` pone el canal de voz en el paso más bajo que llega al nivel de la música y el resto se ajusta en la señal; `reponerVoz()` lo devuelve al apagar si siguen los mismos auriculares. Un `AudioDeviceCallback` cambia la salida en marcha (el bucle crea la pista nueva) y, al quitarlos, calla lo que quedaba en cola. Dudas que solo resuelve el móvil: si con auriculares Bluetooth de volumen absoluto el silencio de la música baja también el volumen del propio auricular, y si la capa del fabricante manda las teclas al canal de voz.

Versión 3.8 (27 de noviembre de 2026), compilada y SIN probar en el móvil. En `bucleAnticipado`: medida con ponderación K (BS.1770, coeficientes de 48 kHz) solo para el volumen constante (la de picos sigue con el filtro de 800 Hz); `vozOido` se aprende con lo que no es pico (unos 15 s), y la ganancia `sube` va a `OBJETIVO − vozOido` (−21, de −9 a +12 dB) a 0,5 dB/s; limitador por tramo mirando el tramo siguiente (tope 29 000). `teclaDelUsuario()` ajusta `aprendido` (−6 a +4 dB, ajuste `aprendido`), que se suma al umbral y al tope de golpes. Temporizador (`dormir`, minutos): los últimos min(10 min, un tercio) baja hasta 40 dB y apaga. Pantalla: tutorial por páginas, menú con «Volumen constante», «Temporizador para dormir», «Olvidar lo que he aprendido» e «Invítame a un café» (solo si existe `assets/donar.txt`, que `construir.ps1` mete solo en el .apk). La simulación de Python y la web no tienen aún el volumen constante ni lo aprendido.

## Qué falta

1. Instalar y probar la 3.22 en el móvil.
2. Grabar el vídeo de los servicios en primer plano (`bash pruebas/video-servicio.sh`).
3. Subir a la prueba cerrada de Google Play y mantener 12 probadores 14 días (`play/probadores.md`).
4. Pedir el acceso a producción (`play/solicitar-produccion.md`).
5. Probar en otros móviles, y el puente con una aplicación que bloquee la captura.
6. Partir `ServicioCalma.java` y `MainActivity.java` y sacar las cuentas a una pieza que se pueda probar en el ordenador.
7. Botón en los ajustes rápidos.

## Idea pendiente: bajar por lo que es

Investigado el 26 de noviembre de 2026. Para distinguir voz y música de aplausos, risas y ruidos, lo que encaja es YAMNet, un clasificador de 521 clases de sonido que corre en el móvil: mira trozos de casi un segundo a 16 kHz y tarda unos 12 milisegundos por trozo en un móvil reciente. Con la ventaja de un segundo, ChitON sabría qué viene antes de que suene. Obliga a meter una biblioteca con código nativo (el paquete pasaría de decenas de KB a varios MB) y a cambiar el guion de construcción. RNNoise aísla solo la voz y trataría la música como ruido. Separar de verdad las fuentes en directo sigue siendo cosa de laboratorio. Sin hacer; antes hay que medir si la 1.9 basta.

## Cómo se depura

Con el móvil enchufado:

- `adb logcat -d -t 4000`, filtrando por « Chiton »: el registro propio (con `-s Chiton:I` a veces sale vacío en este móvil). Cada cinco segundos dice el nivel capturado, el habitual, lo que baja y, de esos cinco segundos, lo más que se pasó del umbral y la mayor bajada; y apunta cada tecla de volumen y el volumen resultante.
- `python pruebas/simular.py`, en el ordenador: repite las cuentas del motor con una señal fabricada de voz y aplausos. Las cuentas están copiadas a mano de `ServicioCalma.java`: si se cambian allí, hay que cambiarlas en el guion.
- `adb shell dumpsys audio`: el estado de cada canal de volumen (silenciado o no, y su paso) y qué aplicaciones están sonando.
- `adb shell input keyevent 24` y `25`: simulan subir y bajar volumen.
- `adb shell screencap` y `adb pull`: una captura de la pantalla para ver la gráfica.
- `adb shell dumpsys package <paquete>`: dice si una aplicación deja capturar su sonido (`ALLOW_AUDIO_PLAYBACK_CAPTURE`).

## Cosas técnicas que costó averiguar

- Desde otra aplicación no se puede retrasar el vídeo: cuanta más ventaja se da al sonido, más desfase con la imagen. Por eso la ventaja es ajustable.
- Con el canal de música silenciado, la tecla de bajar cambia el paso sin quitar el silencio, y la de subir lo quita. El paso real solo se conoce por el aviso de cambio de volumen que difunde Android, porque la consulta normal devuelve cero mientras está silenciado.
- Android pide de nuevo el permiso de captura cada vez que se enciende el modo anticipado; no se puede guardar.
- El servicio tiene que declararse de tipo «proyección» además de «reproducción», y ponerse en primer plano antes de pedir la captura.
- Las aplicaciones que prohíben la captura (suelen ser las de música y vídeo de pago) llegan como silencio. No hay forma de distinguirlo de una pausa: ChitON avisa y no cambia de modo solo.
- Los guiones de PowerShell van sin acentos a propósito: PowerShell 5 los estropea en archivos sin marca de codificación.
