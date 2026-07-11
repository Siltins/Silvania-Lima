# Guia de Distribuição e Instalação Multiplataforma 🚀
## Planilha de Controle Financeiro Pessoal SaaS

Este documento fornece as instruções detalhadas para você instalar o aplicativo em qualquer plataforma (Computador e Celular), gerar executáveis independentes e publicar o aplicativo nas lojas oficiais (**Google Play Store** e **Apple App Store**).

---

## 1. Instalação Imediata como PWA (Celular e Computador) 📱💻
O aplicativo foi otimizado como um **Progressive Web App (PWA)**. Isso significa que você pode instalá-lo diretamente do navegador, sem precisar baixar arquivos de fontes desconhecidas ou pagar taxas em lojas. Ele se comportará exatamente como um aplicativo nativo: terá um ícone próprio, funcionará em tela cheia (sem a barra de endereço do navegador) e carregará instantaneamente.

### Como Instalar no Celular:
* **Android (Google Chrome):**
  1. Acesse o link de visualização ou produção do seu aplicativo no celular.
  2. Toque no banner "Adicionar à tela inicial" que aparece na parte inferior ou toque nos **três pontos** no canto superior direito.
  3. Selecione **"Instalar aplicativo"** ou **"Adicionar à tela inicial"**.
  4. Pronto! O ícone do aplicativo estará na sua gaveta de apps.

* **iOS / iPhone (Apple Safari):**
  1. Abra o link do aplicativo no **Safari**.
  2. Toque no botão **"Compartilhar"** (ícone de um quadrado com uma seta para cima na barra inferior).
  3. Role a lista e selecione **"Adicionar à Tela de Início"**.
  4. Toque em "Adicionar" no canto superior direito.
  5. O ícone aparecerá imediatamente na sua tela inicial do iPhone.

### Como Instalar no Computador (Windows / macOS / Linux):
1. Abra o link do aplicativo no **Google Chrome** ou **Microsoft Edge**.
2. Na barra de endereços (ao lado da estrela de favoritos), clique no **ícone de computador com uma seta** ou nos três pontos e selecione **"Instalar Controle Financeiro Pessoal..."**.
3. O app se tornará um programa independente com ícone na sua área de trabalho e barra de tarefas.

---

## 2. Como Gerar um Executável Desktop (.EXE para Windows ou .DMG para Mac) 🖥️
Para transformar seu código em um instalador nativo que roda fora do navegador de forma 100% independente, você pode empacotar o projeto usando o **Electron** ou **Tauri** em seu computador local.

### Passo a Passo usando Electron:
1. **Baixe o projeto para seu computador** (exportando como ZIP pelo menu de configurações do AI Studio).
2. Certifique-se de ter o **Node.js** instalado na sua máquina.
3. Abra o terminal na pasta do projeto e instale o Electron como dependência de desenvolvimento:
   ```bash
   npm install electron electron-packager --save-dev
   ```
4. Crie um arquivo chamado `main.js` na raiz do seu projeto local com o seguinte código para carregar o aplicativo:
   ```javascript
   const { app, BrowserWindow } = require('electron');
   const path = require('path');

   function createWindow() {
     const win = new BrowserWindow({
       width: 1280,
       height: 800,
       webPreferences: {
         nodeIntegration: false,
         contextIsolation: true,
       },
       icon: path.join(__dirname, 'assets/icon.png') // ícone opcional
     });

     // Carrega a URL de produção do seu aplicativo ou a build local
     win.loadURL('https://SEU-APP-PRODUCAO.run.app'); 
     
     // Ou se quiser rodar offline com a build local:
     // win.loadFile(path.join(__dirname, 'dist/index.html'));
   }

   app.whenReady().then(createWindow);

   app.on('window-all-closed', () => {
     if (process.platform !== 'darwin') app.quit();
   });
   ```
5. No arquivo `package.json` local, adicione o seguinte script na seção `"scripts"`:
   ```json
   "build:electron": "electron-packager . ControleFinanceiro --platform=win32 --arch=x64 --out=dist-desktop --overwrite"
   ```
   *(Substitua `--platform=win32` por `darwin` para macOS ou `linux` para Linux).*
6. Execute o comando de empacotamento:
   ```bash
   npm run build:electron
   ```
7. Uma pasta chamada `dist-desktop` será criada contendo o arquivo executável (`.exe` ou `.app`) pronto para uso e distribuição!

---

## 3. Como Publicar nas Lojas de Aplicativos (Google Play & Apple App Store) 🛒
Para colocar o aplicativo nas lojas oficiais, o método mais moderno, rápido e recomendado para aplicações React/Vite é utilizar o **Capacitor** (criado pela equipe do Ionic). Ele envolve o seu código web em uma casca nativa que acessa as APIs de cada sistema e gera projetos compiláveis no **Android Studio** e **Xcode**.

### Passo 1: Preparando o Projeto com Capacitor
No seu computador local, execute os seguintes comandos no terminal do projeto:
1. Instale o core do Capacitor:
   ```bash
   npm install @capacitor/core @capacitor/cli
   ```
2. Inicialize o Capacitor informando o nome do app e a ID do pacote:
   ```bash
   npx cap init "Controle Financeiro" "com.seuNome.controlefinanceiro" --web-dir=dist
   ```
3. Instale as plataformas Android e iOS:
   ```bash
   npm install @capacitor/android @capacitor/ios
   ```
4. Adicione as plataformas ao projeto:
   ```bash
   npx cap add android
   npx cap add ios
   ```
5. Faça a build dos arquivos estáticos do React e sincronize-os com os apps nativos:
   ```bash
   npm run build
   npx cap sync
   ```

### Passo 2: Gerando os Arquivos das Lojas
* **Para Android (Google Play):**
  1. Abra o projeto no **Android Studio** executando:
     ```bash
     npx cap open android
     ```
  2. No Android Studio, vá em **Build > Generate Signed Bundle / APK**.
  3. Escolha **Android App Bundle (AAB)** (formato obrigatório pela Google Play) e crie uma chave de assinatura segura (Keystore).
  4. O Android Studio gerará o arquivo `.aab` assinado.

* **Para iOS (Apple App Store):**
  1. *(Necessário um computador macOS)* Abra o projeto no **Xcode** executando:
     ```bash
     npx cap open ios
     ```
  2. No Xcode, selecione um dispositivo genérico de build (*Any iOS Device*).
  3. Vá em **Product > Archive**.
  4. Siga as etapas de validação e envie diretamente para a sua conta de desenvolvedor da Apple.

---

## 4. Requisitos e Orientação para Publicação nas Lojas 📋

### Conta de Desenvolvedor Google Play (Android):
* **Custo:** Taxa única de **$25 USD** (aproximadamente R$130 - R$140).
* **Requisitos:** 
  - Conta Google pessoal ou corporativa.
  - Testes fechados: Atualmente, a Google exige que novas contas de desenvolvedores pessoais testem o aplicativo com pelo menos **20 testadores voluntários por no mínimo 14 dias seguidos** antes de liberar para o público geral.
* **Link para cadastro:** [Google Play Console](https://play.google.com/console/signup)

### Conta de Desenvolvedor Apple Developer (iOS):
* **Custo:** Anuidade de **$99 USD** (aproximadamente R$500 por ano).
* **Requisitos:**
  - Ter um dispositivo Apple (iPhone/Mac) para autenticação de dois fatores.
  - Registro de um CNPJ (D-U-N-S Number) se for publicar como empresa, ou documento de identidade para pessoa física.
  - Avaliação rigorosa da Apple: A Apple revisará o design e a utilidade do aplicativo manualmente (geralmente leva de 24h a 48h).
* **Link para cadastro:** [Apple Developer Program](https://developer.apple.com/programs/)

### Dicas para Aprovação Rápida:
1. **Política de Privacidade:** Ambas as lojas exigem um link para a política de privacidade do seu app. Você pode criar uma página simples e gratuita hospedada na web ou linkar no próprio app.
2. **Contas de Teste:** Se o seu aplicativo tiver tela de login ou dados pré-cadastrados, forneça credenciais de teste para que os revisores da Apple e do Google possam navegar por todas as telas do aplicativo.
3. **Capturas de Tela (Screenshots):** Prepare capturas de tela bonitas do celular simulando o uso do app para colocar na página de download da loja.
