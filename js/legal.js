/* Documentos legales (plantillas). Los datos del titular se configuran en js/config.js → LEGAL.
   IMPORTANTE: son textos base. Hazlos revisar por un abogado de tu país antes de operar. */
(function () {
  const C = window.CMP_CONFIG || {};
  const L = Object.assign({ name: "", id: "", address: "", email: "", country: "", law: "" }, C.LEGAL || {});
  const v = (x, ph) => (x ? x : `<mark>[${ph}]</mark>`);
  const B = () => v(C.BRAND, "Marca");
  const holder = () => `${v(L.name, "razón social o nombre del titular")}${L.id ? ", " + L.id : ` (<mark>[NIF/CIF/ID fiscal]</mark>)`}, con domicilio en ${v(L.address, "dirección")}`;
  const mail = () => v(L.email, "email de contacto");
  const VERSION = (window.CMP_DATA && window.CMP_DATA.TERMS_VERSION) || "1";

  const docs = {
    terminos: {
      title: "Términos y condiciones",
      body: () => `
<p>Versión ${VERSION}. Estos términos regulan el uso del sitio web de <b>${B()}</b> y la contratación de sus servicios. Al crear una cuenta o realizar un pedido declaras haberlos leído y aceptado.</p>
<h2>1. Quiénes somos</h2>
<p>El titular del sitio es ${holder()}. Contacto: ${mail()}.</p>
<h2>2. Qué ofrecemos</h2>
<p>Servicios digitales a medida: diseño gráfico, video, música y audio, páginas web y tiendas online, automatizaciones, gestión y planificación de redes sociales y campañas de anuncios, entre otros. Cada servicio indica sus opciones, precio, plazo estimado y lo que incluye. Los plazos son estimados y dependen de que nos entregues a tiempo la información y los materiales necesarios.</p>
<h2>3. Cuenta de usuario</h2>
<ul><li>Debes ser mayor de edad (o contar con autorización de tu representante legal) y facilitar datos veraces.</li><li>Eres responsable de la confidencialidad de tu contraseña y de la actividad de tu cuenta. Avísanos si sospechas un uso no autorizado.</li><li>Podemos suspender cuentas que incumplan estos términos o la <a href="#/legal/uso-aceptable">política de uso aceptable</a>.</li></ul>
<h2>4. Pedidos y precios</h2>
<p>El pedido se formaliza cuando lo envías desde la web. Los precios se muestran en la moneda indicada y, salvo que se indique lo contrario, pueden no incluir impuestos aplicables según tu país. Podemos rechazar o cancelar un pedido por error evidente de precio, imposibilidad de prestar el servicio o incumplimiento de estos términos; en ese caso se devuelve lo pagado.</p>
<h2>5. Pago</h2>
<p>El pago se realiza por los métodos indicados en la web (transferencia u otros que se habiliten). El trabajo se inicia, con carácter general, cuando se confirma el pago. Los servicios de suscripción se cobran de forma periódica hasta que los canceles.</p>
<h2>6. Entrega, revisión y cambios</h2>
<p>Te entregamos el trabajo por tu panel y por el chat. Desde ese momento queda <b>pendiente de verificación</b>: puedes <b>aprobarlo</b> o <b>solicitar cambios</b> indicando qué quieres modificar. Las rondas de cambios incluidas dependen de la opción contratada; los cambios adicionales o que alteren el encargo inicial pueden tener coste. Si no respondes en un plazo razonable (7 días), podremos considerar el trabajo aceptado.</p>
<h2>7. Propiedad intelectual</h2>
<ul><li>Una vez pagado íntegramente el pedido, te cedemos los derechos de uso del trabajo final entregado para el fin acordado, salvo los elementos de terceros (tipografías, bancos de imágenes o música con licencia, plantillas) que se rigen por su propia licencia.</li><li>Conservamos el derecho a mostrar el trabajo en nuestro portafolio y redes como muestra, salvo que nos pidas por escrito que no lo hagamos.</li><li>Los borradores, archivos de trabajo y propuestas no elegidas siguen siendo nuestros.</li><li>Tú garantizas que los materiales que nos entregues (logos, textos, fotos, música, videos) son tuyos o tienes permiso para usarlos, y nos mantienes indemnes frente a reclamaciones de terceros por ellos.</li></ul>
<h2>8. Resultados</h2>
<p>No garantizamos resultados concretos de ventas, seguidores, visitas, posicionamiento o rendimiento de anuncios, que dependen de factores ajenos a nosotros (plataformas, presupuesto, mercado). Prestamos el servicio con la diligencia profesional debida. <b>No vendemos seguidores, likes ni interacciones falsas.</b></p>
<h2>9. Desistimiento y reembolsos</h2>
<p>Los servicios se elaboran a medida según tus indicaciones. Si eres consumidor en la Unión Europea, al solicitar que iniciemos el servicio aceptas que, una vez completamente prestado, pierdes el derecho de desistimiento de 14 días. Antes de su inicio puedes desistir sin coste. El resto de casos se rige por nuestra <a href="#/legal/reembolsos">política de reembolsos y cambios</a>.</p>
<h2>10. Videollamadas</h2>
<p>Las reservas de videollamada duran 20 minutos y se hacen por la plataforma indicada en la reserva. Puedes cancelarlas desde tu panel. No se graban sin tu conocimiento.</p>
<h2>11. Responsabilidad</h2>
<p>En la medida permitida por la ley, nuestra responsabilidad total se limita al importe pagado por el servicio afectado, y no respondemos de daños indirectos, lucro cesante ni pérdida de datos. Nada de esto limita derechos irrenunciables de los consumidores ni la responsabilidad que no pueda excluirse legalmente.</p>
<h2>12. Disponibilidad del sitio y fuerza mayor</h2>
<p>Hacemos lo posible por mantener el sitio disponible, sin garantizarlo de forma ininterrumpida. No respondemos por incumplimientos causados por fuerza mayor o por fallos de proveedores externos (conexión, alojamiento, plataformas de terceros).</p>
<h2>13. Cambios en los términos</h2>
<p>Podemos actualizar estos términos. Te avisaremos de los cambios relevantes y, si procede, te pediremos que los aceptes de nuevo. Los pedidos ya realizados se rigen por la versión vigente al contratar.</p>
<h2>14. Ley aplicable</h2>
<p>Estos términos se rigen por la legislación de ${v(L.law || L.country, "país / jurisdicción")}. Si eres consumidor, conservas los derechos que te reconozca la ley de tu país de residencia. Para reclamaciones, escríbenos primero a ${mail()}.</p>`
    },
    privacidad: {
      title: "Política de privacidad",
      body: () => `
<p>Versión ${VERSION}. Explicamos qué datos personales tratamos, para qué y qué derechos tienes. Aplicamos los principios del Reglamento (UE) 2016/679 (RGPD) y normas equivalentes.</p>
<h2>1. Responsable</h2>
<p>${holder()}. Contacto de privacidad: ${mail()}.</p>
<h2>2. Datos que tratamos</h2>
<ul><li><b>Cuenta:</b> nombre, email, teléfono, empresa (opcional) y contraseña (almacenada cifrada; nunca la vemos).</li><li><b>Pedidos y pagos:</b> servicios contratados, importes, método y estado del pago, referencia. No almacenamos datos de tarjeta.</li><li><b>Comunicaciones:</b> mensajes del chat, archivos adjuntos y materiales que nos envías para tu proyecto.</li><li><b>Agenda:</b> reservas de videollamada y su tema.</li><li><b>Programas de afiliados y marca blanca:</b> código, comisiones, datos de cobro que indiques y datos de marca (logo, dominio).</li><li><b>Técnicos:</b> datos mínimos de funcionamiento (sesión, preferencias de tema, carrito). No usamos cookies de publicidad ni de seguimiento.</li></ul>
<h2>3. Para qué y con qué base legal</h2>
<ul><li>Gestionar tu cuenta, tus pedidos, entregas, soporte y videollamadas — <i>ejecución del contrato</i>.</li><li>Facturación, obligaciones fiscales y contables — <i>obligación legal</i>.</li><li>Seguridad, prevención del fraude y mejora del servicio — <i>interés legítimo</i>.</li><li>Enviarte novedades, promociones y formación por email, SMS o WhatsApp — <i>tu consentimiento</i>, que puedes retirar en cualquier momento.</li></ul>
<h2>4. Con quién compartimos datos (encargados del tratamiento)</h2>
<p>Solo con proveedores necesarios para prestar el servicio, bajo contrato:</p>
<ul><li><b>Supabase</b> (base de datos, autenticación y archivos; región de la Unión Europea).</li><li><b>Vercel</b> (alojamiento de la web).</li><li><b>GoHighLevel</b> (CRM y mensajería con clientes), si lo tenemos conectado.</li><li><b>Jitsi Meet</b> u otra plataforma de videollamada que se indique en tu reserva.</li><li>Proveedor de pagos, cuando se habilite.</li></ul>
<p>No vendemos tus datos. Algunos proveedores pueden estar fuera del Espacio Económico Europeo; en ese caso se apoyan en garantías adecuadas (cláusulas contractuales tipo u otras equivalentes).</p>
<h2>5. Cuánto tiempo los conservamos</h2>
<p>Mientras mantengas la cuenta y, después, durante los plazos legales de conservación (por ejemplo, fiscales) y el tiempo necesario para atender posibles reclamaciones. Los archivos de proyectos pueden eliminarse tras un tiempo razonable desde la entrega; pídenos una copia antes si la necesitas.</p>
<h2>6. Tus derechos</h2>
<p>Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad, y retirar consentimientos, escribiendo a ${mail()}. Si crees que no hemos tratado bien tus datos, puedes reclamar ante la autoridad de protección de datos de tu país.</p>
<h2>7. Seguridad</h2>
<p>Usamos conexión cifrada (HTTPS), control de acceso por roles y permisos, políticas de seguridad a nivel de base de datos, archivos privados con enlaces temporales y contraseñas cifradas. Ningún sistema es infalible; si ocurre una brecha que te afecte, te lo notificaremos conforme a la ley.</p>
<h2>8. Menores</h2>
<p>El servicio no está dirigido a menores de 16 años. Si detectamos datos de un menor sin autorización, los eliminaremos.</p>
<h2>9. Cambios</h2>
<p>Si actualizamos esta política, publicaremos la nueva versión aquí y te avisaremos si el cambio es relevante.</p>`
    },
    cookies: {
      title: "Política de cookies y almacenamiento",
      body: () => `
<p>Versión ${VERSION}. Este sitio <b>solo usa almacenamiento técnico necesario</b> para funcionar. No usamos cookies de publicidad, analítica de terceros ni seguimiento entre sitios.</p>
<h2>Qué guardamos en tu navegador</h2>
<ul><li><b>Sesión de acceso</b> (necesaria): mantiene tu sesión iniciada de forma segura.</li><li><b>Carrito y pedido en curso</b> (necesario): para no perder lo que estás comprando.</li><li><b>Preferencia de tema</b> (claro/oscuro) y aviso de cookies.</li><li><b>Código de recomendación</b> (afiliados, 30 días) y <b>tienda de revendedor</b>, si llegas desde un enlace de ese tipo.</li></ul>
<p>Al ser almacenamiento estrictamente necesario, no requiere consentimiento previo, pero te informamos de él. Si en el futuro añadimos analítica o publicidad, te pediremos tu consentimiento antes. Puedes borrar estos datos desde los ajustes de tu navegador; al hacerlo se cerrará tu sesión.</p>`
    },
    reembolsos: {
      title: "Política de reembolsos y cambios",
      body: () => `
<p>Versión ${VERSION}. Queremos que quedes satisfecho/a y que las reglas sean claras.</p>
<h2>Antes de empezar el trabajo</h2>
<p>Si todavía no hemos iniciado tu pedido, puedes cancelarlo y te devolvemos el importe íntegro.</p>
<h2>Durante la producción</h2>
<p>Si ya hemos empezado, devolvemos la parte proporcional al trabajo aún no realizado. El trabajo ya realizado y aprobado en fases no es reembolsable.</p>
<h2>Cambios y revisiones</h2>
<p>Al entregarte el trabajo puedes aprobarlo o pedir cambios desde tu panel. Cada opción incluye un número de rondas de cambios (indicado en el servicio). Los cambios que sean un encargo distinto del original se presupuestan aparte.</p>
<h2>Cuando no cumplimos lo acordado</h2>
<p>Si no entregamos lo contratado o lo entregado no corresponde sustancialmente a lo acordado y no podemos corregirlo en un plazo razonable, te reembolsamos lo pagado por ese servicio.</p>
<h2>Servicios digitales a medida</h2>
<p>Una vez entregado y aprobado el trabajo —o completamente prestado el servicio con tu consentimiento expreso—, no hay reembolso por simple cambio de opinión. Esto no afecta a los derechos que la ley te reconozca como consumidor.</p>
<h2>Servicios de publicidad y marketing (Meta, TikTok, Google, YouTube, email, influencers)</h2>
<p><b>La inversión en anuncios se paga aparte</b>, directamente a cada plataforma, desde tu propia cuenta publicitaria; nuestro precio es solo por la creación, gestión y optimización de las campañas. <b>No garantizamos resultados concretos</b> (alcance, clics, ventas o posiciones): dependen de tu sector, tu oferta, tu presupuesto y de las decisiones de cada plataforma. Las cifras que mostramos en las muestras son ilustrativas. Las cuentas publicitarias y sus datos son tuyos. Cumplimos las políticas de cada plataforma y la normativa de publicidad y protección de datos; no compramos seguidores, reseñas ni interacciones falsas. Los envíos de email y WhatsApp solo se hacen a contactos que han dado su consentimiento.</p>
<h2>Suscripciones (packs, planificador, gestión de redes, audiencia)</h2>
<p>Puedes cancelar cuando quieras; la cancelación surte efecto al final del periodo ya pagado. Avísanos antes de la siguiente renovación. No se reembolsan periodos ya iniciados salvo incumplimiento por nuestra parte.</p>
<h2>Presupuesto de anuncios</h2>
<p>El dinero que inviertes en anuncios se paga a la plataforma publicitaria (Meta, TikTok, Google…) y no es reembolsable por nosotros. Nuestra tarifa de gestión se rige por lo anterior.</p>
<h2>Cómo solicitarlo</h2>
<p>Escríbenos por el chat de tu panel o a ${mail()} indicando la referencia del pedido. Respondemos en un máximo de 5 días laborables y los reembolsos se hacen por el mismo medio de pago, cuando es posible.</p>`
    },
    "uso-aceptable": {
      title: "Política de uso aceptable",
      body: () => `
<p>Versión ${VERSION}. Para mantener un servicio seguro y legal, no trabajamos con ciertos contenidos ni usos.</p>
<h2>No aceptamos encargos ni materiales que</h2>
<ul><li>Sean ilegales, fraudulentos o engañosos, incluida publicidad falsa o estafas.</li><li>Infrinjan derechos de autor, marcas, imagen o privacidad de terceros (música, logos o fotos sin licencia).</li><li>Contengan odio, acoso, violencia, contenido sexual explícito, contenido que involucre a menores de forma inapropiada, o promuevan autolesiones.</li><li>Promuevan drogas ilegales, armas, apuestas sin licencia o productos regulados sin los permisos necesarios.</li><li>Suplanten a personas u organizaciones.</li></ul>
<h2>Interacciones falsas</h2>
<p><b>No vendemos ni gestionamos seguidores, likes, vistas, reseñas o comentarios falsos o comprados</b>, ni usamos bots para ello, porque incumplen las normas de las plataformas y la regulación de publicidad y consumo. Nuestro servicio de audiencia se basa en contenido y anuncios que llegan a personas reales.</p>
<h2>Uso de la plataforma</h2>
<ul><li>No intentes acceder a cuentas o datos de otros, vulnerar la seguridad ni sobrecargar el servicio.</li><li>No uses el chat para spam, acoso o contenido ilícito.</li><li>Respeta los límites de tu plan (por ejemplo, publicaciones del planificador).</li></ul>
<h2>Consecuencias</h2>
<p>Podemos rechazar pedidos, retirar contenido y suspender o cerrar cuentas que incumplan esta política, y colaborar con las autoridades cuando la ley lo exija.</p>`
    },
    programas: {
      title: "Condiciones de afiliados y marca blanca",
      body: () => `
<p>Versión ${VERSION}. Estas condiciones se suman a los <a href="#/legal/terminos">términos generales</a> para quienes participan en el programa de afiliados o crean su propia tienda de marca blanca.</p>
<h2>Programa de afiliados</h2>
<ul><li>Ganas una comisión (porcentaje indicado en tu panel) sobre los pedidos <b>pagados</b> de las personas que se registran con tu enlace, durante 12 meses desde su registro.</li><li>La comisión se genera cuando el pedido pasa a «pagado» y se anula si el pago se revierte o el pedido se cancela o reembolsa.</li><li>No puedes recomendarte a ti mismo ni a cuentas que controles para cobrar comisión.</li><li>Prohibido el spam, la publicidad engañosa, usar nuestra marca de forma que induzca a confusión o prometer resultados que no podamos garantizar. Debes indicar de forma clara que recibes una comisión cuando recomiendes el servicio, como exige la normativa de publicidad.</li><li>Las comisiones se pagan por el método que indiques, una vez superado el importe mínimo y verificado el cobro. Eres responsable de tus impuestos.</li><li>Podemos modificar el porcentaje para nuevos pedidos y retirar a afiliados que incumplan estas condiciones, anulando comisiones obtenidas de forma fraudulenta.</li></ul>
<h2>Marca blanca (revendedores)</h2>
<ul><li>Tu tienda debe ser aprobada antes de activarse. Puedes poner tu nombre, logo, colores y dominio, sin infringir marcas ni derechos de terceros.</li><li>Los clientes que se registran en tu tienda quedan asociados a ti y recibes el margen acordado sobre sus pedidos pagados.</li><li>Nosotros producimos y entregamos el trabajo; tú te ocupas de captar y atender a tus clientes. Eres responsable de lo que prometas a ellos y de cumplir la normativa de consumo, privacidad y publicidad aplicable en tu actividad.</li><li>Respecto a los datos de tus clientes, actuamos como proveedor que presta el servicio; tú y nosotros cumpliremos la normativa de protección de datos que corresponda a cada rol.</li><li>Podemos pausar o cerrar una tienda por incumplimiento de estas condiciones o de la <a href="#/legal/uso-aceptable">política de uso aceptable</a>.</li></ul>`
    }
  };

  window.CMP_LEGAL = {
    version: VERSION,
    list: [["terminos", "Términos y condiciones"], ["privacidad", "Política de privacidad"], ["cookies", "Cookies"], ["reembolsos", "Reembolsos y cambios"], ["uso-aceptable", "Uso aceptable"], ["programas", "Afiliados y marca blanca"]],
    page(key) {
      const d = docs[key]; if (!d) return null;
      const nav = this.list.map(([k, l]) => `<a class="${k === key ? "on" : ""}" href="#/legal/${k}">${l}</a>`).join("");
      return `<section class="s legal"><div class="wrap narrow"><div class="legal-nav">${nav}</div><h1>${d.title}</h1><div class="legal-body">${d.body()}</div>
        <p class="muted" style="margin-top:28px"><small>Última actualización: versión ${VERSION}. Consultas: ${mail()}</small></p></div></section>`;
    }
  };
})();
