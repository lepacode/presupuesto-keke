// === GENERACIÓN DE PDF DEL PRESUPUESTO ===

function generatePDF(clientName, clientPhone, budgetData) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Configuración de colores
    const primaryColor = [26, 26, 26]; // #1a1a1a
    const accentColor = [22, 163, 74]; // #16a34a
    const mutedColor = [102, 102, 102]; // #666666

    let yPosition = 20;

    // === ENCABEZADO ===
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('PRESUPUESTO KEKÉ', 105, yPosition, { align: 'center' });

    yPosition += 15;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...mutedColor);
    doc.text('Propuesta comercial personalizada', 105, yPosition, { align: 'center' });

    // Línea separadora
    yPosition += 5;
    doc.setDrawColor(224, 224, 224);
    doc.line(20, yPosition, 190, yPosition);

    // === DATOS DEL CLIENTE ===
    yPosition += 10;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...primaryColor);
    doc.text('DATOS DEL CLIENTE', 20, yPosition);

    yPosition += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nombre: ${clientName}`, 20, yPosition);

    yPosition += 6;
    doc.text(`Teléfono: ${clientPhone}`, 20, yPosition);

    // === CONTEXTO DEL EVENTO ===
    yPosition += 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('CONTEXTO DEL EVENTO', 20, yPosition);

    yPosition += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Tipo de Evento: ${budgetData.tipoEvento}`, 20, yPosition);

    yPosition += 6;
    doc.text(`Cantidad de Invitados: ${budgetData.invitados}`, 20, yPosition);

    // === SERVICIO BASE INCLUIDO ===
    yPosition += 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('SERVICIO BASE INCLUIDO', 20, yPosition);

    yPosition += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const serviciosIncluidos = [
        'Recepción Completa',
        'Mesa Dulce Artesanal',
        'Fin de Fiesta',
        'Personal de Cocina',
        'Vajilla y Mantelería',
        'Seguridad Privada'
    ];

    serviciosIncluidos.forEach(servicio => {
        doc.setTextColor(...accentColor);
        doc.text('•', 22, yPosition);
        doc.setTextColor(...primaryColor);
        doc.text(servicio, 27, yPosition);
        yPosition += 5;
    });

    // === SERVICIOS FIJOS ===
    yPosition += 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('SERVICIOS FIJOS POR EVENTO', 20, yPosition);

    yPosition += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Alquiler del Salón', 20, yPosition);
    doc.text('$700.000', 190, yPosition, { align: 'right' });

    yPosition += 6;
    doc.text('Iluminación', 20, yPosition);
    doc.text('$700.000', 190, yPosition, { align: 'right' });

    yPosition += 6;
    doc.text('Grupo Electrógeno', 20, yPosition);
    doc.text('$600.000', 190, yPosition, { align: 'right' });

    // === ISLAS SELECCIONADAS ===
    if (budgetData.islas && budgetData.islas.length > 0) {
        yPosition += 12;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text('ISLAS SELECCIONADAS', 20, yPosition);

        yPosition += 8;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        budgetData.islas.forEach(isla => {
            doc.text(isla.nombre, 20, yPosition);
            doc.text(isla.precio, 190, yPosition, { align: 'right' });
            yPosition += 6;
        });
    }

    // === MEJORAS Y EXTRAS ===
    yPosition += 7;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('MEJORAS Y EXTRAS', 20, yPosition);

    yPosition += 8;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);

    if (budgetData.plato) {
        doc.text(budgetData.plato.nombre, 20, yPosition);
        doc.text(budgetData.plato.precio, 190, yPosition, { align: 'right' });
        yPosition += 6;
    }

    if (budgetData.bebidas && budgetData.bebidas.length > 0) {
        budgetData.bebidas.forEach(bebida => {
            doc.text(bebida.nombre, 20, yPosition);
            doc.text(bebida.precio, 190, yPosition, { align: 'right' });
            yPosition += 6;
        });
    }

    if (budgetData.refuerzos && budgetData.refuerzos.length > 0) {
        budgetData.refuerzos.forEach(refuerzo => {
            doc.text(`${refuerzo.nombre} (AUTO)`, 20, yPosition);
            doc.text(refuerzo.precio, 190, yPosition, { align: 'right' });
            yPosition += 6;
        });
    }

    // === TOTAL ===
    yPosition += 10;
    doc.setDrawColor(224, 224, 224);
    doc.line(20, yPosition, 190, yPosition);

    yPosition += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...primaryColor);
    doc.text('TOTAL ESTIMADO', 20, yPosition);
    doc.setTextColor(...accentColor);
    doc.text(budgetData.total, 190, yPosition, { align: 'right' });

    yPosition += 8;
    doc.setFontSize(10);
    doc.setTextColor(...mutedColor);
    doc.setFont('helvetica', 'normal');
    doc.text(`Inversión por persona: ${budgetData.perPax}`, 20, yPosition);

    // === PIE DE PÁGINA ===
    doc.setFontSize(8);
    doc.setTextColor(...mutedColor);
    doc.text('Este presupuesto tiene una validez de 30 días desde su emisión.', 105, 280, { align: 'center' });
    doc.text(`Fecha de emisión: ${new Date().toLocaleDateString('es-AR')}`, 105, 285, { align: 'center' });

    // Descargar PDF sin abrirlo
    const fileName = `Presupuesto_${clientName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    const pdfBlob = doc.output('blob');

    // Crear link de descarga temporal
    const link = document.createElement('a');
    link.href = URL.createObjectURL(pdfBlob);
    link.download = fileName;
    link.style.display = 'none';

    // Agregar al DOM, hacer click y remover
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Liberar memoria
    setTimeout(() => URL.revokeObjectURL(link.href), 100);

    return true;
}
