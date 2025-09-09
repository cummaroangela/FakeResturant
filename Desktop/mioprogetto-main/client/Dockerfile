FROM node:18

WORKDIR /app

# Copia i file di package e installa le dipendenze
COPY package*.json ./
RUN npm install

# Copia tutto il codice del client
COPY . .

# Esponi la porta del client
EXPOSE 3000

# Avvia il client
CMD ["npm", "start"]
