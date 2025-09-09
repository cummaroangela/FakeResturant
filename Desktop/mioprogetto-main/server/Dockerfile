FROM ubuntu:24.04

RUN apt-get update && apt-get install -y \
    gcc \
    libmysqlclient-dev \
    libcjson-dev \
    make \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY . .

RUN gcc -o server -I/usr/include/mysql main.c db.c film.c utente.c -lmysqlclient -lcjson

EXPOSE 8080

CMD ["/bin/bash", "-c", "cd /app && ./server"]