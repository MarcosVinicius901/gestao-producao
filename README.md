> DecoraCerto / Projeto_estagio: [Guia de producao](PRODUCAO.md).

# Gestão da Produção — para Mulheres Campesinas

Aplicativo mobile **Offline-First** feito 100% em **JavaScript (ES6+)**, seguindo as telas do modelo (`Aplicativo_Gestao_da_Producao_-_Telas_editaveis.pptx`) e a especificação técnica.

| Camada | Tecnologia |
|---|---|
| App | React Native + Expo, React Navigation, SQLite (`expo-sqlite`), Axios, NetInfo |
| API | Node.js + Express + MySQL (API REST), JWT |
| Sincronização | Bidirecional, por alterações, resolução de conflito "vale a mais recente" |

```
gestao-producao/
├── mobile/    app (Expo)       → src/{config,constants,theme,database,models,repositories,services,sync,components,screens,navigation,hooks,contexts,utils}
├── backend/   API (Express)    → src/{config,constants,models,repositories,services,controllers,routes,middlewares,validators,utils} + server.js
└── docker-compose.yml          → MySQL para desenvolvimento
```

---

## 1) Rodar o servidor (backend)

Precisa de **Node 18+** e um **MySQL 8** (ou MariaDB). Para subir um MySQL rápido: `docker compose up -d`.

```bash
cd backend
cp .env.example .env        # ajuste DB_USER / DB_PASSWORD / JWT_SECRET
npm install
npm start                   # cria o banco e as tabelas sozinho (AUTO_MIGRATE=true)
```

Teste: abra `http://localhost:3333/api/health`. O esquema também está em `backend/database/schema.sql`.

## 2) Rodar o app no celular (para testar)

```bash
cd mobile
cp .env.example .env        # EXPO_PUBLIC_API_URL = endereço da API
npm install
npx expo start
```

Abra com o app **Expo Go** (QR code). No `.env`, use o IP do computador na rede Wi-Fi, ex.: `http://192.168.0.10:3333/api` (no emulador Android: `http://10.0.2.2:3333/api`).

## 3) Gerar o app instalável (APK)

O APK precisa ser compilado com o Android SDK ou na nuvem da Expo (**EAS Build**, gratuito com conta em expo.dev). Eu não consegui gerar o `.apk` no ambiente em que montei o projeto (ele não tem Android SDK nem acesso aos servidores do Google). Para gerar:

```bash
cd mobile
npm install -g eas-cli
eas login
eas build:configure                      # só na primeira vez
# 1) coloque a URL pública da API em mobile/.env  (precisa ser https:// para funcionar em celulares reais)
eas build --platform android --profile preview     # gera um .apk para instalar direto
eas build --platform android --profile production  # gera .aab para a Google Play
```

O link do `.apk` aparece no fim do build. Para iPhone use `--platform ios` (exige conta Apple Developer).

## 4) Publicar a API

Suba a pasta `backend/` em qualquer servidor com Node + MySQL (VPS, Railway, Render, etc.), defina as variáveis do `.env` (**troque o `JWT_SECRET`**, `NODE_ENV=production`) e coloque HTTPS na frente (Nginx/Caddy ou o próprio provedor).

---

## Como funciona o "Offline-First"

* Tudo que a usuária faz grava primeiro no **SQLite do celular** — o app funciona sem internet.
* Cada registro tem `updated_at`, `deleted` e `dirty` (falta enviar). Quando há internet (ao abrir o app, ao voltar o sinal, a cada minuto e depois de cada gravação) o app **envia** o que está pendente (`POST /api/sync/push`) e **baixa** o que mudou (`GET /api/sync/pull`).
* O **estoque nunca é um número editado**: é a soma das movimentações (entrada/saída). Assim dois celulares nunca "brigam" por estoque.
* Em conflito no mesmo registro, vale a alteração mais recente. Exclusões são "suaves" e também sincronizam.
* **Entrar e criar conta precisam de internet** (uma vez). Depois disso o app abre e funciona offline. Ao sair da conta, o app avisa se ainda há anotações não enviadas.

## O que foi validado

* Código do app compila (bundle Android do Metro, sem erros).
* Lógica de negócio testada com os serviços reais sobre SQLite: estoque, venda (dinheiro e fiado), cancelamento, produção com custo, compra de matéria-prima → gasto, contas a receber/pagar, relatórios, regras de conflito de sincronização, transação "tudo ou nada" (44 verificações).
* API testada contra MariaDB: cadastro, login, duplicidade, recuperação de senha, perfil, conflito (alteração antiga perde), isolamento por usuária, exclusão de conta.
* Sincronização de ponta a ponta: celular A cria dados e envia; celular B entra com a mesma conta e recebe tudo (produto, foto, venda, fiado, estoque calculado), depois devolve uma alteração.

## O que **não** foi possível verificar / pontos de atenção

* **Não rodei o app em um celular ou emulador**: as telas foram construídas seguindo as imagens do modelo (cores, textos, fluxos), mas ajustes finos de espaçamento e aparência só aparecem no aparelho. Teste e me diga o que ajustar.
* **Recuperação de senha**: a API gera o código de 6 números, mas **não há provedor de SMS/e-mail ligado**. Em desenvolvimento o código aparece no console da API e na própria tela (modo de teste). Para produção, implemente o envio em `backend/src/utils/notifier.js` (Twilio, Zenvia, SendGrid...) e deixe `RESET_CODE_DEBUG=false`.
* **Avisos de estoque baixo / conta vencendo** aparecem dentro do app (cartões e destaques). **Não há notificações push** com o app fechado.
* Número de WhatsApp de suporte e o texto "Desenvolvido por" ainda são provisórios: edite em `mobile/src/config/app.js`.
* Pequenas adições necessárias para o fluxo funcionar e que não estavam no modelo: chave "Ainda não paguei/recebi" na tela de gasto/entrada (é o que cria contas a pagar/receber avulsas) e campo "Avisar quando ficar com menos de" na matéria-prima.
* O número da venda (nº 0001...) é sequencial **por aparelho**; se a mesma conta vender em dois celulares offline ao mesmo tempo, dois comprovantes podem ter o mesmo número.
* `package.json` do app não usa `"type": "module"` (o Metro/Expo já trata `import/export` e o campo atrapalha ferramentas do Expo); o backend usa `"type": "module"`, como na especificação.
* Versões: Expo SDK 58 / React Native 0.88 (as mais recentes no momento da montagem). Se o Expo Go da sua loja estiver numa versão diferente, rode `npx expo install --fix`.
