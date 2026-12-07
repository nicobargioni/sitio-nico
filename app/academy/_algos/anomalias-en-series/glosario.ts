import type { Glosario } from "@/app/academy/_kit";

/** Términos propios de la lección de anomalías en series (se suman al glosario base). */
export const GLOSARIO: Glosario = {
  "serie-temporal": {
    termino: "Serie temporal",
    def: "Una lista de mediciones ordenadas en el tiempo, una por día, por hora o por mes.",
    ejemplo: "Las visitas diarias de un sitio durante seis meses.",
  },
  anomalia: {
    termino: "Anomalía",
    def: "Un valor que se aleja de lo que esperabas para ese momento, más de lo que explica el ruido de todos los días.",
    ejemplo: "Un miércoles con la mitad de las visitas de los miércoles anteriores.",
  },
  "search-console": {
    termino: "Search Console",
    sigla: "GSC · Google Search Console",
    def: "La herramienta gratuita de Google que te muestra cuántos clics e impresiones recibe tu sitio desde el buscador.",
  },
  estacionalidad: {
    termino: "Estacionalidad",
    def: "Un patrón que se repite con un ritmo fijo: cada semana, cada mes o cada año.",
    ejemplo: "Un diario tiene menos lectores todos los domingos.",
  },
  discover: {
    termino: "Google Discover",
    def: "El feed de notas que Google muestra en el celular sin que busques nada. Una nota que entra ahí puede multiplicar las visitas por un día.",
  },
  "valor-esperado": {
    termino: "Valor esperado",
    def: "Lo que tendría que haber pasado ese día si fuera un día normal, calculado con lo que pasó en días comparables.",
    ejemplo: "Para un martes, la mediana de los tres martes anteriores.",
  },
  "desvio-estandar": {
    termino: "Desvío estándar",
    def: "Cuánto se alejan los datos de su promedio, en las mismas unidades que los datos. Con datos en campana, dos de cada tres quedan a menos de un desvío.",
  },
  mediana: {
    termino: "Mediana",
    def: "El valor del medio cuando ordenás los datos. Un dato gigante no la mueve, a diferencia del promedio.",
    ejemplo: "La mediana de 100, 110 y 900 es 110; el promedio es 370.",
  },
  "escala-logaritmica": {
    termino: "Logaritmo",
    def: "Una forma de medir diferencias como proporciones: con logaritmos, pasar de 100 a 110 y de 1.000 a 1.100 es la misma distancia.",
    ejemplo: "Un residuo de 0,10 en logaritmo es casi un 10 % por encima de lo esperado.",
  },
  "puntaje-z": {
    termino: "Puntaje z",
    def: "Cuántas veces el tamaño típico del ruido se alejó un dato de lo esperado. Pone en la misma escala días, series y sitios distintos.",
    ejemplo: "z = −4: el día quedó cuatro ruidos típicos por debajo de lo esperado.",
  },
  umbral: {
    termino: "Umbral",
    def: "El corte a partir del cual algo dispara una alarma. Bajarlo atrapa más problemas y también molesta más.",
  },
  banda: {
    termino: "Banda de lo esperable",
    def: "La franja alrededor del valor esperado dentro de la cual un día cuenta como normal. Lo que sale de la banda se avisa.",
  },
  "falso-positivo": {
    termino: "Falsa alarma (falso positivo)",
    def: "Una alarma que suena cuando no pasaba nada raro.",
    ejemplo: "Te despierta el aviso de caída y era un feriado.",
  },
  "alerta-perdida": {
    termino: "Alerta perdida (falso negativo)",
    def: "Un problema real que pasó sin que la alarma sonara.",
    ejemplo: "La medición estuvo rota un día entero y nadie se enteró hasta fin de mes.",
  },
  robusto: {
    termino: "Robusto",
    def: "Un cálculo que casi no cambia si unos pocos datos son disparatados.",
    ejemplo: "La mediana es robusta; el promedio no.",
  },
  mad: {
    termino: "MAD",
    sigla: "MAD · median absolute deviation, desvío mediano absoluto",
    def: "La mediana de las distancias de cada dato a la mediana. Mide el ruido típico sin que los datos extremos lo inflen.",
    ejemplo: "Multiplicado por 1,4826, coincide con el desvío estándar cuando los datos tienen forma de campana.",
  },
  enmascaramiento: {
    termino: "Enmascaramiento",
    def: "Cuando una anomalía grande infla la medida del ruido y entonces las anomalías más chicas parecen normales.",
  },
  eco: {
    termino: "Eco de una anomalía",
    def: "Cuando un día raro entra en el cálculo de lo esperado de los días siguientes y los hace parecer raros a ellos.",
    ejemplo: "Un viernes con el triple de visitas sube lo esperado de los tres viernes siguientes.",
  },
  stl: {
    termino: "STL",
    sigla: "STL · Seasonal-Trend decomposition using Loess",
    def: "Un método que parte una serie en tendencia, estacionalidad y resto, usando promedios locales que se pueden volver robustos.",
  },
  loess: {
    termino: "Loess",
    def: "Una curva suave que se arma ajustando pequeñas rectas en ventanas que se van corriendo por los datos.",
  },
  "seasonal-hybrid-esd": {
    termino: "Seasonal Hybrid ESD",
    sigla: "S-H-ESD · Extreme Studentized Deviate estacional híbrido",
    def: "El método que publicó Twitter: saca la estacionalidad, usa mediana y MAD para medir el resto y aplica una prueba que va sacando los valores extremos de a uno.",
  },
  feriado: {
    termino: "Feriado",
    def: "Un día que el calendario vuelve distinto. Para el tráfico de un medio, se parece a un domingo aunque caiga en jueves.",
  },
  "cambio-de-regimen": {
    termino: "Cambio de régimen",
    def: "Cuando la serie pasa a vivir en otro nivel o con otro patrón a partir de una fecha, y no vuelve sola.",
    ejemplo: "Después de un update de Google, el sitio queda con 12 % menos de tráfico todos los días.",
  },
  "core-update": {
    termino: "Core update",
    def: "Un cambio grande en cómo Google ordena los resultados. Google lo anuncia y tarda semanas en terminar de aplicarse.",
    ejemplo: "El core update de marzo de 2024 empezó el 5 de marzo y terminó el 19 de abril.",
  },
  cusum: {
    termino: "CUSUM",
    sigla: "CUSUM · cumulative sum, suma acumulada",
    def: "Una alarma que va sumando los desvíos chicos día tras día y suena cuando la suma pasa un límite. Detecta corrimientos que ningún día por separado delata.",
  },
  "punto-de-cambio": {
    termino: "Punto de cambio",
    def: "La fecha en la que la serie cambia de nivel. Se busca el corte que mejor separa un antes y un después.",
  },
  "comparaciones-multiples": {
    termino: "Comparaciones múltiples",
    def: "Si hacés la misma prueba muchas veces, alguna va a dar «rara» por azar aunque todo esté bien.",
    ejemplo: "Con 500 páginas y una alarma que se equivoca 1 vez cada 100, esperás 5 falsas alarmas por día.",
  },
  "fatiga-de-alertas": {
    termino: "Fatiga de alertas",
    def: "Cuando suenan tantas alarmas falsas que el equipo deja de mirarlas, y la verdadera pasa de largo.",
  },
  "arranque-en-frio": {
    termino: "Arranque en frío",
    def: "Los primeros días de una serie, cuando todavía no hay historia suficiente para calcular lo esperado.",
  },
  nab: {
    termino: "NAB",
    sigla: "NAB · Numenta Anomaly Benchmark",
    def: "Un conjunto público de 58 series con anomalías marcadas por personas, publicado por la empresa Numenta en 2015 para comparar detectores.",
  },
  "ventana-etiquetada": {
    termino: "Ventana etiquetada",
    def: "Un tramo de fechas que alguien marcó a mano como «acá pasó algo». Una alarma dentro de la ventana cuenta como acierto.",
  },
};
