// APP.JS - LÓGICA COMPLETA Y FUNCIONAL DE EDUCSEX

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. MODO CLARO / MODO OSCURO
  // ==========================================
  const btnThemeToggle = document.getElementById('btnThemeToggle');
  const htmlElem = document.documentElement;

  if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
      const currentTheme = htmlElem.getAttribute('data-bs-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      htmlElem.setAttribute('data-bs-theme', newTheme);

      btnThemeToggle.innerHTML = newTheme === 'dark'
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    });
  }

  // ==========================================
  // 2. SIMULADOR DE MÉTODOS ANTICONCEPTIVOS
  // ==========================================
  const methodSelect = document.getElementById('methodSelect');
  const methodTitle = document.getElementById('methodTitle');
  const methodDesc = document.getElementById('methodDesc');
  const effectivenessRate = document.getElementById('effectivenessRate');
  const effectivenessBar = document.getElementById('effectivenessBar');
  const itsBadge = document.getElementById('itsBadge');
  const methodTip = document.getElementById('methodTip');

  const methodData = {
    condon: {
      title: "Condón Masculino / Femenino",
      desc: "Funda de látex que impide el paso de espermatozoides y microorganismos. Es el único método de barrera con doble protección.",
      rate: "98%",
      barWidth: "98%",
      barColor: "bg-success",
      itsText: "SÍ PREVIENE ITS",
      itsClass: "bg-success",
      tip: "Se debe colocar antes de cualquier contacto genital y revisar siempre la fecha de caducidad."
    },
    implante: {
      title: "Implante Subdérmico",
      desc: "Varilla flexible colocada bajo la piel del brazo que libera hormonas para evitar la ovulación de forma continua.",
      rate: "99.9%",
      barWidth: "99.9%",
      barColor: "bg-success",
      itsText: "NO PREVIENE ITS",
      itsClass: "bg-danger",
      tip: "Altamente eficaz contra embarazos, pero debe combinarse con condón para prevenir infecciones de transmisión sexual."
    },
    pildora: {
      title: "Pastillas Anticonceptivas (Diarias)",
      desc: "Tratamiento hormonal diario que inhibe la ovulación si se toma exactamente a la misma hora todos los días.",
      rate: "91%",
      barWidth: "91%",
      barColor: "bg-primary",
      itsText: "NO PREVIENE ITS",
      itsClass: "bg-danger",
      tip: "Requiere disciplina estricta de horario para mantener su nivel óptimo de protección."
    },
    ritmo: {
      title: "Método del Ritmo (Calendario)",
      desc: "Intento de calcular los días fértiles basándose en el calendario menstrual. Muy inestable e inseguro en jóvenes.",
      rate: "76%",
      barWidth: "76%",
      barColor: "bg-warning",
      itsText: "NO PREVIENE ITS",
      itsClass: "bg-danger",
      tip: "No es confiable en la adolescencia debido a las irregularidades naturales del ciclo menstrual."
    }
  };

  if (methodSelect) {
    methodSelect.addEventListener('change', (e) => {
      const data = methodData[e.target.value];
      if (!data) return;

      methodTitle.textContent = data.title;
      methodDesc.textContent = data.desc;
      effectivenessRate.textContent = data.rate;
      effectivenessBar.style.width = data.barWidth;
      effectivenessBar.className = `progress-bar progress-bar-striped progress-bar-animated ${data.barColor}`;

      itsBadge.textContent = data.itsText;
      itsBadge.className = `badge ${data.itsClass} fs-6`;
      methodTip.textContent = data.tip;
    });
  }

  // ==========================================
  // 3. DESPLEGABLE DE TARJETAS DE MITOS
  // ==========================================
  const mythCards = document.querySelectorAll('.myth-card');
  mythCards.forEach(card => {
    card.addEventListener('click', () => {
      const answer = card.querySelector('.myth-answer');
      if (answer) {
        answer.classList.toggle('d-none');
      }
    });
  });

  // ==========================================
  // 4. QUIZ INTERACTIVO MULTI-PREGUNTA
  // ==========================================
  const questionBlocks = document.querySelectorAll('.quiz-question-block');
  const scoreBadge = document.getElementById('scoreBadge');

  let questionResults = Object.fromEntries(Array.from(questionBlocks, (block, index) => [String(index + 1), false]));
  let quizSavedForRun = false;

  questionBlocks.forEach(block => {
    const options = block.querySelectorAll('.quiz-opt');
    const feedback = block.querySelector('.quiz-feedback');
    const optionsContainer = block.querySelector('.quiz-options');
    const qIndex = optionsContainer ? optionsContainer.getAttribute('data-qindex') : null;

    options.forEach(btn => {
      btn.addEventListener('click', () => {
        const isCorrect = btn.getAttribute('data-correct') === 'true';

        options.forEach(b => {
          b.classList.remove('btn-success', 'btn-danger', 'btn-outline-secondary');
          b.classList.add('btn-outline-secondary');
        });

        if (isCorrect) {
          btn.classList.remove('btn-outline-secondary');
          btn.classList.add('btn-success');
          feedback.className = 'quiz-feedback mt-2 p-2 rounded-3 alert alert-success d-block small';
          feedback.innerHTML = '<i class="fa-solid fa-circle-check me-1"></i><strong>¡Respuesta Correcta!</strong>';
          if (qIndex) questionResults[qIndex] = true;
        } else {
          btn.classList.remove('btn-outline-secondary');
          btn.classList.add('btn-danger');
          feedback.className = 'quiz-feedback mt-2 p-2 rounded-3 alert alert-danger d-block small';
          feedback.innerHTML = '<i class="fa-solid fa-circle-xmark me-1"></i><strong>Incorrecta.</strong> Revisa la guía previa.';
          if (qIndex) questionResults[qIndex] = false;
        }

        // Actualizar la puntuación global según el número de preguntas
        const totalCorrect = Object.values(questionResults).filter(v => v === true).length;
        if (scoreBadge) {
          scoreBadge.textContent = `Puntuación: ${totalCorrect} / ${questionBlocks.length}`;
          scoreBadge.className = totalCorrect >= 3
            ? 'badge bg-success rounded-pill fs-6'
            : 'badge bg-warning text-dark rounded-pill fs-6';
        }
        if (!quizSavedForRun && Object.keys(questionResults).every(k => questionResults[k] !== false || questionResults[k] === false) &&
            window.EducSexAccount?.configured) {
          const answered = Object.keys(questionResults).length;
          const allAnswered = Array.from(document.querySelectorAll('.quiz-question-block')).every(b =>
            b.querySelector('.quiz-feedback') && !b.querySelector('.quiz-feedback').classList.contains('d-none'));
          if (allAnswered) {
            quizSavedForRun = true;
            window.EducSexAccount.saveQuiz(totalCorrect, answered);
          }
        }
      });
    });
  });

  // ==========================================
  // 5. CECYAYUDANDO: asistente educativo local, sin API externa
  const chatDrawer = document.getElementById('chatDrawer');
  const btnFabChat = document.getElementById('btnFabChat');
  const btnOpenChat = document.getElementById('btnOpenChat');
  const btnCloseChat = document.getElementById('btnCloseChat');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');
  const chatHistory = [];
  function toggleChat() { if (!chatDrawer) return; chatDrawer.classList.toggle('open'); if (chatDrawer.classList.contains('open')) setTimeout(() => chatInput?.focus(), 150); }
  if (btnFabChat) btnFabChat.addEventListener('click', toggleChat);
  if (btnOpenChat) btnOpenChat.addEventListener('click', toggleChat);
  if (btnCloseChat) btnCloseChat.addEventListener('click', toggleChat);
  function appendMessage(text, who='bot') {
    const div=document.createElement('div');
    div.className=who==='user'?'chat-msg user-msg bg-success text-white p-3 rounded-3 small align-self-end ms-auto shadow-sm':'chat-msg bot-msg bg-body-tertiary border p-3 rounded-3 small shadow-sm';
    div.style.maxWidth='90%'; div.style.whiteSpace='pre-line'; div.textContent=text; chatMessages.appendChild(div); chatMessages.scrollTop=chatMessages.scrollHeight; return div;
  }
  // CecyAyudando funciona sin Gemini ni API. Respuestas educativas locales.
  // Para preguntas fuera del catálogo, reconoce el límite en lugar de fingir una IA general.
  function localKnowledge(text) {
    const q = text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const has = (...terms) => terms.some(term => q.includes(term));
    const answers = [
      {keys:['menstruacion','regla','periodo','ciclo menstrual','sangrado menstrual'], answer:'MENSTRUACIÓN Y CICLO\n\nLa menstruación es el sangrado que ocurre cuando el cuerpo elimina el revestimiento del útero. Un ciclo se cuenta desde el primer día de una menstruación hasta el primer día de la siguiente. En adolescentes puede ser irregular, especialmente durante los primeros años.\n\nLleva un registro de las fechas y de cómo te sientes. Busca orientación de salud si el sangrado es muy abundante, el dolor te impide hacer tus actividades, pasan varios meses sin menstruación o notas un cambio que te preocupa. La menstruación no es algo sucio ni debe causar vergüenza.'},
      {keys:['pubertad','cambios del cuerpo','vello','acne','acné','desarrollo'], answer:'PUBERTAD\n\nLa pubertad es una etapa en la que el cuerpo cambia por efecto de las hormonas. Puede incluir crecimiento, cambios en la piel, vello, cambios en la voz, desarrollo de los senos o genitales y cambios emocionales. No todas las personas cambian al mismo tiempo ni de la misma manera.\n\nNo existe un único ritmo “correcto”. Si un cambio te preocupa o tienes molestias, puedes hablar con personal de salud.'},
      {keys:['embarazo','sintomas de embarazo','síntomas de embarazo','retraso menstrual','prueba de embarazo'], answer:'EMBARAZO Y PRUEBAS\n\nLos síntomas por sí solos no confirman un embarazo. Una prueba de orina suele ser más fiable desde el primer día de retraso menstrual; si no sabes cuándo debía llegar tu periodo, hazla alrededor de 21 días después de la relación de riesgo. Sigue las instrucciones del producto.\n\nSi hubo sexo sin protección recientemente o falló un método, busca orientación cuanto antes sobre anticoncepción de emergencia. Si la prueba es positiva, acude a un servicio de salud para recibir información y atención sin juicios.'},
      {keys:['vih','sida'], answer:'VIH Y SIDA\n\nEl VIH es un virus que afecta el sistema inmunitario. SIDA es una etapa avanzada de la infección por VIH que puede prevenirse con diagnóstico y tratamiento oportunos. Tener VIH no significa necesariamente tener SIDA.\n\nEl VIH no se transmite por abrazar, compartir alimentos, usar el mismo baño ni convivir. Se transmite por determinados fluidos corporales. Las pruebas permiten conocer el estado; existen tratamientos eficaces y herramientas de prevención. Consulta un servicio de salud para pruebas, orientación y opciones preventivas.'},
      {keys:['its','infeccion de transmision','infecciones de transmision','clamidia','gonorrea','sifilis','herpes','vph'], answer:'INFECCIONES DE TRANSMISIÓN SEXUAL (ITS)\n\nLas ITS pueden transmitirse durante el contacto sexual. Algunas no producen síntomas, por eso las pruebas y la prevención son importantes. El condón reduce el riesgo de muchas ITS, aunque no elimina por completo las que pueden transmitirse por contacto de piel no cubierta.\n\nExisten ITS bacterianas, virales y parasitarias; algunas se curan y otras se controlan con tratamiento. No tomes medicamentos por tu cuenta: consulta para recibir pruebas y tratamiento adecuados.'},
      {keys:['vacuna vph','vph','papiloma'], answer:'VPH\n\nEl virus del papiloma humano (VPH) es muy común. Algunos tipos pueden causar verrugas y otros se relacionan con ciertos cánceres. La vacunación ayuda a prevenir infecciones por los tipos más importantes y es más útil antes de la exposición.\n\nPregunta en tu centro de salud por el esquema de vacunación vigente en México. El condón reduce el riesgo, pero no lo elimina por completo porque el VPH también puede afectar piel no cubierta.'},
      {keys:['consentimiento','presion','obligar','me obliga','violencia sexual','no quiero'], answer:'CONSENTIMIENTO Y RESPETO\n\nEl consentimiento debe ser libre, claro, informado y puede retirarse en cualquier momento. El silencio, el miedo, la presión, las amenazas o estar inconsciente no significan consentimiento. Nadie tiene derecho a obligarte a realizar algo que no quieres.\n\nSi alguien te presiona o te hace sentir inseguridad, busca apoyo de una persona adulta de confianza o de un servicio especializado. Si estás en peligro inmediato, acude a emergencias o a un lugar seguro.'},
      {keys:['orientacion sexual','identidad de genero','identidad de género','diversidad','lgbt'], answer:'DIVERSIDAD Y RESPETO\n\nLa orientación sexual se refiere a la atracción afectiva o sexual que una persona puede sentir. La identidad de género es la vivencia interna del género. Son conceptos distintos y cada persona merece respeto, privacidad y trato digno.\n\nNo es necesario etiquetarte ni decidir nada por presión. Puedes hacer preguntas y buscar orientación sin recibir burlas ni discriminación.'},
      {keys:['aborto','interrupcion del embarazo','interrupción del embarazo'], answer:'ORIENTACIÓN SOBRE EMBARAZO\n\nSi tienes dudas sobre un embarazo o las opciones disponibles, mereces información clara, confidencialidad conforme a la ley y atención sin juicios. Las normas y servicios pueden variar según el lugar y la situación. Lo más seguro es hablar con personal de salud acreditado o un servicio oficial de orientación. No tomes medicamentos ni sigas remedios recomendados en redes sin atención profesional.'},
      {keys:['derechos sexuales','derechos reproductivos','derechos'], answer:'DERECHOS SEXUALES Y REPRODUCTIVOS\n\nIncluyen recibir información científica y comprensible, decidir de manera libre e informada, acceder a servicios de salud, vivir sin violencia ni discriminación, proteger la privacidad y expresar dudas sin vergüenza. Nadie debe presionarte para iniciar una relación, embarazarte o usar un método específico.'},
      {keys:['metodos anticonceptivos','métodos anticonceptivos','que metodos','tipos de anticonceptivos','cual metodo','comparar metodos'], answer:'MÉTODOS ANTICONCEPTIVOS\n\n• Implante: varilla que coloca personal capacitado; es muy eficaz y dura varios años según el producto. Puede cambiar el sangrado.\n• DIU: existe de cobre y hormonal; ambos son muy eficaces y de larga duración.\n• Inyección: se aplica en el intervalo indicado por el servicio de salud.\n• Pastillas, parche y anillo: requieren seguir las indicaciones de uso.\n• Condón externo o interno: método de barrera que también reduce el riesgo de muchas ITS.\n• Métodos de fertilidad: requieren seguimiento cuidadoso y son más sensibles a errores.\n\nLa mayoría de los métodos no protegen contra ITS. No hay un método ideal para todas las personas; personal de salud puede ayudarte a comparar eficacia, efectos, preferencias y disponibilidad.'},
      {keys:['anticoncepcion de emergencia','anticoncepción de emergencia','pastilla del dia','pastilla del día','sexo sin proteccion','sexo sin protección','se rompio el condon','se rompió el condón'], answer:'ANTICONCEPCIÓN DE EMERGENCIA\n\nSi hubo sexo sin protección o falló el método, busca orientación cuanto antes. Hay opciones de emergencia y el tiempo de uso depende del método; algunas pueden utilizarse hasta cinco días después, pero cuanto antes se atienda, mejor.\n\nNo interrumpe un embarazo ya establecido ni protege contra ITS o relaciones posteriores. Consulta hoy mismo a un servicio de salud para saber qué opción está disponible y es adecuada.'},
      {keys:['condon','preservativo'], answer:'USO Y PROTECCIÓN DEL CONDÓN\n\nEl condón externo o interno reduce el riesgo de embarazo y de muchas ITS cuando se usa correctamente durante toda la relación. Usa uno nuevo cada vez, revisa empaque y caducidad, y no uses dos a la vez. Los aceites pueden dañar los condones de látex; los lubricantes a base de agua o silicona suelen ser compatibles. Ningún método elimina por completo todos los riesgos.'},
      {keys:['efectos secundarios','efectos adversos','implante','diu','pastillas','pildoras','inyeccion','parche','anillo'], answer:'EFECTOS Y ELECCIÓN DE MÉTODOS\n\nLos efectos dependen del método y de cada persona. Algunos métodos hormonales pueden cambiar el sangrado o causar dolor de cabeza, náusea o sensibilidad mamaria. El DIU de cobre puede hacer la menstruación más abundante o dolorosa al principio. No todas las personas presentan efectos.\n\nLa elección depende de tu salud, preferencias y acceso. No suspendas un tratamiento ni te automediques por una respuesta de internet; consulta a personal de salud.'},
      {keys:['centro de salud','clinica','clínica','medico','médico','donde ir','dónde ir','villa victoria'], answer:'¿DÓNDE PUEDO RECIBIR ATENCIÓN?\n\nPuedes acudir a una unidad de salud pública de Villa Victoria y preguntar por planificación familiar, servicios amigables para adolescentes, anticoncepción, pruebas de ITS y orientación. Los horarios y servicios cambian; confírmalos directamente. En la sección “Centros y Mapas” encontrarás referencias para localizar unidades. Pregunta qué servicios ofrecen, si necesitas cita y cómo protegen tu privacidad.'},
      {keys:['flujo vaginal','secrecion','secreción','olor vaginal','comezon','picazon','picazón'], answer:'CAMBIOS EN EL FLUJO O MOLESTIAS\n\nEl flujo vaginal puede cambiar durante el ciclo, pero un olor fuerte nuevo, picazón, ardor, dolor o un cambio notable pueden necesitar valoración. No te automediques ni uses duchas vaginales. Algunas infecciones no presentan síntomas. Acude a un servicio de salud para recibir orientación y, si hace falta, pruebas.'},
      {keys:['prueba its','prueba de its','pruebas de its','cuando hacerme prueba','cuando hacer prueba','ventana de deteccion'], answer:'PRUEBAS DE ITS\n\nEl momento adecuado depende de la infección y de la prueba. Una prueba demasiado pronto puede no detectar una infección reciente. Explica al personal de salud cuándo ocurrió la posible exposición para que te indique qué prueba corresponde y si debes repetirla. Puedes pedir atención sin juicios y preguntar cómo se protege tu privacidad.'},
      {keys:['riesgo de embarazo','puedo quedar embarazada','embarazarme','embarazo por liquido preseminal','liquido preseminal','líquido preseminal'], answer:'POSIBILIDAD DE EMBARAZO\n\nPuede existir riesgo si espermatozoides llegan a la vagina, incluso si no hubo eyaculación dentro. El riesgo depende de lo ocurrido y del momento del ciclo; no es posible calcularlo con certeza solo por chat. Si ocurrió recientemente, busca orientación cuanto antes sobre anticoncepción de emergencia. Una prueba suele ser más fiable desde el primer día de retraso o alrededor de 21 días después si no sabes cuándo esperar tu periodo.'},
      {keys:['pastilla olvidada','olvide la pastilla','olvidé la pastilla','olvide tomar','olvidé tomar'], answer:'OLVIDO DE UNA PASTILLA\n\nQué hacer depende del tipo de pastilla, cuántas dosis olvidaste y en qué parte del envase estás. Revisa el instructivo del producto y consulta a personal de salud o farmacia. Mientras aclaras la indicación, pregunta si necesitas usar condón y si corresponde anticoncepción de emergencia. No tomes dosis adicionales sin revisar las instrucciones específicas.'},
      {keys:['inyeccion anticonceptiva','inyección anticonceptiva','se me paso la inyeccion','se me pasó la inyección'], answer:'INYECCIÓN ANTICONCEPTIVA\n\nLa fecha de aplicación depende del tipo de inyección. Si se retrasó, la protección puede cambiar y la recomendación depende del tiempo transcurrido y del producto. Revisa tu tarjeta o comprobante y consulta al servicio que la aplicó; pregunta si necesitas condón temporalmente o anticoncepción de emergencia.'},
      {keys:['vacuna','vacunacion','vacunación','vacuna contra vph'], answer:'VACUNACIÓN Y PREVENCIÓN\n\nLas vacunas ayudan a prevenir algunas infecciones, incluido el VPH y la hepatitis B. Pregunta en tu centro de salud por el esquema vigente en México y revisa si tienes dosis pendientes. La vacunación no sustituye el uso de condón ni las pruebas indicadas.'},
      {keys:['relacion sana','relación sana','noviazgo','celos','controla mi celular','me revisa el celular'], answer:'RELACIONES RESPETUOSAS\n\nUna relación sana se basa en respeto, confianza, comunicación, libertad y límites. Nadie debe controlar tus amistades, contraseñas, ropa o decisiones, ni presionarte para compartir imágenes íntimas. Si sientes miedo o control, habla con una persona adulta de confianza o un servicio de apoyo. Si hay peligro inmediato, busca ayuda de emergencia.'},
      {keys:['soy menor','menor de edad','puedo ir al centro de salud','sin mis papas','sin mis padres','confidencialidad'], answer:'ATENCIÓN PARA ADOLESCENTES Y PRIVACIDAD\n\nPuedes acudir a un servicio de salud y preguntar por atención amigable para adolescentes, confidencialidad, consentimiento y los servicios disponibles. Las reglas pueden depender del servicio y de la situación; pide que te expliquen tus derechos y cómo manejarán tu información antes de compartir datos personales. Si hay violencia o peligro, busca apoyo de una persona adulta segura o de un servicio especializado.'},
      {keys:['que es la ovulacion','qué es la ovulación','ovulacion','ovulación','dias fertiles','días fértiles'], answer:'OVULACIÓN Y DÍAS FÉRTILES\n\nLa ovulación es cuando un ovario libera un óvulo. El momento puede variar de un ciclo a otro, especialmente cuando los ciclos son irregulares. Los cálculos de calendario no predicen con seguridad la ovulación y no son una garantía para evitar un embarazo. Si necesitas prevenirlo, consulta métodos anticonceptivos eficaces y recuerda que el condón también reduce el riesgo de muchas ITS.'},
      {keys:['dolor durante relaciones','dolor al tener relaciones','sangrado despues','sangrado después'], answer:'DOLOR O SANGRADO\n\nEl dolor o sangrado después de un contacto sexual puede tener distintas causas y merece atención si se repite, es intenso o te preocupa. Busca valoración de salud, especialmente si hay fiebre, dolor fuerte, desmayo o sangrado abundante. Nadie debe presionarte a continuar una actividad que te causa dolor o que no deseas.'}
    ];
    for (const item of answers) if (has(...item.keys)) return item.answer;
    if (/\b(hola|buenos dias|buenas tardes|buenas noches|que onda|hey)\b/.test(q))
      return '¡Hola! 💚 Soy CecyAyudando. Puedo orientarte sobre salud sexual y reproductiva, métodos anticonceptivos, menstruación, embarazo, ITS, consentimiento, derechos y prevención. ¿Qué te gustaría saber?';
    if (has('gracias','muchas gracias')) return '¡De nada! 💚 Puedes preguntar con confianza. Recuerda que esta información es educativa y no sustituye la atención de personal de salud.';
    if (has('privacidad','anonimo','anónimo','guardan mis datos','datos personales'))
      return 'El chat local procesa tu pregunta en tu propio navegador y no la envía a Gemini ni la guarda en Supabase. Evita compartir nombres, direcciones, teléfonos o datos que te identifiquen. Si usas una cuenta, Supabase almacena únicamente los datos necesarios para tu perfil y resultados de cuestionarios.';
    return 'Claro, te ayudo. 💚 Para darte una respuesta confiable, dime un poco más: ¿tu duda es sobre anticonceptivos, menstruación, embarazo, ITS, consentimiento, derechos o atención médica? No necesitas compartir tu nombre ni datos personales. Si se trata de una urgencia, dolor intenso, sangrado abundante o peligro inmediato, busca atención médica o ayuda de una persona adulta de confianza.';
  }
  async function getBotResponse(text) {
    return localKnowledge(text);
  }
  async function sendChatMessage(text) {
    if(!text||!chatMessages||!chatInput) return; appendMessage(text,'user'); chatHistory.push({role:'user',content:text}); chatInput.value=''; chatInput.disabled=true;
    const typing=document.createElement('div'); typing.className='chat-msg bot-msg bg-body-tertiary border p-3 rounded-3 small chat-typing'; typing.setAttribute('aria-label','CecyAyudando está escribiendo'); typing.innerHTML='<span></span><span></span><span></span>'; chatMessages.appendChild(typing); chatMessages.scrollTop=chatMessages.scrollHeight;
    const reply=await getBotResponse(text); typing.remove(); appendMessage(reply); chatHistory.push({role:'assistant',content:reply}); chatInput.disabled=false; chatInput.focus();
  }
  if(chatForm) chatForm.addEventListener('submit',e=>{e.preventDefault();const text=chatInput.value.trim();if(text) sendChatMessage(text);});
  document.querySelectorAll('.chat-prompt').forEach(button=>button.addEventListener('click',()=>sendChatMessage(button.textContent.trim())));

  // Guía interactiva de orientación inicial: no diagnostica ni elige por la persona.
  const routePriority = document.getElementById('routePriority');
  const routeRoutine = document.getElementById('routeRoutine');
  const routeSupport = document.getElementById('routeSupport');
  const routeResult = document.getElementById('routeResult');
  const btnRouteAdvice = document.getElementById('btnRouteAdvice');
  const btnRouteChat = document.getElementById('btnRouteChat');
  function buildRouteAdvice() {
    if (!routeResult) return;
    const priority = routePriority?.value || 'both';
    const routine = routeRoutine?.value || 'unsure';
    const support = routeSupport?.value || 'learn';
    let title = 'Tu siguiente paso';
    let details = [];
    if (priority === 'both') {
      title = 'Prioridad: doble protección';
      details.push('Aprende a usar correctamente el condón externo o interno para reducir el riesgo de embarazo y de muchas ITS.');
      details.push('Si también deseas mayor eficacia anticonceptiva, pregunta en un centro de salud por implante, DIU, pastillas o inyección y considera combinarlos con condón.');
    } else if (priority === 'pregnancy') {
      title = 'Prioridad: prevenir embarazo';
      details.push('El implante y los DIU suelen ser de las opciones más eficaces en uso habitual porque no requieren recordar una dosis diaria.');
      details.push('Un profesional puede revisar tus preferencias, antecedentes y posibles interacciones antes de elegir. Estos métodos no protegen contra ITS.');
    } else if (priority === 'hormonefree') {
      title = 'Prioridad: opciones sin hormonas';
      details.push('Pregunta por el DIU de cobre y los métodos de barrera. El DIU de cobre es muy eficaz y de larga duración; el condón también reduce el riesgo de muchas ITS.');
      details.push('Los métodos de conocimiento de la fertilidad requieren aprendizaje y seguimiento cuidadoso y son más sensibles a errores.');
    } else {
      title = 'Prioridad: actuar pronto';
      details.push('Si hubo sexo sin protección o falló el método, busca hoy orientación sobre anticoncepción de emergencia: cuanto antes, mejor. Algunas opciones tienen ventanas de hasta 5 días y no todas son iguales.');
      details.push('La anticoncepción de emergencia no protege contra ITS ni las relaciones posteriores. Consulta también si necesitas pruebas o atención por una exposición.');
    }
    if (routine === 'long') details.push('Por tu preferencia de larga duración, infórmate sobre implante y DIU (de cobre u hormonal).');
    if (routine === 'daily') details.push('Si puedes mantener una rutina diaria, puedes preguntar por pastillas; también compara parche, anillo o inyección según disponibilidad e indicación.');
    if (routine === 'simple') details.push('Si prefieres algo que se usa en cada relación, aprende sobre condón externo o interno y practica cómo colocarlo correctamente.');
    if (support === 'provider') details.push('Pregunta en consulta: eficacia en uso habitual, efectos secundarios, interacciones con medicamentos, costo, disponibilidad y qué hacer si olvidas una dosis.');
    if (support === 'urgent' && priority !== 'emergency') details.push('Como necesitas orientación por algo reciente, no esperes a que aparezcan síntomas: contacta pronto a un servicio de salud.');
    routeResult.innerHTML = `<h3>${title}</h3><ul>${details.map(item => `<li>${item}</li>`).join('')}</ul><p class="small mb-0 text-muted"><strong>Importante:</strong> esta guía es educativa, no es diagnóstico ni prescripción. La mejor opción depende de tu salud y preferencias. El condón es el método que también reduce el riesgo de muchas ITS.</p>`;
    routeResult.classList.remove('d-none');
  }
  btnRouteAdvice?.addEventListener('click', buildRouteAdvice);
  btnRouteChat?.addEventListener('click', () => {
    if (chatDrawer && !chatDrawer.classList.contains('open')) chatDrawer.classList.add('open');
    const prompt = `Ayúdame a comparar métodos anticonceptivos. Mi prioridad es ${routePriority?.selectedOptions[0]?.text || 'conocer opciones'}, prefiero ${routeRoutine?.selectedOptions[0]?.text || 'aún no sé'} y necesito ${routeSupport?.selectedOptions[0]?.text || 'información general'}. Explica opciones, eficacia relativa, protección contra ITS y qué preguntar en un centro de salud.`;
    sendChatMessage(prompt);
  });
  const btnClearChat = document.getElementById('btnClearChat');
  btnClearChat?.addEventListener('click', () => {
    chatHistory.length = 0;
    if (chatMessages) chatMessages.innerHTML = '<div class="chat-msg bot-msg bg-body-tertiary border p-3 rounded-3 small">Chat limpio. ¡Hola de nuevo! Pregúntame lo que necesites sobre salud sexual, métodos anticonceptivos o prevención.</div>';
  });

});
