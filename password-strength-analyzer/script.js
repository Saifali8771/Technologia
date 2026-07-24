// Common weak passwords database
const commonWeakPasswords = [
    'password', 'password123', '123456', '123456789', 'qwerty', 'abc123',
    'letmein', 'welcome', 'monkey', 'dragon', 'master', 'password1',
    '1234567', 'login', 'admin', 'iloveyou', 'princess', 'solo',
    '1q2w3e4r', 'passw0rd', 'starwars', 'freedom', 'whatever',
    'shadow', 'sunshine', 'ashley', 'letmein', 'trustno1', 'hello'
];

// Analyze password strength
function analyzePassword() {
    const passwordInput = document.getElementById('passwordInput');
    const password = passwordInput.value;

    if (!password) {
        document.getElementById('strengthText').textContent = 'Enter a password to analyze';
        document.getElementById('strengthBar').className = 'strength-bar';
        document.getElementById('strengthDetails').innerHTML = '';
        resetRequirements();
        return;
    }

    const analysis = calculatePasswordStrength(password);
    updateUI(analysis);
}

// Calculate password strength score
function calculatePasswordStrength(password) {
    let score = 0;
    const feedback = [];
    const requirements = {
        length: false,
        uppercase: false,
        lowercase: false,
        numbers: false,
        special: false,
        notCommon: false
    };

    // Check length (8+ characters = 20 points, 12+ = 30 points, 16+ = 40 points)
    if (password.length >= 8) {
        requirements.length = true;
        score += 20;
        if (password.length >= 12) score += 10;
        if (password.length >= 16) score += 10;
    }

    // Check uppercase letters
    if (/[A-Z]/.test(password)) {
        requirements.uppercase = true;
        score += 15;
    } else {
        feedback.push('Add uppercase letters (A-Z)');
    }

    // Check lowercase letters
    if (/[a-z]/.test(password)) {
        requirements.lowercase = true;
        score += 15;
    } else {
        feedback.push('Add lowercase letters (a-z)');
    }

    // Check numbers
    if (/[0-9]/.test(password)) {
        requirements.numbers = true;
        score += 15;
    } else {
        feedback.push('Add numbers (0-9)');
    }

    // Check special characters
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        requirements.special = true;
        score += 20;
    } else {
        feedback.push('Add special characters (!@#$%^&*)');
    }

    // Check against common passwords
    if (!commonWeakPasswords.includes(password.toLowerCase())) {
        requirements.notCommon = true;
        score += 10;
    } else {
        feedback.push('⚠️ This is a common weak password');
        score = Math.min(score, 20);
    }

    // Penalize sequential characters
    if (hasSequentialCharacters(password)) {
        score -= 10;
        feedback.push('Avoid sequential characters (abc, 123)');
    }

    // Penalize repeated characters
    if (hasRepeatedCharacters(password)) {
        score -= 5;
        feedback.push('Reduce repeated characters');
    }

    // Penalize patterns
    if (hasCommonPatterns(password)) {
        score -= 15;
        feedback.push('Avoid common patterns');
    }

    // Ensure score is within 0-100
    score = Math.max(0, Math.min(100, score));

    return {
        score: score,
        strength: getStrengthLevel(score),
        feedback: feedback,
        requirements: requirements
    };
}

// Helper functions for password analysis
function hasSequentialCharacters(password) {
    for (let i = 0; i < password.length - 2; i++) {
        const char1 = password.charCodeAt(i);
        const char2 = password.charCodeAt(i + 1);
        const char3 = password.charCodeAt(i + 2);

        if (char2 === char1 + 1 && char3 === char2 + 1) {
            return true;
        }
    }
    return false;
}

function hasRepeatedCharacters(password) {
    const repeats = password.match(/(.)\1{2,}/g);
    return repeats !== null;
}

function hasCommonPatterns(password) {
    const patterns = [
        /^[a-z]+[0-9]+$/i,        // letters followed by numbers
        /^[0-9]+[a-z]+$/i,        // numbers followed by letters
        /qwerty/i,                // keyboard patterns
        /asdf/i,
        /zxcv/i,
        /123/,
        /456/,
        /789/
    ];

    return patterns.some(pattern => pattern.test(password));
}

function getStrengthLevel(score) {
    if (score < 30) return 'weak';
    if (score < 60) return 'fair';
    if (score < 80) return 'good';
    return 'strong';
}

// Update UI based on analysis
function updateUI(analysis) {
    // Update strength bar
    const strengthBar = document.getElementById('strengthBar');
    strengthBar.className = `strength-bar ${analysis.strength}`;

    // Update strength text
    const strengthText = document.getElementById('strengthText');
    strengthText.className = `strength-text ${analysis.strength}`;
    
    const strengthLabels = {
        'weak': '❌ Weak Password',
        'fair': '⚠️ Fair Password',
        'good': '✓ Good Password',
        'strong': '✅ Strong Password'
    };
    
    strengthText.textContent = `${strengthLabels[analysis.strength]} (Score: ${analysis.score}/100)`;

    // Update requirements
    updateRequirements(analysis.requirements);

    // Update feedback
    updateFeedback(analysis.feedback);
}

// Update requirements checklist
function updateRequirements(requirements) {
    const requirementMap = {
        'length': 'req-length',
        'uppercase': 'req-uppercase',
        'lowercase': 'req-lowercase',
        'numbers': 'req-numbers',
        'special': 'req-special',
        'notCommon': 'req-no-common'
    };

    for (let [key, elementId] of Object.entries(requirementMap)) {
        const element = document.getElementById(elementId);
        const checkbox = element.querySelector('.checkbox');
        
        if (requirements[key]) {
            element.classList.add('met');
            checkbox.textContent = '☑';
        } else {
            element.classList.remove('met');
            checkbox.textContent = '☐';
        }
    }
}

// Update feedback
function updateFeedback(feedback) {
    const detailsDiv = document.getElementById('strengthDetails');
    
    if (feedback.length === 0) {
        detailsDiv.innerHTML = '<strong>✅ Excellent! Your password meets all security requirements.</strong>';
    } else {
        detailsDiv.innerHTML = '<strong>Suggestions:</strong>' +
            feedback.map(item => `<div>• ${item}</div>`).join('');
    }
}

// Reset requirements
function resetRequirements() {
    const requirementIds = ['req-length', 'req-uppercase', 'req-lowercase', 'req-numbers', 'req-special', 'req-no-common'];
    requirementIds.forEach(id => {
        const element = document.getElementById(id);
        element.classList.remove('met');
        element.querySelector('.checkbox').textContent = '☐';
    });
}

// Toggle password visibility
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('passwordInput');
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
}

// Generate strong password
function generatePassword() {
    const useUppercase = document.getElementById('useUppercase').checked;
    const useLowercase = document.getElementById('useLowercase').checked;
    const useNumbers = document.getElementById('useNumbers').checked;
    const useSpecial = document.getElementById('useSpecial').checked;
    const length = parseInt(document.getElementById('passwordLength').value);

    let characters = '';
    
    if (useUppercase) characters += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (useLowercase) characters += 'abcdefghijklmnopqrstuvwxyz';
    if (useNumbers) characters += '0123456789';
    if (useSpecial) characters += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (characters === '') {
        alert('Please select at least one character type');
        return;
    }

    let password = '';
    
    // Ensure at least one character from each selected type
    if (useUppercase) password += characters[Math.floor(Math.random() * 26)];
    if (useLowercase) password += characters[26 + Math.floor(Math.random() * 26)];
    if (useNumbers) password += '0123456789'[Math.floor(Math.random() * 10)];
    if (useSpecial) password += '!@#$%^&*()'[Math.floor(Math.random() * 10)];

    // Fill remaining length with random characters
    for (let i = password.length; i < length; i++) {
        password += characters[Math.floor(Math.random() * characters.length)];
    }

    // Shuffle password
    password = password.split('').sort(() => Math.random() - 0.5).join('');

    document.getElementById('generatedPassword').value = password;
    
    // Analyze the generated password
    const analysis = calculatePasswordStrength(password);
    const strengthBar = document.getElementById('strengthBar');
    strengthBar.className = `strength-bar ${analysis.strength}`;
}

// Update password length display
document.getElementById('passwordLength').addEventListener('input', function() {
    document.getElementById('lengthDisplay').textContent = this.value;
});

// Copy to clipboard
function copyToClipboard() {
    const generatedPassword = document.getElementById('generatedPassword');
    
    if (!generatedPassword.value) {
        alert('Generate a password first');
        return;
    }

    generatedPassword.select();
    document.execCommand('copy');

    const notification = document.getElementById('copyNotification');
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 2000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Set initial password length display
    document.getElementById('lengthDisplay').textContent = '16';
    
    // Add Enter key support
    document.getElementById('passwordInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') analyzePassword();
    });

    // Generate initial password
    generatePassword();
});

// Format password input for better readability (optional)
document.getElementById('passwordInput').addEventListener('paste', function() {
    setTimeout(() => analyzePassword(), 10);
});
