// Sistema de gestión de leads para TechNova S.A. - VERSIÓN MEJORADA

class LeadManager {
    constructor() {
        this.leads = this.loadLeads();
    }

    loadLeads() {
        const stored = localStorage.getItem('technova_leads');
        return stored ? JSON.parse(stored) : [];
    }

    saveLeads() {
        localStorage.setItem('technova_leads', JSON.stringify(this.leads));
    }

    addLead(leadData) {
        const newLead = {
            id: Date.now(),
            ...leadData,
            fecha: new Date().toISOString(),
            estado: 'nuevo',
            origen: 'chatbot',
            ip: this.getUserIP(), // Simulación
            userAgent: navigator.userAgent
        };
        this.leads.push(newLead);
        this.saveLeads();
        this.notifySalesTeam(newLead);
        this.sendConfirmationEmail(newLead); // Simulación
        return newLead;
    }

    getUserIP() {
        // Simulación - en producción usaría una API
        return '190.84.xxx.xxx';
    }

    sendConfirmationEmail(lead) {
        console.log(`📧 Email de confirmación enviado a: ${lead.email}`);
        // Simular envío de correo
        setTimeout(() => {
            console.log(`✅ Correo enviado a ${lead.email} - Asunto: Tu cotización TechNova S.A.`);
        }, 1000);
    }

    notifySalesTeam(lead) {
        // Mostrar notificación en consola
        console.log('📢 NUEVO LEAD CAPTURADO:', lead);
        
        // Simular envío a WhatsApp Business
        this.simulateWhatsAppNotification(lead);
        
        // Simular envío a CRM (HubSpot, Salesforce, etc.)
        this.sendToCRM(lead);
        
        // Registrar en analytics
        if (window.analytics) {
            window.analytics.trackEvent('lead_captured', { 
                servicio: lead.servicio,
                empresa: lead.empresa || 'No especificada'
            });
        }
    }

    simulateWhatsAppNotification(lead) {
        const serviciosMap = {
            'IA': '🤖 Soluciones con IA',
            'IoT': '🌐 Internet de las Cosas (IoT)',
            'Blockchain': '⛓️ Blockchain',
            'Software': '💻 Desarrollo de Software',
            'Consultoria': '📊 Consultoría Tecnológica'
        };
        
        const message = `🔔 *NUEVO LEAD - TechNova S.A.* 🔔\n\n` +
                       `*Nombre:* ${lead.nombre}\n` +
                       `*Email:* ${lead.email}\n` +
                       `*Teléfono:* ${lead.telefono}\n` +
                       `*Empresa:* ${lead.empresa || 'No especificada'}\n` +
                       `*Servicio:* ${serviciosMap[lead.servicio] || lead.servicio}\n` +
                       `*Mensaje:* ${lead.mensaje || 'Sin mensaje adicional'}\n\n` +
                       `*Hora:* ${new Date().toLocaleString()}\n` +
                       `_Asignar a asesor comercial_`;
        
        setTimeout(() => {
            console.log('📱 [WhatsApp Business] Mensaje enviado al equipo comercial:');
            console.log(message);
        }, 500);
    }

    sendToCRM(lead) {
        // Simular envío a sistema CRM
        setTimeout(() => {
            console.log(`🔄 Lead sincronizado con CRM (HubSpot)`);
            console.log(`📊 Pipeline actualizado - Lead ID: ${lead.id}`);
        }, 800);
    }

    getAllLeads() {
        return this.leads;
    }

    getLeadsCount() {
        return this.leads.length;
    }

    getLeadsByService(service) {
        return this.leads.filter(lead => lead.servicio === service);
    }

    exportToCSV() {
        const headers = ['ID', 'Nombre', 'Email', 'Teléfono', 'Empresa', 'Servicio', 'Mensaje', 'Fecha', 'Estado'];
        const rows = this.leads.map(lead => [
            lead.id,
            `"${lead.nombre}"`,
            `"${lead.email}"`,
            `"${lead.telefono}"`,
            `"${lead.empresa || ''}"`,
            `"${lead.servicio}"`,
            `"${(lead.mensaje || '').replace(/"/g, '""')}"`,
            new Date(lead.fecha).toLocaleString(),
            lead.estado
        ]);
        
        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        // Agregar BOM para UTF-8
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `technova_leads_${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        
        return true;
    }
}

// Inicializar gestor de leads
const leadManager = new LeadManager();

// Funciones del modal de leads (mejoradas)
function openLeadModal(service = null) {
    const modal = document.getElementById('leadModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevenir scroll del body
    
    // Si se especifica un servicio, preseleccionarlo
    if (service && service !== 'lead') {
        const serviceSelect = document.getElementById('leadService');
        if (serviceSelect) {
            serviceSelect.value = service;
        }
        sessionStorage.removeItem('selectedService');
    }
    
    // Agregar efecto de entrada
    modal.style.animation = 'modalFadeIn 0.3s ease-out';
    
    // Enfocar el primer campo
    setTimeout(() => {
        document.getElementById('leadName').focus();
    }, 300);
}

function closeLeadModal() {
    const modal = document.getElementById('leadModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    document.getElementById('leadForm').reset();
    
    // Limpiar estilos de error si existen
    document.querySelectorAll('.form-error').forEach(el => {
        el.classList.remove('form-error');
    });
    document.querySelectorAll('.error-message').forEach(el => {
        el.remove();
    });
}

// Función de validación mejorada
function validateForm(leadData) {
    const errors = [];
    
    // Validar nombre (mínimo 3 caracteres, solo letras y espacios)
    if (!leadData.nombre || leadData.nombre.trim().length < 3) {
        errors.push({ field: 'leadName', message: 'Ingresa tu nombre completo (mínimo 3 caracteres)' });
    } else if (!/^[a-zA-ZáéíóúñÁÉÍÓÚÑ\s]{3,}$/.test(leadData.nombre)) {
        errors.push({ field: 'leadName', message: 'El nombre solo debe contener letras' });
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!leadData.email || !emailRegex.test(leadData.email)) {
        errors.push({ field: 'leadEmail', message: 'Ingresa un correo electrónico válido (ej: nombre@dominio.com)' });
    }
    
    // Validar teléfono (mínimo 7 dígitos, números y espacios)
    const cleanPhone = leadData.telefono.replace(/\s/g, '');
    if (!leadData.telefono || cleanPhone.length < 7 || !/^[0-9+\s-]+$/.test(leadData.telefono)) {
        errors.push({ field: 'leadPhone', message: 'Ingresa un número de teléfono válido (mínimo 7 dígitos)' });
    }
    
    // Validar servicio
    if (!leadData.servicio) {
        errors.push({ field: 'leadService', message: 'Selecciona un servicio de interés' });
    }
    
    return errors;
}

// Función para mostrar errores en el formulario
function showFormErrors(errors) {
    // Limpiar errores anteriores
    document.querySelectorAll('.form-error').forEach(el => {
        el.classList.remove('form-error');
    });
    document.querySelectorAll('.error-message').forEach(el => {
        el.remove();
    });
    
    // Mostrar nuevos errores
    errors.forEach(error => {
        const field = document.getElementById(error.field);
        if (field) {
            field.classList.add('form-error');
            
            // Crear mensaje de error
            const errorMsg = document.createElement('small');
            errorMsg.className = 'error-message';
            errorMsg.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${error.message}`;
            
            // Insertar después del campo
            field.parentNode.insertBefore(errorMsg, field.nextSibling);
            
            // Enfocar el primer campo con error
            if (errors.indexOf(error) === 0) {
                field.focus();
            }
        }
    });
}

function handleLeadSubmit(e) {
    e.preventDefault();
    
    // Obtener datos del formulario
    const leadData = {
        nombre: document.getElementById('leadName').value.trim(),
        email: document.getElementById('leadEmail').value.trim(),
        telefono: document.getElementById('leadPhone').value.trim(),
        empresa: document.getElementById('leadCompany').value.trim(),
        servicio: document.getElementById('leadService').value,
        mensaje: document.getElementById('leadMessage').value.trim()
    };
    
    // Validar
    const errors = validateForm(leadData);
    
    if (errors.length > 0) {
        showFormErrors(errors);
        
        // Scroll al primer error
        const firstError = document.querySelector('.form-error');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }
    
    // Mostrar estado de carga en el botón
    const submitBtn = document.querySelector('.submit-lead-btn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
    submitBtn.disabled = true;
    
    // Simular envío (en producción sería una llamada a API)
    setTimeout(() => {
        // Guardar lead
        const newLead = leadManager.addLead(leadData);
        
        // Mostrar mensaje de éxito
        addMessageLeadConfirmation(leadData);
        
        // Cerrar modal
        closeLeadModal();
        
        // Actualizar dashboard
        if (window.updateDashboard) {
            window.updateDashboard();
        }
        
        // Restaurar botón
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Efecto de éxito en el botón
        submitBtn.classList.add('submit-success');
        setTimeout(() => {
            submitBtn.classList.remove('submit-success');
        }, 500);
        
        // Limpiar formulario
        document.getElementById('leadForm').reset();
        
    }, 1500);
}

function addMessageLeadConfirmation(leadData) {
    const serviciosMap = {
        'IA': '🤖 Soluciones con IA',
        'IoT': '🌐 Internet de las Cosas (IoT)',
        'Blockchain': '⛓️ Blockchain',
        'Software': '💻 Desarrollo de Software',
        'Consultoria': '📊 Consultoría Tecnológica'
    };
    
    const confirmationMsg = `✅ <strong>¡Cotización solicitada con éxito!</strong><br><br>
    
    <strong>📋 Resumen de tu solicitud:</strong><br>
    • 👤 <strong>Cliente:</strong> ${leadData.nombre}<br>
    • 📧 <strong>Correo:</strong> ${leadData.email}<br>
    • 📱 <strong>WhatsApp:</strong> ${leadData.telefono}<br>
    ${leadData.empresa ? `• 🏢 <strong>Empresa:</strong> ${leadData.empresa}<br>` : ''}
    • 🚀 <strong>Servicio:</strong> ${serviciosMap[leadData.servicio] || leadData.servicio}<br><br>
    
    <strong>🎯 ¿Qué sigue?</strong><br>
    • ⏰ Un asesor comercial te contactará en <strong>menos de 1 hora</strong><br>
    • 📝 Prepararemos una cotización personalizada según tus necesidades<br>
    • 📞 Recibirás una llamada o WhatsApp al número registrado<br><br>
    
    <strong>📌 Mientras tanto:</strong><br>
    • Puedes visitar nuestro sitio web: <strong>www.technova.com.co</strong><br>
    • Síguenos en redes sociales para más novedades<br>
    • Responde este chat si necesitas información adicional<br><br>
    
    💡 <strong>¿Necesitas atención inmediata?</strong> Escríbenos al <strong>+57 300 123 4567</strong> por WhatsApp.<br><br>
    
    🌟 <em>¡Gracias por confiar en TechNova S.A. - Innovación que transforma empresas!</em>`;
    
    addMessage(confirmationMsg, 'bot');
}

// Cerrar modal al hacer clic fuera
function setupModalClickOutside() {
    const modal = document.getElementById('leadModal');
    
    window.onclick = (event) => {
        if (event.target === modal) {
            closeLeadModal();
        }
    };
}

// Exportar funciones para uso global
window.leadManager = leadManager;
window.openLeadModal = openLeadModal;
window.closeLeadModal = closeLeadModal;
window.handleLeadSubmit = handleLeadSubmit;

// Configurar event listeners cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('leadModal');
    const closeBtn = document.querySelector('#leadModal .close');
    const form = document.getElementById('leadForm');
    const cancelBtn = document.querySelector('#leadModal .cancel-btn');
    
    if (closeBtn) {
        closeBtn.onclick = closeLeadModal;
    }
    
    if (form) {
        form.onsubmit = handleLeadSubmit;
    }
    
    if (cancelBtn) {
        cancelBtn.onclick = closeLeadModal;
    }
    
    setupModalClickOutside();
    
    // Prevenir scroll del body cuando el modal está abierto
    modal.addEventListener('wheel', (e) => {
        if (e.target === modal) {
            e.preventDefault();
        }
    });
});