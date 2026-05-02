// Sistema de gestión de leads para TechNova S.A.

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
            origen: 'chatbot'
        };
        this.leads.push(newLead);
        this.saveLeads();
        this.notifySalesTeam(newLead);
        return newLead;
    }

    notifySalesTeam(lead) {
        // Simular envío a CRM o WhatsApp del equipo de ventas
        console.log('📢 Nuevo lead capturado:', lead);
        
        // Mostrar notificación en consola (simulación)
        const notification = {
            mensaje: `🔔 NUEVO LEAD - TechNova S.A.\nNombre: ${lead.nombre}\nTeléfono: ${lead.telefono}\nServicio: ${lead.servicio}\nHora: ${new Date().toLocaleTimeString()}`,
            enviadoA: 'equipo_ventas@technova.com'
        };
        
        // Simular envío a WhatsApp Business API
        this.simulateWhatsAppNotification(lead);
        
        // Registrar en analytics
        if (window.analytics) {
            window.analytics.trackEvent('lead_captured', { servicio: lead.servicio });
        }
    }

    simulateWhatsAppNotification(lead) {
        // Simulación de envío a WhatsApp del área comercial
        setTimeout(() => {
            console.log(`📱 [WhatsApp Business] Mensaje enviado al equipo comercial: 
            Nuevo lead de ${lead.nombre} - ${lead.telefono}`);
        }, 500);
    }

    getAllLeads() {
        return this.leads;
    }

    getLeadsCount() {
        return this.leads.length;
    }

    exportToCSV() {
        const headers = ['ID', 'Nombre', 'Email', 'Teléfono', 'Empresa', 'Servicio', 'Fecha', 'Estado'];
        const rows = this.leads.map(lead => [
            lead.id,
            lead.nombre,
            lead.email,
            lead.telefono,
            lead.empresa || '',
            lead.servicio,
            new Date(lead.fecha).toLocaleString(),
            lead.estado
        ]);
        
        const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `technova_leads_${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Inicializar gestor de leads
const leadManager = new LeadManager();

// Funciones del modal de leads
function openLeadModal() {
    const modal = document.getElementById('leadModal');
    modal.style.display = 'block';
    
    // Cargar servicio preseleccionado si viene del mensaje
    const lastService = sessionStorage.getItem('selectedService');
    if (lastService) {
        const serviceSelect = document.getElementById('leadService');
        if (serviceSelect && lastService !== 'lead') {
            serviceSelect.value = lastService;
        }
        sessionStorage.removeItem('selectedService');
    }
}

function closeLeadModal() {
    const modal = document.getElementById('leadModal');
    modal.style.display = 'none';
    document.getElementById('leadForm').reset();
}

function handleLeadSubmit(e) {
    e.preventDefault();
    
    const leadData = {
        nombre: document.getElementById('leadName').value,
        email: document.getElementById('leadEmail').value,
        telefono: document.getElementById('leadPhone').value,
        empresa: document.getElementById('leadCompany').value,
        servicio: document.getElementById('leadService').value,
        mensaje: document.getElementById('leadMessage').value
    };
    
    // Validaciones
    if (!leadData.nombre || !leadData.email || !leadData.telefono) {
        alert('Por favor completa todos los campos obligatorios (*)');
        return;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(leadData.email)) {
        alert('Por favor ingresa un correo electrónico válido');
        return;
    }
    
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
    Hemos recibido tus datos correctamente:<br>
    • 📋 Nombre: ${leadData.nombre}<br>
    • 📧 Correo: ${leadData.email}<br>
    • 📱 Teléfono: ${leadData.telefono}<br>
    • 🚀 Servicio: ${serviciosMap[leadData.servicio] || leadData.servicio}<br><br>
    <strong>Un asesor comercial se comunicará contigo en menos de 1 hora.</strong><br><br>
    📌 Mientras tanto, puedes visitar nuestra página web o seguirnos en redes sociales.<br><br>
    ¿Necesitas algo más en lo que pueda ayudarte?`;
    
    addMessage(confirmationMsg, 'bot');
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
    
    if (closeBtn) {
        closeBtn.onclick = closeLeadModal;
    }
    
    if (form) {
        form.onsubmit = handleLeadSubmit;
    }
    
    window.onclick = (event) => {
        if (event.target === modal) {
            closeLeadModal();
        }
    };
});