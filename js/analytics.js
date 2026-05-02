// Sistema de analíticas y estadísticas para TechNova S.A.

class AnalyticsSystem {
    constructor() {
        this.stats = this.loadStats();
        this.tickets = this.loadTickets();
    }

    loadStats() {
        const stored = localStorage.getItem('technova_stats');
        return stored ? JSON.parse(stored) : {
            totalConversations: 0,
            totalMessages: 0,
            avgResponseTime: 0,
            ratings: [],
            userSatisfaction: 0,
            commonQuestions: {},
            startDate: new Date().toISOString()
        };
    }

    loadTickets() {
        const stored = localStorage.getItem('technova_tickets');
        return stored ? JSON.parse(stored) : [];
    }

    saveStats() {
        localStorage.setItem('technova_stats', JSON.stringify(this.stats));
    }

    saveTickets() {
        localStorage.setItem('technova_tickets', JSON.stringify(this.tickets));
    }

    trackConversation() {
        this.stats.totalConversations++;
        this.saveStats();
    }

    trackMessage(type) {
        this.stats.totalMessages++;
        this.saveStats();
    }

    trackQuestion(question) {
        const normalized = question.toLowerCase().trim();
        this.stats.commonQuestions[normalized] = (this.stats.commonQuestions[normalized] || 0) + 1;
        this.saveStats();
    }

    addRating(rating, comment) {
        const newRating = {
            id: Date.now(),
            rating: parseInt(rating),
            comment: comment,
            date: new Date().toISOString()
        };
        this.stats.ratings.push(newRating);
        
        // Calcular promedio
        const total = this.stats.ratings.reduce((sum, r) => sum + r.rating, 0);
        this.stats.userSatisfaction = total / this.stats.ratings.length;
        
        this.saveStats();
        this.showThankYouMessage(rating);
        return newRating;
    }

    showThankYouMessage(rating) {
        const messages = {
            5: '🌟 ¡Gracias por tu calificación! Nos alegra mucho que hayas tenido una excelente experiencia. ¡Seguiremos mejorando para ti!',
            4: '😊 ¡Gracias por tu calificación! Valoramos tu opinión y trabajamos para ser aún mejores.',
            3: '📝 Gracias por tu feedback. Tomamos en cuenta tus comentarios para mejorar nuestro servicio.',
            2: '🔧 Agradecemos tu honestidad. Nos ayudas a identificar áreas de mejora. ¿Podrías contarnos más?',
            1: '💪 Lamentamos no haber cumplido tus expectativas. Un asesor se contactará contigo para mejorar.'
        };
        
        const message = messages[rating] || 'Gracias por tu calificación. Tu opinión es muy importante para nosotros.';
        setTimeout(() => {
            addMessage(message, 'bot');
            if (rating <= 2) {
                addMessage('¿Te gustaría hablar con un asesor humano para resolver tus inquietudes?', 'bot');
            }
        }, 1000);
    }

    createTicket(userName, userEmail, issue) {
        const ticket = {
            id: `TCK-${Date.now()}`,
            userName: userName,
            userEmail: userEmail,
            issue: issue,
            status: 'abierto',
            priority: this.calculatePriority(issue),
            date: new Date().toISOString(),
            messages: []
        };
        
        this.tickets.push(ticket);
        this.saveTickets();
        this.notifySupportTeam(ticket);
        return ticket;
    }

    calculatePriority(issue) {
        const urgentKeywords = ['urgente', 'emergencia', 'no funciona', 'caída', 'error crítico'];
        const lowKeywords = ['duda', 'consulta', 'información', 'pregunta'];
        
        const lowerIssue = issue.toLowerCase();
        if (urgentKeywords.some(kw => lowerIssue.includes(kw))) return 'alta';
        if (lowKeywords.some(kw => lowerIssue.includes(kw))) return 'baja';
        return 'media';
    }

    notifySupportTeam(ticket) {
        console.log(`🎫 Nuevo ticket creado: ${ticket.id}`);
        console.log(`Prioridad: ${ticket.priority}`);
        console.log(`Cliente: ${ticket.userName}`);
        
        // Simular envío a sistema de tickets (Zendesk, Freshdesk, etc.)
        setTimeout(() => {
            console.log(`📧 Ticket ${ticket.id} enviado al sistema de soporte`);
        }, 500);
    }

    getOpenTicketsCount() {
        return this.tickets.filter(t => t.status === 'abierto').length;
    }

    getAverageRating() {
        return this.stats.userSatisfaction.toFixed(1);
    }

    getPopularQuestions() {
        const sorted = Object.entries(this.stats.commonQuestions)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5);
        return sorted;
    }

    exportReport() {
        const report = {
            fecha: new Date().toISOString(),
            estadisticas: {
                totalConversaciones: this.stats.totalConversations,
                totalMensajes: this.stats.totalMessages,
                satisfaccionPromedio: this.getAverageRating(),
                ticketsAbiertos: this.getOpenTicketsCount(),
                leadsCapturados: window.leadManager ? window.leadManager.getLeadsCount() : 0
            },
            preguntasFrecuentes: this.getPopularQuestions(),
            calificaciones: this.stats.ratings.slice(-10)
        };
        
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `technova_report_${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        addMessage('📊 Reporte exportado exitosamente. ¡Gracias por confiar en TechNova!', 'bot');
    }
}

// Inicializar analytics
const analytics = new AnalyticsSystem();

// Función para actualizar dashboard
function updateDashboard() {
    const dashboard = document.getElementById('dashboardStats');
    if (!dashboard) return;
    
    // Mostrar dashboard solo para admin (doble clic en logo)
    dashboard.style.display = 'flex';
    
    document.getElementById('totalConversations').textContent = analytics.stats.totalConversations;
    document.getElementById('totalLeads').textContent = window.leadManager ? window.leadManager.getLeadsCount() : 0;
    document.getElementById('avgRating').textContent = analytics.getAverageRating();
    document.getElementById('openTickets').textContent = analytics.getOpenTicketsCount();
}

// Sistema de calificación
function showRatingModal() {
    const modal = document.getElementById('ratingModal');
    modal.style.display = 'block';
    
    // Configurar estrellas
    const stars = document.querySelectorAll('.rating-stars i');
    let selectedRating = 0;
    
    stars.forEach(star => {
        star.onclick = () => {
            const rating = parseInt(star.getAttribute('data-rating'));
            selectedRating = rating;
            
            stars.forEach((s, index) => {
                if (index < rating) {
                    s.className = 'fas fa-star';
                } else {
                    s.className = 'far fa-star';
                }
            });
        };
        
        star.onmouseover = () => {
            const hoverRating = parseInt(star.getAttribute('data-rating'));
            stars.forEach((s, index) => {
                if (index < hoverRating) {
                    s.style.color = '#ffd700';
                } else {
                    s.style.color = '#ddd';
                }
            });
        };
        
        star.onmouseout = () => {
            stars.forEach(s => {
                s.style.color = '';
            });
        };
    });
    
    const submitBtn = document.getElementById('submitRating');
    const newSubmitBtn = submitBtn.cloneNode(true);
    submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);
    
    newSubmitBtn.onclick = () => {
        if (selectedRating === 0) {
            alert('Por favor selecciona una calificación');
            return;
        }
        
        const comment = document.getElementById('ratingComment').value;
        analytics.addRating(selectedRating, comment);
        modal.style.display = 'none';
        document.getElementById('ratingComment').value = '';
    };
}

function closeRatingModal() {
    const modal = document.getElementById('ratingModal');
    modal.style.display = 'none';
}

// Sistema de tickets
function createTicketModal() {
    const name = prompt('Por favor ingresa tu nombre completo:');
    if (!name) return;
    
    const email = prompt('Ingresa tu correo electrónico:');
    if (!email) return;
    
    const issue = prompt('Describe brevemente tu problema o consulta:');
    if (!issue) return;
    
    const ticket = analytics.createTicket(name, email, issue);
    addMessage(`✅ <strong>Ticket creado exitosamente</strong><br><br>
    ID del ticket: <strong>${ticket.id}</strong><br>
    Prioridad: <strong>${ticket.priority === 'alta' ? '🔴 Alta' : ticket.priority === 'media' ? '🟡 Media' : '🟢 Baja'}</strong><br><br>
    Un agente de soporte te contactará a la brevedad.<br>
    Puedes dar seguimiento respondiendo a este mismo chat.`, 'bot');
}

// Exportar funciones globales
window.analytics = analytics;
window.updateDashboard = updateDashboard;
window.showRatingModal = showRatingModal;
window.closeRatingModal = closeRatingModal;
window.createTicketModal = createTicketModal;

// Evento para activar dashboard (doble clic en logo)
document.addEventListener('DOMContentLoaded', () => {
    const logo = document.querySelector('.logo');
    if (logo) {
        logo.addEventListener('dblclick', () => {
            updateDashboard();
            addMessage('🔐 Modo administrador activado. Dashboard visible.', 'bot');
        });
    }
});