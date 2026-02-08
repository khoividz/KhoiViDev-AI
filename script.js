class KhoiViDevAI {
    constructor() {
        this.apiKey = localStorage.getItem('geminiApiKey') || '';
        this.model = localStorage.getItem('geminiModel') || 'gemini-1.5-flash';
        this.codingStyle = localStorage.getItem('codingStyle') || 'optimized';
        this.conversationHistory = [];
        this.currentChatId = Date.now().toString();
        this.currentLanguage = '';
        
        this.initElements();
        this.loadSettings();
        this.setupEventListeners();
        this.updateUI();
        this.setupCodeTemplates();
    }
    
    initElements() {
        // API Key elements
        this.apiKeyInput = document.getElementById('geminiApiKey');
        this.apiKeyToggle = document.getElementById('apiKeyToggle');
        this.apiKeyForm = document.getElementById('apiKeyForm');
        this.apiKeyArrow = document.getElementById('apiKeyArrow');
        this.toggleVisibilityBtn = document.getElementById('toggleVisibility');
        this.saveApiBtn = document.getElementById('saveApiBtn');
        this.apiStatus = document.getElementById('apiStatus');
        this.codingStyleSelect = document.getElementById('codingStyle');
        
        // Chat elements
        this.chatContainer = document.getElementById('chatContainer');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.clearChatBtn = document.getElementById('clearChatBtn');
        this.newChatBtn = document.getElementById('newChatBtn');
        this.codeLanguageSelect = document.getElementById('codeLanguage');
        
        // Tool buttons
        this.codeFormatBtn = document.getElementById('codeFormatBtn');
        this.insertCodeBtn = document.getElementById('insertCodeBtn');
        this.explainCodeBtn = document.getElementById('explainCodeBtn');
        this.optimizeCodeBtn = document.getElementById('optimizeCodeBtn');
        
        // UI elements
        this.themeToggle = document.getElementById('themeToggle');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        this.historyList = document.getElementById('historyList');
        
        // Export elements
        this.exportChatBtn = document.getElementById('exportChatBtn');
        this.exportModal = document.getElementById('exportModal');
        this.closeExportBtn = document.getElementById('closeExportBtn');
        
        // Status elements
        this.connectionStatus = document.getElementById('connectionStatus');
        this.statusText = document.getElementById('statusText');
        
        // Modals
        this.codeInsertModal = document.getElementById('codeInsertModal');
        this.closeCodeInsertBtn = document.getElementById('closeCodeInsertBtn');
    }
    
    loadSettings() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.classList.toggle('dark-theme', savedTheme === 'dark');
        this.themeToggle.innerHTML = savedTheme === 'dark' ? 
            '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        
        if (this.apiKey) {
            this.apiKeyInput.value = this.apiKey;
            this.apiStatus.innerHTML = '<i class="fas fa-circle"></i><span>API Key đã được lưu</span>';
            this.apiStatus.classList.add('valid');
            this.messageInput.disabled = false;
            this.sendButton.disabled = false;
            this.updateConnectionStatus(true);
        }
        
        const savedModel = localStorage.getItem('geminiModel');
        if (savedModel) {
            document.getElementById('geminiModel').value = savedModel;
        }
        
        const savedCodingStyle = localStorage.getItem('codingStyle');
        if (savedCodingStyle) {
            this.codingStyleSelect.value = savedCodingStyle;
        }
    }
    
    setupEventListeners() {
        // API Key toggle
        this.apiKeyToggle.addEventListener('click', () => {
            this.apiKeyForm.classList.toggle('show');
            this.apiKeyArrow.classList.toggle('fa-chevron-down');
            this.apiKeyArrow.classList.toggle('fa-chevron-up');
        });
        
        // Toggle password visibility
        this.toggleVisibilityBtn.addEventListener('click', () => {
            const type = this.apiKeyInput.type === 'password' ? 'text' : 'password';
            this.apiKeyInput.type = type;
            this.toggleVisibilityBtn.innerHTML = type === 'password' ? 
                '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
        
        // Save API key
        this.saveApiBtn.addEventListener('click', () => this.saveApiKey());
        
        // Send message
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
            
            // Ctrl + / to comment
            if (e.key === '/' && e.ctrlKey) {
                e.preventDefault();
                this.commentCode();
            }
        });
        
        // Clear chat
        this.clearChatBtn.addEventListener('click', () => this.clearChat());
        
        // New chat
        this.newChatBtn.addEventListener('click', () => this.newChat());
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Export chat
        this.exportChatBtn.addEventListener('click', () => this.showExportModal());
        this.closeExportBtn.addEventListener('click', () => this.exportModal.style.display = 'none');
        
        // Code tools
        this.codeFormatBtn.addEventListener('click', () => this.formatCode());
        this.insertCodeBtn.addEventListener('click', () => this.showCodeInsertModal());
        this.explainCodeBtn.addEventListener('click', () => this.explainCode());
        this.optimizeCodeBtn.addEventListener('click', () => this.optimizeCode());
        
        // Close code insert modal
        this.closeCodeInsertBtn.addEventListener('click', () => this.codeInsertModal.style.display = 'none');
        
        // Auto-resize textarea
        this.messageInput.addEventListener('input', () => {
            this.messageInput.style.height = 'auto';
            this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
        });
        
        // Language selector
        this.codeLanguageSelect.addEventListener('change', (e) => {
            this.currentLanguage = e.target.value;
        });
        
        // Suggestion buttons
        document.querySelectorAll('.suggestion-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const prompt = e.currentTarget.dataset.prompt;
                this.messageInput.value = prompt;
                this.messageInput.focus();
                this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
            });
        });
        
        // Load chat history from localStorage
        this.loadChatHistory();
    }
    
    setupCodeTemplates() {
        document.querySelectorAll('.template-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const template = e.currentTarget.dataset.template;
                this.insertCodeTemplate(template);
                this.codeInsertModal.style.display = 'none';
            });
        });
    }
    
    insertCodeTemplate(template) {
        const templates = {
            'js-function': `// Function mẫu JavaScript
function calculateSum(a, b) {
    // Tính tổng hai số
    return a + b;
}

// Sử dụng
const result = calculateSum(5, 3);
console.log(result); // 8`,
            
            'js-class': `// ES6 Class mẫu
class User {
    constructor(name, email) {
        this.name = name;
        this.email = email;
    }
    
    getProfile() {
        return {
            name: this.name,
            email: this.email,
            joined: new Date().toISOString()
        };
    }
    
    // Static method
    static createAdmin() {
        return new User('Admin', 'admin@example.com');
    }
}`,
            
            'py-function': `# Function mẫu Python
def calculate_average(numbers):
    """
    Tính trung bình của một danh sách số
    
    Args:
        numbers: List các số
    
    Returns:
        float: Giá trị trung bình
    """
    if not numbers:
        return 0
    return sum(numbers) / len(numbers)

# Sử dụng
numbers = [1, 2, 3, 4, 5]
avg = calculate_average(numbers)
print(f"Trung bình: {avg}")`
        };
        
        if (templates[template]) {
            this.messageInput.value = templates[template];
            this.messageInput.focus();
            this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
        }
    }
    
    async saveApiKey() {
        const apiKey = this.apiKeyInput.value.trim();
        const model = document.getElementById('geminiModel').value;
        const codingStyle = this.codingStyleSelect.value;
        
        if (!apiKey) {
            this.showNotification('Vui lòng nhập API Key', 'error');
            return;
        }
        
        // Test API key
        this.showLoading('Đang kiểm tra API Key...');
        
        try {
            const isValid = await this.testApiKey(apiKey);
            
            if (isValid) {
                // Save to localStorage
                localStorage.setItem('geminiApiKey', apiKey);
                localStorage.setItem('geminiModel', model);
                localStorage.setItem('codingStyle', codingStyle);
                
                this.apiKey = apiKey;
                this.model = model;
                this.codingStyle = codingStyle;
                
                this.apiStatus.innerHTML = '<i class="fas fa-circle"></i><span>API Key hợp lệ</span>';
                this.apiStatus.classList.add('valid');
                
                this.messageInput.disabled = false;
                this.sendButton.disabled = false;
                
                this.showNotification('API Key đã được lưu thành công!', 'success');
                this.updateConnectionStatus(true);
            } else {
                this.showNotification('API Key không hợp lệ. Vui lòng kiểm tra lại.', 'error');
                this.updateConnectionStatus(false);
            }
        } catch (error) {
            console.error('Error testing API key:', error);
            this.showNotification('Lỗi khi kiểm tra API Key. Vui lòng thử lại.', 'error');
            this.updateConnectionStatus(false);
        } finally {
            this.hideLoading();
        }
    }
    
    async testApiKey(apiKey) {
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: "Hello"
                        }]
                    }]
                })
            });
            
            return response.ok;
        } catch (error) {
            return false;
        }
    }
    
    updateConnectionStatus(isConnected) {
        if (isConnected) {
            this.connectionStatus.style.backgroundColor = '#34a853';
            this.statusText.textContent = 'Sẵn sàng viết code';
        } else {
            this.connectionStatus.style.backgroundColor = '#ea4335';
            this.statusText.textContent = 'Chưa kết nối API';
        }
    }
    
    async sendMessage() {
        const message = this.messageInput.value.trim();
        
        if (!message) return;
        if (!this.apiKey) {
            this.showNotification('Vui lòng nhập API Key trước', 'error');
            return;
        }
        
        // Add user message to chat
        this.addMessage('user', message);
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';
        
        // Show loading
        this.showLoading('KhoiViDev AI đang viết code...');
        
        // Prepare messages for Gemini with coding context
        const systemPrompt = this.getSystemPrompt();
        const messages = [
            {
                role: 'user',
                parts: [{ text: systemPrompt }]
            },
            ...this.conversationHistory.map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'model',
                parts: [{ text: msg.content }]
            })),
            {
                role: 'user',
                parts: [{ text: message }]
            }
        ];
        
        try {
            // Call Gemini API
            const response = await this.callGeminiAPI(messages);
            
            // Add AI response to chat
            this.addMessage('ai', response);
            this.saveToHistory();
            
            // Apply syntax highlighting
            setTimeout(() => {
                document.querySelectorAll('pre code').forEach((block) => {
                    hljs.highlightElement(block);
                });
            }, 100);
            
        } catch (error) {
            console.error('Error:', error);
            this.addMessage('ai', `❌ Lỗi: ${error.message}\n\nVui lòng kiểm tra:\n1. API Key có đúng không?\n2. Quota API còn không?\n3. Kết nối mạng ổn định?`);
        } finally {
            this.hideLoading();
            this.scrollToBottom();
        }
    }
    
    getSystemPrompt() {
        const styleMap = {
            'clean': 'code sạch, dễ đọc, tuân theo best practices',
            'optimized': 'code tối ưu hiệu năng, hiệu quả',
            'minimal': 'code ngắn gọn, không thừa thãi',
            'detailed': 'code chi tiết kèm comment giải thích',
            'production': 'code production-ready, có error handling'
        };
        
        return `Bạn là KhoiViDev AI - một chuyên gia lập trình với sở trường "Cân mọi loại code". 
Bạn được tạo bởi KhoiViDev (Zalo: 0347452753, Facebook: khoivicoder, TikTok: @khoivi2202).

YÊU CẦU:
1. Luôn viết code với phong cách: ${styleMap[this.codingStyle] || 'tối ưu hiệu năng'}
2. Nếu user yêu cầu ngôn ngữ cụ thể, hãy sử dụng ngôn ngữ đó: ${this.currentLanguage || 'tự động chọn phù hợp'}
3. Luôn format code đẹp, có syntax highlighting
4. Giải thích ngắn gọn nếu cần
5. Đề xuất các cách cải thiện, tối ưu
6. Nếu có bug, chỉ ra và fix luôn
7. Ưu tiên giải pháp thực tế, có thể áp dụng ngay

Bắt đầu trả lời:`;
    }
    
    async callGeminiAPI(messages) {
        const modelName = this.getModelEndpoint();
        
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${this.apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: messages,
                generationConfig: {
                    temperature: 0.8,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 4096,
                }
            })
        });
        
        if (!response.ok) {
            const error = await response.text();
            throw new Error(`API Error: ${response.status} - ${error}`);
        }
        
        const data = await response.json();
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            return data.candidates[0].content.parts[0].text;
        } else {
            throw new Error('Không nhận được phản hồi từ Gemini');
        }
    }
    
    getModelEndpoint() {
        const modelMap = {
            'gemini-1.5-pro': 'gemini-1.5-pro',
            'gemini-1.5-flash': 'gemini-1.5-flash',
            'gemini-pro': 'gemini-pro'
        };
        return modelMap[this.model] || 'gemini-1.5-flash';
    }
    
    addMessage(sender, content) {
        const message = {
            id: Date.now(),
            sender,
            content,
            timestamp: new Date().toISOString()
        };
        
        this.conversationHistory.push(message);
        
        const messageElement = this.createMessageElement(message);
        this.chatContainer.appendChild(messageElement);
        
        // Hide welcome message if this is first message
        const welcomeMessage = document.getElementById('welcomeMessage');
        if (welcomeMessage && this.conversationHistory.length === 1) {
            welcomeMessage.style.display = 'none';
        }
        
        this.scrollToBottom();
    }
    
    createMessageElement(message) {
        const div = document.createElement('div');
        div.className = `message ${message.sender}`;
        div.id = `message-${message.id}`;
        
        const header = document.createElement('div');
        header.className = 'message-header';
        
        const icon = document.createElement('i');
        if (message.sender === 'user') {
            icon.className = 'fas fa-user';
            header.innerHTML = `<i class="fas fa-user"></i> <strong>Bạn</strong> <span class="message-time">${new Date(message.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>`;
        } else {
            icon.className = 'fas fa-robot';
            header.innerHTML = `<i class="fas fa-robot"></i> <strong>KhoiViDev AI</strong> <span class="message-time">${new Date(message.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>`;
        }
        
        const content = document.createElement('div');
        content.className = 'message-content';
        
        // Process message content with markdown and code highlighting
        const processedContent = this.processMessageContent(message.content);
        content.innerHTML = processedContent;
        
        div.appendChild(header);
        div.appendChild(content);
        
        return div;
    }
    
    processMessageContent(content) {
        // Convert markdown to HTML
        let html = marked.parse(content);
        
        // Add code copy buttons
        html = html.replace(/<pre><code class="language-(\w+)">/g, (match, lang) => {
            return `<div class="code-block">
                <div class="code-header">
                    <span class="code-lang">${lang}</span>
                    <button class="copy-code-btn" onclick="navigator.clipboard.writeText(this.nextElementSibling.innerText)">
                        <i class="fas fa-copy"></i> Copy
                    </button>
                </div>
                <pre><code class="language-${lang}">`;
        });
        
        html = html.replace(/<\/code><\/pre>/g, '</code></pre></div>');
        
        return html;
    }
    
    // Các method khác giữ nguyên...
    showCodeInsertModal() {
        this.codeInsertModal.style.display = 'flex';
    }
    
    formatCode() {
        const lastMessage = this.conversationHistory[this.conversationHistory.length - 1];
        if (lastMessage && lastMessage.sender === 'ai') {
            this.messageInput.value = `Format code này:\n\n${lastMessage.content}`;
            this.messageInput.focus();
            this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, 200) + 'px';
        } else {
            this.showNotification('Không có code để format', 'warning');
        }
    }
    
    explainCode() {
        this.messageInput.value = 'Giải thích code trên cho tôi';
        this.sendMessage();
    }
    
    optimizeCode() {
        this.messageInput.value = 'Tối ưu code trên, cho tôi phiên bản tốt hơn';
        this.sendMessage();
    }
    
    commentCode() {
        const selectedText = this.messageInput.value.substring(
            this.messageInput.selectionStart,
            this.messageInput.selectionEnd
        );
        
        if (selectedText) {
            const lines = selectedText.split('\n');
            const commented = lines.map(line => `// ${line}`).join('\n');
            this.messageInput.setRangeText(commented);
        } else {
            this.messageInput.value += '// ';
        }
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            ${message}
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    showLoading(message = 'Đang xử lý...') {
        this.loadingSpinner.querySelector('p').textContent = message;
        this.loadingSpinner.style.display = 'flex';
    }
    
    hideLoading() {
        this.loadingSpinner.style.display = 'none';
    }
    
    scrollToBottom() {
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
    }
    
    clearChat() {
        if (confirm('Bạn có chắc muốn xóa toàn bộ chat?')) {
            this.conversationHistory = [];
            this.currentChatId = Date.now().toString();
            
            // Clear chat container
            this.chatContainer.innerHTML = '';
            
            // Show welcome message
            const welcomeMessage = document.getElementById('welcomeMessage');
            if (welcomeMessage) {
                welcomeMessage.style.display = 'block';
            }
            
            this.showNotification('Đã xóa chat', 'success');
        }
    }
    
    newChat() {
        if (this.conversationHistory.length > 0) {
            this.saveToHistory();
        }
        this.clearChat();
    }
    
    toggleTheme() {
        const isDark = document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        this.themeToggle.innerHTML = isDark ? 
            '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }
    
    showExportModal() {
        // Tạo preview từ conversation history
        let previewText = '';
        this.conversationHistory.forEach(msg => {
            const sender = msg.sender === 'user' ? 'Bạn' : 'KhoiViDev AI';
            const time = new Date(msg.timestamp).toLocaleString('vi-VN');
            previewText += `[${time}] ${sender}:\n${msg.content}\n\n`;
        });
        
        document.getElementById('exportPreview').textContent = previewText;
        this.exportModal.style.display = 'flex';
    }
    
    loadChatHistory() {
        const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        
        history.forEach(chat => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <i class="fas fa-comment"></i>
                <span>${chat.title}</span>
            `;
            item.addEventListener('click', () => this.loadChat(chat.id));
            this.historyList.appendChild(item);
        });
    }
    
    saveToHistory() {
        if (this.conversationHistory.length === 0) return;
        
        const title = this.conversationHistory[0].content.substring(0, 50) + '...';
        const chat = {
            id: this.currentChatId,
            title: title,
            messages: this.conversationHistory,
            timestamp: new Date().toISOString()
        };
        
        let history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        history = history.filter(c => c.id !== this.currentChatId);
        history.unshift(chat);
        
        if (history.length > 20) {
            history = history.slice(0, 20);
        }
        
        localStorage.setItem('chatHistory', JSON.stringify(history));
    }
    
    loadChat(chatId) {
        const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
        const chat = history.find(c => c.id === chatId);
        
        if (chat) {
            this.conversationHistory = chat.messages;
            this.currentChatId = chat.id;
            
            // Clear and reload chat container
            this.chatContainer.innerHTML = '';
            chat.messages.forEach(msg => {
                const messageElement = this.createMessageElement(msg);
                this.chatContainer.appendChild(messageElement);
            });
            
            // Hide welcome message
            const welcomeMessage = document.getElementById('welcomeMessage');
            if (welcomeMessage) {
                welcomeMessage.style.display = 'none';
            }
            
            this.scrollToBottom();
        }
    }
}

// Khởi tạo ứng dụng khi trang tải xong
document.addEventListener('DOMContentLoaded', () => {
    window.aiChat = new KhoiViDevAI();
});