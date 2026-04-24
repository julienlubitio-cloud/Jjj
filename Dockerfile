FROM node:18-bullseye-slim

# Installation de FFmpeg
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Installation des dépendances Node.js
COPY package*.json ./
RUN npm install

# Copie de tous les fichiers du dossier
COPY . .

# Création des dossiers temporaires
RUN mkdir -p uploads outputs

EXPOSE 3000

CMD ["npm", "start"]

