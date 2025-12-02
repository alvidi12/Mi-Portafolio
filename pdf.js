(function () {
  const btnGenerar = document.getElementById("btnGenerarPDF");
  const btnCerrarModal = document.getElementById("btnCerrarModal");
  const btnImprimir = document.getElementById("btnImprimir");
  const btnDescargar = document.getElementById("btnDescargar");
  const modal = document.getElementById("modalPDF");
  const iframe = document.getElementById("vistaPDF");

  if (!btnGenerar || !modal || !iframe) return;

  const contenedor = document.querySelector(".container");
  if (!contenedor) return;

  function activarModoImpresion() {
    document.body.classList.add("modo-impresion");
  }
  function desactivarModoImpresion() {
    document.body.classList.remove("modo-impresion");
  }

  async function generarPDFTexto() {
    activarModoImpresion();

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const marginX = 20;
    const marginY = 20;
    const maxLineWidth = pageWidth - marginX * 2;
    const lineHeight = 7.2;
    const headerHeight = 45;

    // === ENCABEZADO ===
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.text("Andy Villarroel Díaz", marginX, 25);

    // Subtítulo (dos líneas)
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "normal");
    pdf.text("Ingeniero en Automatización y Control Industrial", marginX, 33);
    pdf.text("Técnico en Desarrollo de Software", marginX, 39);
    pdf.text("github.com/alvidi12", marginX, 46);

pdf.setTextColor(0, 0, 0);

// Línea más delgada, bajada y extendida a todo el ancho
pdf.setLineWidth(0.2);
pdf.line(marginX, 49, pageWidth - marginX, 49);


    // Avatar (opcional)
    try {
      const img = await fetch("imagen/avatar.png");
      const blob = await img.blob();
      const reader = new FileReader();
      await new Promise((resolve) => {
        reader.onload = () => {
          pdf.addImage(reader.result, "PNG", pageWidth - 50, 10, 30, 30);
          resolve();
        };
        reader.readAsDataURL(blob);
      });
    } catch {
      console.warn("Avatar no disponible, continuando sin imagen...");
    }

    // TEXTO BASE 
    const textoPlano = contenedor.innerText.replace(/\n{3,}/g, "\n\n").trim();
    const lineas = pdf.splitTextToSize(textoPlano, maxLineWidth);
    let cursorY = headerHeight + marginY;
    let seccionActual = "perfil"; // control de contexto

    // FUNCIONES AUXILIARES 
    function checkPage(extra = 0) {
  if (cursorY + lineHeight + extra > pageHeight - marginY) {
    pdf.addPage();
    cursorY = marginY;
  }
}

// TÍTULO PRINCIPAL DE SECCIÓN 
function dibujarTitulo(titulo) {
  checkPage(15);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(13);
  pdf.text(titulo, marginX, cursorY);
  const yLinea = cursorY + 3;
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(0.2); // igual al encabezado
  pdf.line(marginX, yLinea, pageWidth - marginX, yLinea); // línea delgada completa
  cursorY += lineHeight + 3;
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
}


// PUNTO (subtítulo o tecnología/proyecto) 
function dibujarPunto(titulo) {
  checkPage();
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.text(`• ${titulo}`, marginX, cursorY);
  cursorY += lineHeight * 1.3; // espacio extra tras cada punto
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);
}


    // PROCESAMIENTO DEL TEXTO 
    for (let i = 0; i < lineas.length; i++) {
      const linea = lineas[i].trim();

      if (linea === "") continue;

      checkPage();

      // DETECCIÓN DE TÍTULOS PRINCIPALES 
// Usamos coincidencias exactas o inicio de línea para evitar falsos positivos
if (/^\s*(mi )?perfil profesional/i.test(linea) && seccionActual !== "perfil") {
  seccionActual = "perfil";
  dibujarTitulo("Perfil Profesional");
  continue;
}

// Acepta solo líneas que comienzan con “Tecnologías”
if (/^\s*tecnolog/i.test(linea) && seccionActual !== "tecnologias") {
  seccionActual = "tecnologias";
  dibujarTitulo("Tecnologías y Herramientas");
  continue;
}

// Coincide solo con línea que comienza por “Proyectos” o “PROYECTOS”
if (/^\s*proyectos\b/i.test(linea) && seccionActual !== "proyectos") {
  seccionActual = "proyectos";
  dibujarTitulo("Proyectos");
  continue;
}


      // DETECCIÓN DE SUBSECCIONES (TECNOLOGÍAS)
      if (seccionActual === "tecnologias") {
        if (/kotlin/i.test(linea)) {
          dibujarPunto("Kotlin (Android Studio)");
          continue;
        }
        if (/git\b/i.test(linea)) {
          dibujarPunto("Git (Bash / GitHub)");
          continue;
        }
        if (/siemens|s7-1200/i.test(linea)) {
          dibujarPunto("PLC Siemens - SIMATIC S7-1200 (TIA Portal)");
          continue;
        }
        if (/delta/i.test(linea)) {
          dibujarPunto("PLC Delta (WPLSoft)");
          continue;
        }
        if (/c\+\+/i.test(linea)) {
          dibujarPunto("C++ (Arduino IDE)");
          continue;
        }
        if (/python/i.test(linea)) {
          dibujarPunto("Python (Raspberry Pi)");
          continue;
        }
        if (/pic|atmel|microchip|lenguaje c/i.test(linea)) {
          dibujarPunto("C (PICkit 3 / Atmel)");
          continue;
        }
      }
      
      // DETECCIÓN DE SUBSECCIONES (PROYECTOS)
      if (seccionActual === "proyectos") {

        if (!pdf._ultimoProyecto) pdf._ultimoProyecto = "";

        // Proyecto 1 — Sistema electrónico remoto
        if (/electr[oó]nico remoto/i.test(linea) && pdf._ultimoProyecto !== "electronico") {
          dibujarPunto("Sistema electrónico remoto");
          pdf._ultimoProyecto = "electronico";
          continue;
        }

        // Proyecto 2 — Cámara portátil para inspección
        if (/c[aá]mara port[aá]til|inspecci[oó]n/i.test(linea) && pdf._ultimoProyecto !== "camara") {
          dibujarPunto("Cámara portátil para inspección");
          pdf._ultimoProyecto = "camara";
          continue;
        }

        // Proyecto 3 — Sistema de monitoreo remoto
        if (/monitoreo remoto|c[aá]maras ip/i.test(linea) && pdf._ultimoProyecto !== "monitoreo") {
          dibujarPunto("Sistema de monitoreo remoto");
          pdf._ultimoProyecto = "monitoreo";
          continue;
        }

        // Proyecto 4 — Ecommerce
        if (/e[- ]?commerce|compras online|comic-shop/i.test(linea) && pdf._ultimoProyecto !== "ecommerce") {
          dibujarPunto("Ecommerce");
          pdf._ultimoProyecto = "ecommerce";
          continue;
        }
      }

      // OMITIR ENLACE GITHUB REPETIDO DEL CONTENEDOR
      if (/github\.com\/alvidi12/i.test(linea)) {
        continue;
      }
      
      // IMPRESIÓN DE TEXTO NORMAL 
      const textoEnvuelto = pdf.splitTextToSize(linea, maxLineWidth);
      textoEnvuelto.forEach((l) => {
        checkPage();
        pdf.text(l, marginX, cursorY);
        cursorY += lineHeight * 1.05;
      });
    }

    desactivarModoImpresion();
    return pdf;
  }

  // EVENTOS
  btnGenerar.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      const pdf = await generarPDFTexto();
      const blob = pdf.output("blob");
      const url = URL.createObjectURL(blob);
      iframe.src = url;
      modal.classList.remove("hidden");
    } catch (err) {
      console.error("Error generando PDF:", err);
      alert("Error al generar el PDF. Revise la consola.");
    }
  });

  btnDescargar.addEventListener("click", async (e) => {
    e.preventDefault();
    try {
      const pdf = await generarPDFTexto();
      pdf.save("CV_Andy_Villarroel_Diaz.pdf");
    } catch (err) {
      console.error("Error al descargar PDF:", err);
    }
  });

  btnCerrarModal.addEventListener("click", () => {
    modal.classList.add("hidden");
    iframe.src = "";
  });

  btnImprimir.addEventListener("click", () => {
    if (iframe.contentWindow) iframe.contentWindow.print();
  });
})();
