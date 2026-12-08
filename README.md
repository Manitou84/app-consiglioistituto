# Consiglio d'Istituto — web app (iPhone, Android, tablet, PC)

Indirizzo: https://manitou84.github.io/app-consiglioistituto/

Stessa app del programma per Mac, nel browser. I dati stanno su Supabase, protetti dal login
(nome utente + password) e dalle regole delle stanze; nel telefono resta una copia per usarla anche offline.

- **iPhone**: apri l'indirizzo con Safari › Condividi › **Aggiungi alla schermata Home**.
- **Android**: apri l'indirizzo con Chrome › menu › **Installa app**.

Chi è stato invitato sceglie **Primo accesso** con nome utente e codice di attivazione ricevuti su WhatsApp.

`.github/workflows/sveglia-supabase.yml` interroga Supabase ogni 3 giorni, così il database gratuito non va in pausa.
