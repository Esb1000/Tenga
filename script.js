// Configurações padrão
let config = {
    storeName: "Mycon Consórcios",
    whatsapp: "5551999999999",
    avatar: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%231a4f8b'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='36' fill='%23fff'%3EM%3C/text%3E%3C/svg%3E",
    /* @tweakable The admin password for accessing settings. */
    adminPassword: "admin123",
    /* @tweakable The color scheme for the application UI. */
    colors: {
        primary: "#1a4f8b",
        primaryDark: "#0d3c6a",
        secondary: "#ff6b00",
        secondaryDark: "#e05a00"
    },
    socialMedia: [],
    companyInfo: {
        contact: "(11) 9999-9999",
        cnpj: "12.345.678/0001-90",
        email: "contato@mycon.com.br",
        address: "Av. Paulista, 1000 - São Paulo/SP"
    }
};

// Dados do usuário coletados - ADICIONADOS OS NOVOS CAMPOS
let userData = {
    nomeCompleto: "",
    whatsapp: "",
    gmail: "",
    nacionalidade: "",
    nascimento: "",
    cpf: "",
    rg: "",
    tipoConsorcio: "",
    renda: "", // NOVO CAMPO
    valorCredito: "" // NOVO CAMPO
};

// Fluxo de perguntas - ADICIONADAS AS NOVAS PERGUNTAS
let questionFlow = [
    {
        field: "nomeCompleto",
        question: "Para começarmos, qual é o seu nome completo?",
        validation: (value) => value.split(" ").length >= 2,
        errorMessage: "Por favor, informe seu nome completo (pelo menos nome e sobrenome)."
    },
    {
        field: "whatsapp",
        question: "Certo, {nomeCompleto}. Agora preciso do seu número de WhatsApp (com DDD).",
        validation: (value) => /^[0-9]{10,15}$/.test(value.replace(/\D/g, '')),
        errorMessage: "Por favor, informe um número de WhatsApp válido (apenas números, com DDD)."
    },
    {
        field: "gmail",
        question: "Ótimo! Agora preciso do seu endereço de Gmail.",
        validation: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.includes("gmail.com"),
        errorMessage: "Por favor, informe um endereço de Gmail válido."
    },
    {
        field: "nacionalidade",
        question: "Qual é a sua nacionalidade?",
        validation: (value) => value.length >= 3,
        errorMessage: "Por favor, informe sua nacionalidade."
    },
    {
        field: "nascimento",
        question: "Agora preciso da sua data de nascimento (formato DD/MM/AAAA).",
        validation: (value) => {
            const regex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
            if (!regex.test(value)) return false;
            
            const parts = value.split('/');
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10);
            const year = parseInt(parts[2], 10);
            
            const date = new Date(year, month - 1, day);
            return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
        },
        errorMessage: "Por favor, informe uma data de nascimento válida no formato DD/MM/AAAA."
    },
    {
        field: "cpf",
        question: "Preciso do seu CPF (apenas números).",
        validation: (value) => /^[0-9]{11}$/.test(value.replace(/\D/g, '')),
        errorMessage: "Por favor, informe um CPF válido (11 dígitos, apenas números)."
    },
    {
        field: "rg",
        question: "Agora preciso do seu RG (apenas números).",
        validation: (value) => /^[0-9]{7,10}$/.test(value.replace(/\D/g, '')),
        errorMessage: "Por favor, informe um RG válido (apenas números)."
    },
    {
        field: "tipoConsorcio",
        question: "Você está interessado em consórcio de automóvel ou imóvel?",
        validation: (value) => ["automóvel", "imóvel", "automovel", "imovel"].includes(value.toLowerCase()),
        errorMessage: "Por favor, escolha entre 'Automóvel' ou 'Imóvel'.",
        options: [
            { text: "Automóvel", value: "automóvel" },
            { text: "Imóvel", value: "imóvel" }
        ]
    },
    // NOVAS PERGUNTAS ADICIONADAS
    {
        field: "renda",
        question: "Qual é a sua renda mensal? (em R$)",
        validation: (value) => /^[0-9]+([,.][0-9]{1,2})?$/.test(value.replace(/\./g, '').replace(',', '.')),
        errorMessage: "Por favor, informe um valor de renda válido."
    },
    {
        field: "valorCredito",
        question: "Qual o valor do crédito que você deseja? (em R$)",
        validation: (value) => /^[0-9]+([,.][0-9]{1,2})?$/.test(value.replace(/\./g, '').replace(',', '.')),
        errorMessage: "Por favor, informe um valor de crédito válido."
    }
];

let currentQuestionIndex = 0;
let isWaitingForAnswer = false;

// Elementos DOM
const chatLog = document.getElementById('chat-log');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('sendButton');
const micButton = document.getElementById('micButton');
const inputArea = document.getElementById('input-area');
const configButton = document.getElementById('configButton');
const configModal = document.getElementById('configModal');
const closeConfig = document.getElementById('closeConfig');
const saveConfig = document.getElementById('saveConfig');
const storeNameElement = document.getElementById('storeName');
const creditCardButton = document.getElementById('creditCardButton');
const aboutUsButton = document.getElementById('aboutUsButton');
const socialMediaButton = document.getElementById('socialMediaButton');
const avatarUploadButton = document.getElementById('avatarUploadButton');
const configAvatarUpload = document.getElementById('configAvatarUpload');
const avatarPreview = document.getElementById('avatarPreview');
const addSocialBtn = document.getElementById('addSocialBtn');
const socialMediaContainer = document.getElementById('socialMediaContainer');
const passwordModal = document.getElementById('passwordModal');
const adminPasswordInput = document.getElementById('adminPassword');
const submitPassword = document.getElementById('submitPassword');
const passwordError = document.getElementById('passwordError');

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    loadConfig();
    updateStyles();
    startChat();
    
    // Event listeners
    sendButton.addEventListener('click', sendMessage);
    userInput.addEventListener('input', toggleSendButton);
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    micButton.addEventListener('click', toggleVoiceRecognition);
    configButton.addEventListener('click', showPasswordModal);
    closeConfig.addEventListener('click', closeConfigModal);
    saveConfig.addEventListener('click', saveConfiguration);
    creditCardButton.addEventListener('click', showCreditCardInfo);
    aboutUsButton.addEventListener('click', showAboutUsInfo);
    socialMediaButton.addEventListener('click', showSocialMediaInfo);
    avatarUploadButton.addEventListener('click', () => configAvatarUpload.click());
    configAvatarUpload.addEventListener('change', handleAvatarUpload);
    addSocialBtn.addEventListener('click', addSocialMediaInput);
    submitPassword.addEventListener('click', checkPassword);
    adminPasswordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkPassword();
        }
    });
    
    // Inicializar a interface de voz
    initVoiceRecognition();
});

// Função para mostrar modal de senha
function showPasswordModal() {
    passwordModal.style.display = 'flex';
    adminPasswordInput.value = '';
    passwordError.style.display = 'none';
}

// Função para verificar senha
function checkPassword() {
    if (adminPasswordInput.value === config.adminPassword) {
        passwordModal.style.display = 'none';
        openConfig();
    } else {
        passwordError.style.display = 'block';
    }
}

// Função para iniciar o chat
function startChat() {
    // Limpar o chat
    chatLog.innerHTML = '';
    
    // Mensagem de boas-vindas
    addBotMessage("Olá! Seja bem-vindo(a) à " + config.storeName + "! 👋");
    addBotMessage("Estou aqui para ajudá-lo(a) a simular seu consórcio e realizar o sonho do seu " + (userData.tipoConsorcio || "imóvel/automóvel") + "!");
    
    // Mostrar a primeira pergunta
    showNextQuestion();
}

// Função para mostrar a próxima pergunta
function showNextQuestion() {
    if (currentQuestionIndex < questionFlow.length) {
        const question = questionFlow[currentQuestionIndex];
        let questionText = question.question;
        
        // Substituir placeholders com dados já coletados
        questionText = questionText.replace("{nomeCompleto}", userData.nomeCompleto || "cliente");
        
        // Adicionar a pergunta do bot
        addBotMessage(questionText);
        
        // Se houver opções, mostrá-las
        if (question.options) {
            showOptions(question.options);
        }
        
        isWaitingForAnswer = true;
    } else {
        // Todas as perguntas foram respondidas
        showSummary();
    }
}

// Função para mostrar opções como botões
function showOptions(options) {
    inputArea.innerHTML = '';
    const optionsContainer = document.createElement('div');
    optionsContainer.className = 'option-buttons';
    
    options.forEach(option => {
        const button = document.createElement('button');
        button.className = 'option-button';
        button.innerHTML = `<i class="fas fa-arrow-right"></i> ${option.text}`;
        button.addEventListener('click', () => {
            userInput.value = option.value;
            sendMessage();
        });
        optionsContainer.appendChild(button);
    });
    
    inputArea.appendChild(optionsContainer);
}

// Função para mostrar o resumo das informações
function showSummary() {
    addBotMessage("Obrigado por fornecer suas informações! Aqui está um resumo do que coletamos:");
    
    const summary = document.createElement('div');
    summary.className = 'summary-item';
    
    let summaryHTML = `
        <h3>Dados Pessoais</h3>
        <div class="summary-detail"><span class="summary-label">Nome:</span> ${userData.nomeCompleto}</div>
        <div class="summary-detail"><span class="summary-label">WhatsApp:</span> ${userData.whatsapp}</div>
        <div class="summary-detail"><span class="summary-label">Gmail:</span> ${userData.gmail}</div>
        <div class="summary-detail"><span class="summary-label">Nacionalidade:</span> ${userData.nacionalidade}</div>
        <div class="summary-detail"><span class="summary-label">Data de Nascimento:</span> ${userData.nascimento}</div>
        <div class="summary-detail"><span class="summary-label">CPF:</span> ${userData.cpf}</div>
        <div class="summary-detail"><span class="summary-label">RG:</span> ${userData.rg}</div>
        <div class="summary-detail"><span class="summary-label">Tipo de Consórcio:</span> ${userData.tipoConsorcio}</div>
        <!-- NOVOS CAMPOS ADICIONADOS AO RESUMO -->
        <div class="summary-detail"><span class="summary-label">Renda Mensal:</span> R$ ${formatCurrency(userData.renda)}</div>
        <div class="summary-detail"><span class="summary-label">Valor do Crédito Desejado:</span> R$ ${formatCurrency(userData.valorCredito)}</div>
    `;
    
    summary.innerHTML = summaryHTML;
    chatLog.appendChild(summary);
    
    // Adicionar informações da empresa
    const companyInfo = document.createElement('div');
    companyInfo.className = 'company-info-item';
    
    let companyInfoHTML = `
        <h3>Informações da Empresa</h3>
        <div class="company-info-detail"><span class="company-info-label">Contato:</span> ${config.companyInfo.contact}</div>
        <div class="company-info-detail"><span class="company-info-label">CNPJ:</span> ${config.companyInfo.cnpj}</div>
        <div class="company-info-detail"><span class="company-info-label">E-mail:</span> ${config.companyInfo.email}</div>
        <div class="company-info-detail"><span class="company-info-label">Endereço:</span> ${config.companyInfo.address}</div>
    `;
    
    companyInfo.innerHTML = companyInfoHTML;
    chatLog.appendChild(companyInfo);
    
    // Criar mensagem completa para WhatsApp - MELHORADA COM EMOJIS E FORMATAÇÃO
    const whatsappMessage = `🟦 *${config.storeName}* 🟦
    

👤 *𝐃𝐀𝐃𝐎𝐒 𝐏𝐄𝐒𝐒𝐎𝐀𝐈𝐒:*
─────────────────
• 👩‍🦱 *𝐍𝐨𝐦𝐞:* ${userData.nomeCompleto}
• 📱 *WhatsApp:* ${userData.whatsapp}
• 📧 *𝐆,𝐦𝐚𝐢𝐥:* ${userData.gmail}
• 🌎 *𝐍𝐚𝐜𝐢𝐨𝐧𝐚𝐥𝐢𝐝𝐚𝐝𝐞:* ${userData.nacionalidade}
• 🎂 *𝐍𝐚𝐬𝐜𝐢𝐦𝐞𝐧𝐭𝐨:* ${userData.nascimento}
• 🔒 *𝐂𝐩𝐟:* ${userData.cpf}
• 📋 *𝐑𝐠:* ${userData.rg}

💰 *𝐃𝐀𝐃𝐎𝐒 𝐅𝐈𝐍𝐀𝐍𝐂𝐄𝐈𝐑𝐎:*
─────────────────
• 💵 *𝐑𝐞𝐧𝐝𝐚:* R$ ${formatCurrency(userData.renda)}
• 💳 *𝐂𝐫𝐞𝐝𝐢𝐭𝐨 𝐝𝐞𝐬𝐞𝐣𝐚𝐝𝐨:* R$ ${formatCurrency(userData.valorCredito)}
• 🏠🚗 *𝐓𝐢𝐩𝐨 𝐜𝐨𝐧𝐭𝐞𝐦𝐩𝐥𝐚𝐝𝐨:* ${userData.tipoConsorcio}

⏳ *𝐍𝐎 𝐀𝐆𝐔𝐀𝐑𝐃𝐎!*`;
    
    // Adicionar botão do WhatsApp com todos os dados
    const whatsappButton = document.createElement('a');
    whatsappButton.className = 'whatsapp-button';
    whatsappButton.href = `https://wa.me/${config.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`;
    whatsappButton.target = '_blank';
    whatsappButton.innerHTML = `<i class="fab fa-whatsapp"></i> Entrar em contato via WhatsApp`;
    
    chatLog.appendChild(whatsappButton);
    
    // Adicionar botão Nova Simulação
    const newSimulationButton = document.createElement('button');
    newSimulationButton.className = 'new-simulation-button';
    newSimulationButton.innerHTML = `<i class="fas fa-redo"></i> Nova Simulação`;
    newSimulationButton.addEventListener('click', resetSimulation);
    
    chatLog.appendChild(newSimulationButton);
    
    // Limpar a área de entrada
    inputArea.innerHTML = '';
    isWaitingForAnswer = false;
    
    // Salvar dados do usuário
    saveUserData();
}

// Função para formatar valores monetários
function formatCurrency(value) {
    if (!value) return "0,00";
    
    // Converter para número
    const number = parseFloat(value.toString().replace(',', '.'));
    
    // Formatar para o padrão brasileiro
    return number.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Função para resetar a simulação
function resetSimulation() {
    // Limpar dados do usuário
    userData = {
        nomeCompleto: "",
        whatsapp: "",
        gmail: "",
        nacionalidade: "",
        nascimento: "",
        cpf: "",
        rg: "",
        tipoConsorcio: "",
        renda: "", // NOVO CAMPO
        valorCredito: "" // NOVO CAMPO
    };
    
    // Reiniciar índice da pergunta
    currentQuestionIndex = 0;
    
    // Limpar localStorage
    localStorage.removeItem('myconUserData');
    localStorage.removeItem('myconQuestionIndex');
    
    // Reiniciar o chat
    startChat();
}

// Função para enviar mensagem
function sendMessage() {
    const message = userInput.value.trim();
    if (message === '' || !isWaitingForAnswer) return;
    
    // Adicionar mensagem do usuário ao chat
    addUserMessage(message);
    
    // Validar a resposta
    const currentQuestion = questionFlow[currentQuestionIndex];
    let isValid = currentQuestion.validation(message);
    
    if (isValid) {
        // Salvar a resposta
        userData[currentQuestion.field] = message;
        
        // Limpar a área de entrada
        userInput.value = '';
        toggleSendButton();
        
        // Avançar para a próxima pergunta
        currentQuestionIndex++;
        setTimeout(showNextQuestion, 1000);
    } else {
        // Mostrar mensagem de erro
        addBotMessage(currentQuestion.errorMessage);
    }
    
    // Rolar para o final do chat
    scrollToBottom();
    
    // Salvar dados do usuário
    saveUserData();
}

// Função para adicionar mensagem do bot
function addBotMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot';
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'avatar';
    avatarDiv.innerHTML = '<img src="' + config.avatar + '" alt="Avatar">';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = text;
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    
    chatLog.appendChild(messageDiv);
    scrollToBottom();
}

// Função para adicionar mensagem do usuário
function addUserMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user';
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'avatar';
    avatarDiv.innerHTML = '<i class="fas fa-user"></i>';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = text;
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    
    chatLog.appendChild(messageDiv);
    scrollToBottom();
}

// Função para rolar para o final do chat
function scrollToBottom() {
    chatLog.scrollTop = chatLog.scrollHeight;
}

// Função para habilitar/desabilitar botão de enviar
function toggleSendButton() {
    sendButton.disabled = userInput.value.trim() === '';
}

// Função para inicializar reconhecimento de voz
function initVoiceRecognition() {
    if (!('webkitSpeechRecognition' in window)) {
        micButton.style.display = 'none';
        return;
    }
    
    const recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'pt-BR';
    
    micButton.addEventListener('click', () => {
        if (micButton.classList.contains('listening')) {
            recognition.stop();
            micButton.classList.remove('listening');
        } else {
            recognition.start();
            micButton.classList.add('listening');
        }
    });
    
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
        toggleSendButton();
        micButton.classList.remove('listening');
    };
    
    recognition.onerror = function(event) {
        console.error('Erro no reconhecimento de voz:', event.error);
        micButton.classList.remove('listening');
    };
    
    recognition.onend = function() {
        micButton.classList.remove('listening');
    };
}

// Função para alternar reconhecimento de voz
function toggleVoiceRecognition() {
    // Implementado no initVoiceRecognition
}

// Função para abrar configurações
function openConfig() {
    // Preencher o formulário de configuração com os valores atuais
    document.getElementById('configStoreName').value = config.storeName;
    document.getElementById('configWhatsApp').value = config.whatsapp;
    document.getElementById('configPrimaryColor').value = config.colors.primary;
    document.getElementById('configPrimaryDark').value = config.colors.primaryDark;
    document.getElementById('configSecondaryColor').value = config.colors.secondary;
    document.getElementById('configSecondaryDark').value = config.colors.secondaryDark;
    document.getElementById('configPassword').value = '';
    
    // Preencher informações da empresa
    document.getElementById('configCompanyContact').value = config.companyInfo.contact;
    document.getElementById('configCompanyCNPJ').value = config.companyInfo.cnpj;
    document.getElementById('configCompanyEmail').value = config.companyInfo.email;
    document.getElementById('configCompanyAddress').value = config.companyInfo.address;
    
    // Limpar e preencher redes sociais
    socialMediaContainer.innerHTML = '';
    config.socialMedia.forEach((social, index) => {
        addSocialMediaInput(social.name, social.url, social.logo, index);
    });
    
    // Mostrar o modal
    configModal.style.display = 'flex';
}

// Função para fechar o modal de configurações
function closeConfigModal() {
    configModal.style.display = 'none';
}

// Função para salvar configurações
function saveConfiguration() {
    const password = document.getElementById('configPassword').value;
    if (password !== config.adminPassword) {
        alert('Senha de administração incorreta.');
        return;
    }
    
    // Salvar configurações
    config.storeName = document.getElementById('configStoreName').value;
    config.whatsapp = document.getElementById('configWhatsApp').value.replace(/\D/g, '');
    
    // Salvar informações da empresa
    config.companyInfo.contact = document.getElementById('configCompanyContact').value;
    config.companyInfo.cnpj = document.getElementById('configCompanyCNPJ').value;
    config.companyInfo.email = document.getElementById('configCompanyEmail').value;
    config.companyInfo.address = document.getElementById('configCompanyAddress').value;
    
    // Salvar cores
    config.colors.primary = document.getElementById('configPrimaryColor').value;
    config.colors.primaryDark = document.getElementById('configPrimaryDark').value;
    config.colors.secondary = document.getElementById('configSecondaryColor').value;
    config.colors.secondaryDark = document.getElementById('configSecondaryDark').value;
    
    // Salvar redes sociais
    config.socialMedia = [];
    const socialInputs = socialMediaContainer.querySelectorAll('.social-media-container');
    socialInputs.forEach(container => {
        const name = container.querySelector('.social-name').value;
        const url = container.querySelector('.social-url').value;
        const logoInput = container.querySelector('.social-logo-upload');
        
        if (name && url) {
            let logo = '';
            if (logoInput.files && logoInput.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    logo = e.target.result;
                };
                reader.readAsDataURL(logoInput.files[0]);
            } else {
                logo = container.querySelector('.social-logo-preview img').src;
            }
            
            config.socialMedia.push({ name, url, logo });
        }
    });
    
    // Atualizar a interface
    storeNameElement.textContent = config.storeName;
    updateStyles();
    saveConfigToStorage();
    
    // Fechar o modal
    closeConfigModal();
    
    alert('Configurações salvas com sucesso!');
}

// Função para lidar com upload de avatar
function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            avatarPreview.src = e.target.result;
            config.avatar = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// Função para adicionar campo de rede social
function addSocialMediaInput(name = '', url = '', logo = '', index = null) {
    const socialContainer = document.createElement('div');
    socialContainer.className = 'social-media-container';
    
    // Ícone padrão para rede social
    const defaultLogo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath fill='%231a4f8b' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 16H8v-6h3v6zm5 0h-3v-6h3v6zm-5-8H8V7h3v3zm5 0h-3V7h3v3z'/%3E%3C/svg%3E";
    
    socialContainer.innerHTML = `
        <div class="social-media-header">
            <h3>Rede Social</h3>
            <button type="button" class="remove-social">&times;</button>
        </div>
        <div class="social-input-row">
            <div class="input-group">
                <label>Nome</label>
                <input type="text" class="social-name" value="${name}" placeholder="Ex: Instagram, Facebook">
            </div>
            <div class="social-logo-preview">
                <img src="${logo || defaultLogo}" alt="Logo Preview">
            </div>
        </div>
        <div class="input-group">
            <label>URL</label>
            <input type="url" class="social-url" value="${url}" placeholder="https://...">
        </div>
        <div class="file-input-container">
            <div class="file-input-button social-logo-button">
                <i class="fas fa-upload"></i> Alterar Logo
            </div>
            <input type="file" class="social-logo-upload" accept="image/*" style="display: none;">
        </div>
    `;
    
    // Adicionar event listeners
    const removeBtn = socialContainer.querySelector('.remove-social');
    removeBtn.addEventListener('click', () => {
        socialContainer.remove();
    });
    
    const logoBtn = socialContainer.querySelector('.social-logo-button');
    const logoInput = socialContainer.querySelector('.social-logo-upload');
    const logoPreview = socialContainer.querySelector('.social-logo-preview img');
    
    logoBtn.addEventListener('click', () => logoInput.click());
    logoInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                logoPreview.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }
    });
    
    socialMediaContainer.appendChild(socialContainer);
}

// Função para mostrar informações sobre cartão de crédito
function showCreditCardInfo() {
    addUserMessage("Informações sobre carta de crédito");
    addBotMessage("Na " + config.storeName + ", oferecemos cartas de crédito para consórcio com as melhores condições do mercado! 🏆");
    addBotMessage("Nossas vantagens incluem:");
    
    const advantages = document.createElement('div');
    advantages.className = 'option-buttons';
    advantages.innerHTML = `
        <div class="option-button"><i class="fas fa-check-circle"></i> Sem juros abusivos</div>
        <div class="option-button"><i class="fas fa-check-circle"></i> Sem entrada</div>
        <div class="option-button"><i class="fas fa-check-circle"></i> Taxas administrativas transparentes</div>
        <div class="option-button"><i class="fas fa-check-circle"></i> Pagamento em até 180 meses</div>
        <div class="option-button"><i class="fas fa-check-circle"></i> Possibilidade de lance</div>
    `;
    
    chatLog.appendChild(advantages);
    scrollToBottom();
}

// Função para mostrar informações sobre a empresa
function showAboutUsInfo() {
    addUserMessage("Quem somos");
    addBotMessage("A " + config.storeName + " é uma empresa especializada em consórcios, com mais de 15 anos de experiência no mercado. 💼");
    addBotMessage("Nossa missão é ajudar você a realizar o sonho do seu " + (userData.tipoConsorcio || "imóvel/automóvel") + " de forma segura and transparente, sem juros abusivos e sem entrada.");
    
    // Adicionar informações de contato
    const contactInfo = document.createElement('div');
    contactInfo.className = 'company-info-item';
    contactInfo.innerHTML = `
        <h3>Entre em contato conosco</h3>
        <div class="company-info-detail"><span class="company-info-label">Telefone:</span> ${config.companyInfo.contact}</div>
        <div class="company-info-detail"><span class="company-info-label">E-mail:</span> ${config.companyInfo.email}</div>
        <div class="company-info-detail"><span class="company-info-label">Endereço:</span> ${config.companyInfo.address}</div>
    `;
    
    chatLog.appendChild(contactInfo);
    
    scrollToBottom();
}

// Função para mostrar informações sobre redes sociais
function showSocialMediaInfo() {
    addUserMessage("Redes sociais");
    
    if (config.socialMedia.length > 0) {
        addBotMessage("Siga-nos em nossas redes sociais:");
        
        const socialInfo = document.createElement('div');
        socialInfo.className = 'option-buttons';
        
        config.socialMedia.forEach(social => {
            const socialButton = document.createElement('a');
            socialButton.href = social.url;
            socialButton.target = '_blank';
            socialButton.className = 'option-button';
            socialButton.innerHTML = `<i class="fab fa-${social.name.toLowerCase()}"></i> ${social.name}`;
            socialInfo.appendChild(socialButton);
        });
        
        chatLog.appendChild(socialInfo);
    } else {
        addBotMessage("Nossas redes sociais ainda não foram configuradas. Em breve estaremos disponíveis nas principais redes!");
    }
    
    scrollToBottom();
}

// Função para atualizar estilos com base nas configurações
function updateStyles() {
    document.documentElement.style.setProperty('--primary', config.colors.primary);
    document.documentElement.style.setProperty('--primary-dark', config.colors.primaryDark);
    document.documentElement.style.setProperty('--secondary', config.colors.secondary);
    document.documentElement.style.setProperty('--secondary-dark', config.colors.secondaryDark);
}

// Função para carregar configurações do localStorage
function loadConfig() {
    const savedConfig = localStorage.getItem('myconConfig');
    if (savedConfig) {
        try {
            const parsedConfig = JSON.parse(savedConfig);
            config = { ...config, ...parsedConfig };
            
            // Atualizar a interface com as configurações salvas
            storeNameElement.textContent = config.storeName;
            updateStyles();
        } catch (e) {
            console.error('Erro ao carregar configurações:', e);
        }
    }
    
    // Carregar dados do usuário
    const savedUserData = localStorage.getItem('myconUserData');
    if (savedUserData) {
        try {
            const parsedUserData = JSON.parse(savedUserData);
            userData = { ...userData, ...parsedUserData };
            
            // Restaurar o progresso da conversa
            const savedQuestionIndex = localStorage.getItem('myconQuestionIndex');
            if (savedQuestionIndex) {
                currentQuestionIndex = parseInt(savedQuestionIndex);
            }
        } catch (e) {
            console.error('Erro ao carregar dados do usuário:', e);
        }
    }
}

// Função para salvar configurações no localStorage
function saveConfigToStorage() {
    try {
        localStorage.setItem('myconConfig', JSON.stringify(config));
    } catch (e) {
        console.error('Erro ao salvar configurações:', e);
    }
}

// Função para salvar dados do usuário no localStorage
function saveUserData() {
    try {
        localStorage.setItem('myconUserData', JSON.stringify(userData));
        localStorage.setItem('myconQuestionIndex', currentQuestionIndex.toString());
    } catch (e) {
        console.error('Erro ao salvar dados do usuário:', e);
    }
}

// Fechar o modal clicando fora dele
window.addEventListener('click', function(event) {
    if (event.target === configModal) {
        closeConfigModal();
    }
    if (event.target === passwordModal) {
        passwordModal.style.display = 'none';
    }
});

