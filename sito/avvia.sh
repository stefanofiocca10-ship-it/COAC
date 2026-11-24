#!/bin/bash
cd "$(dirname "$0")"
CARTELLA="$(pwd)"

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "Sul server manca Node.js. Va installato una volta, poi si rilancia questo file."
  exit 1
fi

echo "Installo i componenti..."
npm install || exit 1

echo "Preparo il sito..."
npm run build || exit 1

if ! command -v systemctl >/dev/null 2>&1; then
  echo "Il sito è pronto. Per accenderlo: npm start"
  echo "Resta acceso finché questa finestra è aperta. L'indirizzo è quello del server, porta 3000."
  exit 0
fi

if [ "$(id -u)" -ne 0 ]; then
  echo "Per lasciarlo acceso anche dopo, rilanciare con: sudo bash avvia.sh"
  exit 1
fi

NODE="$(command -v node)"
cat > /etc/systemd/system/coac.service <<EOF
[Unit]
Description=Sito del Consorzio Opere Agrarie Cravegna
After=network.target

[Service]
WorkingDirectory=$CARTELLA
ExecStart=$NODE $CARTELLA/node_modules/next/dist/bin/next start -p 3000
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable coac
systemctl restart coac

echo "Il sito è acceso, anche se si chiude questa finestra."
echo "Si apre con l'indirizzo del server, porta 3000."
