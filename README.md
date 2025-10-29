Painel Financeiro Pessoal (React + Firebase)
============================================

Conteúdo:
- Login com Google (Firebase Authentication)
- Salva os dados do painel no Firestore (por usuário)
- Gráficos com Recharts e animações com Framer Motion

COMO USAR (CodeSandbox):
1. Vá em https://codesandbox.io/s and clique em 'Create Sandbox' → 'Import Project' → 'Upload ZIP'.
2. Faça upload deste arquivo `painel_financeiro_react.zip`.
3. Após o upload, abra `src/firebase.js` e substitua o objeto `firebaseConfig` pelas credenciais do seu projeto Firebase (veja abaixo).
4. No Firebase Console:
   - Crie um novo projeto.
   - Ative Authentication → Sign-in method → Google.
   - Crie uma Firestore (modo de teste é ok para começar).
   - Copie as credenciais do SDK (Config) e cole em src/firebase.js.
5. Rode o sandbox; clique em "Open in New Window" para ver o app.
6. Ao entrar com Google, seus dados serão salvos automaticamente na Firestore sob o documento `users/{uid}`.

Segurança:
- O projeto usa Firebase; não compartilhe suas credenciais publicamente.
- Para uso pessoal, Firestore em modo seguro com regras restritas é recomendado.

Arquivos incluídos:
- package.json
- public/index.html
- src/index.js
- src/App.jsx
- src/firebase.js (COMENTADO — substitua as credenciais)
- src/styles.css

Boa sorte — se quiser, eu posso:
- Gerar um repositório GitHub pronto (e então o CodeSandbox pode importar direto).
- Ou orientar passo-a-passo para conectar seu Firebase.
