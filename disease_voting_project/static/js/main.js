// Theme Management
document.addEventListener('DOMContentLoaded', () => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeToggleIcon(savedTheme);

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeToggleIcon(newTheme);
        });
    }
    
    // Auto-scroll chat container to bottom
    const chatContainer = document.getElementById('chat-container');
    if (chatContainer) {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
});

function updateThemeToggleIcon(theme) {
    const icon = document.querySelector('#theme-toggle i');
    if (icon) {
        if (theme === 'dark') {
            icon.className = 'fas fa-sun text-warning';
        } else {
            icon.className = 'fas fa-moon text-primary';
        }
    }
}

// Chatbot Submissions
function sendChatMessage(event) {
    if (event) event.preventDefault();
    
    const inputField = document.getElementById('chat-input');
    const message = inputField.value.trim();
    if (!message) return;
    
    appendChatBubble(message, 'user');
    inputField.value = '';
    
    // Show typing indicator
    const typingId = appendChatBubble('Thinking...', 'bot typing');
    
    // Send AJAX to Chatbot API
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]').value;
    
    fetch('/disease/chatbot/api/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': csrfToken
        },
        body: JSON.stringify({ message: message })
    })
    .then(response => response.json())
    .then(data => {
        // Remove typing bubble
        document.getElementById(typingId).remove();
        appendChatBubble(data.reply, 'bot');
    })
    .catch(error => {
        console.error('Chatbot error:', error);
        document.getElementById(typingId).remove();
        appendChatBubble('Sorry, something went wrong. Please try again.', 'bot');
    });
}

let bubbleCounter = 0;
function appendChatBubble(text, sender) {
    const chatContainer = document.getElementById('chat-container');
    if (!chatContainer) return;
    
    bubbleCounter++;
    const bubbleId = `chat-bubble-${bubbleCounter}`;
    
    const bubble = document.createElement('div');
    bubble.id = bubbleId;
    
    if (sender.includes('user')) {
        bubble.className = 'chat-bubble chat-bubble-user animate-fade-in';
        bubble.textContent = text;
    } else {
        bubble.className = 'chat-bubble chat-bubble-bot animate-fade-in';
        // Allow rendering HTML responses from chatbot (e.g. lists, links)
        bubble.innerHTML = text;
    }
    
    chatContainer.appendChild(bubble);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    return bubbleId;
}

// Live Search for Hospitals
function searchHospitals() {
    const query = document.getElementById('hospital-search').value.trim();
    const resultsContainer = document.getElementById('hospital-results');
    if (!resultsContainer) return;
    
    fetch(`/disease/hospitals/api/?city=${encodeURIComponent(query)}`)
    .then(response => response.json())
    .then(data => {
        resultsContainer.innerHTML = '';
        if (data.length === 0) {
            resultsContainer.innerHTML = `
                <div class="col-12 text-center text-muted py-5">
                    <i class="fas fa-hospital-alt fa-3x mb-3 text-secondary"></i>
                    <p>No hospitals found in "${query}". Try searching for other cities like Mumbai, Delhi, Bangalore, Pune, etc.</p>
                </div>`;
            return;
        }
        
        data.forEach(h => {
            // Render card
            const card = document.createElement('div');
            card.className = 'col-md-6 mb-4';
            card.innerHTML = `
                <div class="glass-card card-health p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                        <h4 class="text-white mb-2">${h.name}</h4>
                        <p class="text-cyan mb-2"><i class="fas fa-map-marker-alt me-2"></i>${h.city}</p>
                        <p class="text-secondary small mb-3">${h.address}</p>
                    </div>
                    <div>
                        <hr class="border-secondary my-3">
                        <p class="mb-3"><i class="fas fa-phone-alt me-2 text-cyan"></i>${h.contact_number}</p>
                        <a href="https://maps.google.com/?q=${encodeURIComponent(h.name + ' ' + h.address)}" target="_blank" class="btn btn-outline-cyan btn-sm w-100">
                            <i class="fas fa-directions me-2"></i>Navigate on Maps
                        </a>
                    </div>
                </div>`;
            resultsContainer.appendChild(card);
        });
    })
    .catch(error => {
        console.error('Hospital search error:', error);
    });
}
