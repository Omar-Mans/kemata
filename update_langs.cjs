const fs = require('fs');
const path = require('path');

const langDir = path.join(__dirname, 'public', 'lang');
const files = fs.readdirSync(langDir).filter(f => f.endsWith('.json'));

const missingKeys = {
  en: {
    lbl_welcome_back: "Welcome Back",
    lbl_welcome_desc: "Ready to continue your adventure?",
    plh_confirm_pass: "Confirm Password",
    lbl_processing: "Processing..."
  },
  ar: {
    lbl_welcome_back: "مرحباً بعودتك",
    lbl_welcome_desc: "هل أنت مستعد لمواصلة مغامرتك؟",
    plh_confirm_pass: "تأكيد كلمة المرور",
    lbl_processing: "جاري المعالجة..."
  },
  fr: {
    lbl_welcome_back: "Bon retour",
    lbl_welcome_desc: "Prêt à continuer votre aventure?",
    plh_confirm_pass: "Confirmer le mot de passe",
    lbl_processing: "Traitement..."
  },
  de: {
    lbl_welcome_back: "Willkommen zurück",
    lbl_welcome_desc: "Bereit, Ihr Abenteuer fortzusetzen?",
    plh_confirm_pass: "Passwort bestätigen",
    lbl_processing: "Verarbeiten..."
  },
  es: {
    lbl_welcome_back: "Bienvenido de nuevo",
    lbl_welcome_desc: "¿Listo para continuar tu aventura?",
    plh_confirm_pass: "Confirmar contraseña",
    lbl_processing: "Procesando..."
  },
  it: {
    lbl_welcome_back: "Bentornato",
    lbl_welcome_desc: "Pronto a continuare la tua avventura?",
    plh_confirm_pass: "Conferma password",
    lbl_processing: "Elaborazione..."
  },
  ru: {
    lbl_welcome_back: "С возвращением",
    lbl_welcome_desc: "Готовы продолжить свое приключение?",
    plh_confirm_pass: "Подтвердите пароль",
    lbl_processing: "Обработка..."
  },
  zh: {
    lbl_welcome_back: "欢迎回来",
    lbl_welcome_desc: "准备好继续您的冒险了吗？",
    plh_confirm_pass: "确认密码",
    lbl_processing: "处理中..."
  }
};

files.forEach(file => {
  const langCode = file.replace('.json', '');
  const filePath = path.join(langDir, file);
  
  if (missingKeys[langCode]) {
    try {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      
      const newKeys = missingKeys[langCode];
      for (const [key, value] of Object.entries(newKeys)) {
        data[key] = value;
      }
      
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      console.log(`Updated ${file}`);
    } catch(err) {
      console.error(`Skipped ${file}:`, err);
    }
  }
});
