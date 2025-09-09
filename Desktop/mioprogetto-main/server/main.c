/*#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <errno.h>
#include <pthread.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <mysql.h>
#include "cJSON.h"
#include "db.h"
#include "utente.h"
#include "film.h"

#define SOCKET int
#define INVALID_SOCKET -1
#define closesocket close*/

/* è un server http multithread in C che accetta richieste su diverse rotte e risponde in JSON*/
/*void send_json_response(SOCKET clientSocket, const char* status, const char* messageJson) {
    char response[1024];
    int contentLength = strlen(messageJson);

    sprintf(response,
        "HTTP/1.1 %s\r\n"
        "Content-Type: application/json\r\n"
        "Access-Control-Allow-Origin: *\r\n"
        "Access-Control-Allow-Methods: PUT, POST, GET, OPTIONS\r\n"
        "Access-Control-Allow-Headers: Content-Type\r\n"
        "Content-Length: %d\r\n\r\n"
        "%s",
        status, contentLength, messageJson);

    send(clientSocket, response, strlen(response), 0);
}

void* handle_client(void* arg) {
    SOCKET clientSocket = *((SOCKET*)arg);
    free(arg);
    char buffer[8192];

    int received = recv(clientSocket, buffer, sizeof(buffer) - 1, 0);
    if (received <= 0) {
        closesocket(clientSocket);
        pthread_exit(NULL);
    }

    buffer[received] = '\0';

    if (strstr(buffer, "OPTIONS") == buffer) {
        const char* corsResponse =
            "HTTP/1.1 204 No Content\r\n"
            "Access-Control-Allow-Origin: *\r\n"
            "Access-Control-Allow-Methods: PUT, POST, GET, OPTIONS\r\n"
            "Access-Control-Allow-Headers: Content-Type\r\n"
            "Content-Length: 0\r\n\r\n";
        send(clientSocket, corsResponse, strlen(corsResponse), 0);
        closesocket(clientSocket);
        pthread_exit(NULL);
    }

    char* route = NULL;
    if (strstr(buffer, "PUT /utente/add")) route = "register";
    else if (strstr(buffer, "POST /utente/login")) route = "login";
    else if (strstr(buffer, "POST /utente/esiste")) route = "exists";
    else if (strstr(buffer, "GET /film/all")) route = "list";
    else if (strstr(buffer, "POST /film/add")) route = "addfilm";
    else if (strstr(buffer, "POST /film/noleggiati")) route = "listnoleggiati";
    else if (strstr(buffer, "POST /film/noleggia")) route = "noleggiafilm";
    else if (strstr(buffer, "POST /utente/reset_password")) route = "resetpwd";
    else if (strstr(buffer, "POST /film/scaduti")) route = "scadutifilm";
    else if (strstr(buffer, "POST /film/restituisci")) route = "restituiscifilm";
    else if (strstr(buffer, "POST /film/search")) route = "search_films";

    if (route && strcmp(route, "list") == 0) {
        char* film_list_json = list_all_films();
        send_json_response(clientSocket, "200 OK", film_list_json);
        free(film_list_json);
        closesocket(clientSocket);
        pthread_exit(NULL);
    }

    char* body = strstr(buffer, "\r\n\r\n");
    if (!body) {
        send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Corpo della richiesta mancante.\"}");
        closesocket(clientSocket);
        pthread_exit(NULL);
    }

    body += 4;
    cJSON* json = cJSON_Parse(body);
    if (!json) {
        send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"JSON non valido.\"}");
        closesocket(clientSocket);
        pthread_exit(NULL);
    }
    // AGGIUNTA: RICERCA FILM - CODICE CORRETTO
if (route && strcmp(route, "search_films") == 0) {
    const cJSON* search_term = cJSON_GetObjectItemCaseSensitive(json, "search");
    if (search_term && cJSON_IsString(search_term)) {
        char* result_json = search_films(search_term->valuestring);
        if (result_json) {
            send_json_response(clientSocket, "200 OK", result_json);
            free(result_json); // IMPORTANTE: libera la memoria allocata da search_films
        } else {
            send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante la ricerca.\"}");
        }
    } else {
        send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campo search mancante o non valido.\"}");
    }

    }
     else if (route && strcmp(route, "register") == 0) {
        const cJSON* nome = cJSON_GetObjectItem(json, "nome");
        const cJSON* cognome = cJSON_GetObjectItem(json, "cognome");
        const cJSON* email = cJSON_GetObjectItem(json, "email");
        const cJSON* password = cJSON_GetObjectItem(json, "password");
        if (nome && cognome && email && password) {
            if (user_already_exists(email->valuestring)) {
                send_json_response(clientSocket, "409 Conflict", "{\"message\":\"Utente già registrato.\"}");
            } else {
                save_user(nome->valuestring, cognome->valuestring, email->valuestring, password->valuestring);
                send_json_response(clientSocket, "200 OK", "{\"message\":\"Utente registrato correttamente!\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
        }
    } 
    else if (strcmp(route, "login") == 0) {
        const cJSON* email = cJSON_GetObjectItem(json, "email");
        const cJSON* password = cJSON_GetObjectItem(json, "password");

        if (email && password) {
            if (user_exists(email->valuestring, password->valuestring)) {
                send_json_response(clientSocket, "200 OK", "{\"status\":\"success\",\"message\":\"Login effettuato con successo!\"}");
            } else {
                send_json_response(clientSocket, "401 Unauthorized", "{\"message\":\"Username e Password non corretti!\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Username o Password mancanti.\"}");
        }
    } 
    else if (strcmp(route, "resetpwd") == 0) {
        const cJSON* email = cJSON_GetObjectItem(json, "email");
        const cJSON* new_password = cJSON_GetObjectItem(json, "nuova_password");

        if (email && new_password) {
            int result = reset_password(email->valuestring, new_password->valuestring);
            if (result == 1) {
                send_json_response(clientSocket, "200 OK", "{\"message\":\"Password aggiornata correttamente.\"}");
            } else {
                send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante l'aggiornamento della password.\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
        }
    }
    else if (strcmp(route, "exists") == 0) {
        const cJSON* email = cJSON_GetObjectItem(json, "email");

        if (email) {
            if (user_already_exists(email->valuestring)) {
                send_json_response(clientSocket, "200 OK", "{\"exists\":true}");
            } else {
                send_json_response(clientSocket, "200 OK", "{\"exists\":false}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Email mancante.\"}");
        }
    } 
    else if (strcmp(route, "addfilm") == 0) {
        const cJSON* titolo = cJSON_GetObjectItem(json, "titolo");
        const cJSON* genere = cJSON_GetObjectItem(json, "genere");
        const cJSON* regista = cJSON_GetObjectItem(json, "regista");
        const cJSON* copie_totali = cJSON_GetObjectItem(json, "copie_totali");
        const cJSON* copie_disponibili = cJSON_GetObjectItem(json, "copie_disponibili");

        if (titolo && genere && regista && copie_totali && copie_disponibili) {
            int success = save_movie(titolo->valuestring, genere->valuestring, regista->valuestring,
                                     copie_totali->valueint, copie_disponibili->valueint);
            if (success) {
                send_json_response(clientSocket, "200 OK", "{\"message\":\"Film inserito con successo.\"}");
            } else {
                send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante l'inserimento del film.\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
        }
    }
    else if (strcmp(route, "listnoleggiati") == 0) {
        const cJSON* email = cJSON_GetObjectItem(json, "email");
        if (email) {
            char* result_json = list_film_noleggiati_non_restituiti(email->valuestring);
            if (result_json) {
                send_json_response(clientSocket, "200 OK", result_json);
                free(result_json);
            } else {
                send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante il recupero dei film noleggiati.\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Email mancante.\"}");
        }
    }
    else if (strcmp(route, "noleggiafilm") == 0) {
        const cJSON* email = cJSON_GetObjectItem(json, "email");
        const cJSON* idfilm = cJSON_GetObjectItem(json, "film_id");
        const cJSON* quantita_json = cJSON_GetObjectItem(json, "quantita");

        if (email && idfilm) {
            int quantita = 1; // default
            if (quantita_json && quantita_json->type == cJSON_Number && quantita_json->valueint > 0) {
                quantita = quantita_json->valueint;
            }

            int max_per_film = 3; 
            int result = noleggia_film(email->valuestring, idfilm->valueint, max_per_film, quantita);

            switch (result) {
                case 1:
                    send_json_response(clientSocket, "200 OK", "{\"success\":true, \"message\":\"Noleggio effettuato con successo!\"}");
                    break;
                case -3:
                    send_json_response(clientSocket, "404 Not Found", "{\"success\":false, \"message\":\"Utente non trovato.\"}");
                    break;
                case -5:
                    send_json_response(clientSocket, "409 Conflict", "{\"success\":false, \"message\":\"Le copie sono terminate,probabilmente sono state noleggiate da un altro utente.\"}");
                    break;
                case -7:
                    send_json_response(clientSocket, "409 Conflict", "{\"success\":false, \"message\":\"Hai raggiunto il numero massimo di copie per questo film.\"}");
                    break;
                case -12:
                    send_json_response(clientSocket, "409 Conflict", "{\"success\":false, \"message\":\"Hai raggiunto il numero massimo di film diversi noleggiati.\"}");
                    break;
                case -11:
                    send_json_response(clientSocket, "500 Internal Server Error", "{\"success\":false, \"message\":\"Errore nel conteggio dei film noleggiati.\"}");
                    break;
                default:
                    send_json_response(clientSocket, "500 Internal Server Error", "{\"success\":false, \"message\":\"Errore durante il noleggio.\"}");
                    break;
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"success\":false, \"message\":\"Campi mancanti nel JSON.\"}");
        }
    }
    else if (strcmp(route, "scadutifilm") == 0) {
        const cJSON* email = cJSON_GetObjectItem(json, "email");
        if (email) {
            char* result_json = controlla_prestiti_scaduti_utente(email->valuestring);
            if (result_json) {
                send_json_response(clientSocket, "200 OK", result_json);
                free(result_json);
            } else {
                send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante il controllo dei film scaduti.\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Email mancante.\"}");
        }
    }
    else if (strcmp(route, "restituiscifilm") == 0) {
        const cJSON* email = cJSON_GetObjectItem(json, "email");
        const cJSON* film_id = cJSON_GetObjectItem(json, "film_id");

        if (email && film_id) {
            int result = restituisci_film(email->valuestring, film_id->valueint);
            if (result == 1) {
                send_json_response(clientSocket, "200 OK", "{\"message\":\"Film restituito con successo.\"}");
            } else if (result == -5) {
                send_json_response(clientSocket, "404 Not Found", "{\"message\":\"Nessun prestito attivo trovato.\"}");
            } else {
                send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante la restituzione del film.\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
        }
    }

    cJSON_Delete(json);
    closesocket(clientSocket); //chiude la connessione client e termina el thread
    pthread_exit(NULL);
}

int main() {
    SOCKET serverSocket, *clientSocket;
    struct sockaddr_in server, client;
    socklen_t clientSize;

    serverSocket = socket(AF_INET, SOCK_STREAM, 0); //crea un socket TCP(SOCK_STREAM) per IPv4(AF_INET)
    if (serverSocket == INVALID_SOCKET) {
        perror("Errore nella creazione del socket");
        exit(EXIT_FAILURE);
    }

    int opt = 1;
    setsockopt(serverSocket, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt)); //verifica che non ci siano errori(INVALID_SOCKET=-1)

    server.sin_family = AF_INET;
    server.sin_addr.s_addr = INADDR_ANY;
    server.sin_port = htons(8080); //imposta IP e porta(8080) su cui il server ascolta
    //permette il riuso della porta senza aspettare TIME_WAIT

    if (bind(serverSocket, (struct sockaddr*)&server, sizeof(server)) < 0) {
        perror("Errore nella bind"); 
        close(serverSocket);
        exit(EXIT_FAILURE);
    }
//bind: lega socket alla porta, listen: mette il socket in modalità ascolto, 5:backlog massimo(max client in attesa)
    if (listen(serverSocket, 5) < 0) {
        perror("Errore nella listen");
        close(serverSocket);
        exit(EXIT_FAILURE);
    }

    printf("Server C multithread in ascolto su http://localhost:8080\n");

    while (1) {
        clientSize = sizeof(client); //accetta una connessione
        clientSocket = malloc(sizeof(SOCKET)); //alloca dinamicamente spazio per el socket client
        *clientSocket = accept(serverSocket, (struct sockaddr*)&client, &clientSize); 
        //accetta una connessione in entrata su un socket in ascolto(serverSocket),blocca l'esecuzione finchè un client non si connette,restituisce un nuovo socket oer comunicare con quel client
        if (*clientSocket < 0) {
            perror("Errore nella accept");
            free(clientSocket);
            continue;
        }

        pthread_t thread_id;
        if (pthread_create(&thread_id, NULL, handle_client, (void*)clientSocket) != 0) { //avvia un thread per gestire quel client
            perror("Errore nella creazione del thread");
            free(clientSocket);
        } else {
            pthread_detach(thread_id); //pthread_detach:rilascia automaticamente risorse del thread al termine
        }
        //ogni client viene servito da un thread indipendente
        /* ogni chiamata accept() accetta un cloient socker,crea un thread pthread_create che
         gestisce indipendentemente quella connessione,più client-> più thread attivi in simultanea*/
  /*/  }

    closesocket(serverSocket);
    return 0;
}*/


// main.c — versione corretta e più robusta
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <errno.h>
#include <pthread.h>
#include <sys/socket.h>
#include <netinet/in.h>
#include <arpa/inet.h>
#include <mysql.h>
#include "cJSON.h"
#include "db.h"
#include "utente.h"
#include "film.h"

#define SOCKET int
#define INVALID_SOCKET -1
#define closesocket close

// versione di strcasestr per portabilità (usa if non disponibile)
#ifndef _GNU_SOURCE
char *strcasestr_port(const char *haystack, const char *needle) {
    if (!haystack || !needle) return NULL;
    size_t nlen = strlen(needle);
    if (nlen == 0) return (char*)haystack;
    for (; *haystack; haystack++) {
        if (strncasecmp(haystack, needle, nlen) == 0)
            return (char*)haystack;
    }
    return NULL;
}
#define strcasestr(str, sub) strcasestr_port(str, sub)
#endif

// send_json_response sicura (aloca dinamicamente la risposta completa)
void send_json_response(SOCKET clientSocket, const char* status, const char* messageJson) {
    if (!status || !messageJson) return;

    int contentLength = (int)strlen(messageJson);
    
    // Calcola la dimensione necessaria
    const char *template =
        "HTTP/1.1 %s\r\n"
        "Content-Type: application/json\r\n"
        "Access-Control-Allow-Origin: *\r\n"
        "Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS\r\n"
        "Access-Control-Allow-Headers: Content-Type\r\n"
        "Content-Length: %d\r\n\r\n"
        "%s";
    
    int needed = snprintf(NULL, 0, template, status, contentLength, messageJson) + 1;
    char *response = (char*)malloc(needed);
    
    if (!response) {
        const char *err = "HTTP/1.1 500 Internal Server Error\r\nContent-Length: 0\r\n\r\n";
        send(clientSocket, err, strlen(err), 0);
        return;
    }
    
    snprintf(response, needed, template, status, contentLength, messageJson);
    send(clientSocket, response, strlen(response), 0);
    free(response);
}

// read_http_request: legge header+body rispettando Content-Length.
// Ritorna malloc'ed buffer con tutto il contenuto (deve essere freeato dal chiamante).
char* read_http_request(SOCKET clientSocket) {
    const int STEP = 4096;
    int cap = STEP;
    char *buf = malloc(cap);
    if (!buf) return NULL;

    int total = 0;
    ssize_t bytes = 0;

    // leggi iniziale (bloccante). Poi eventualmente leggi di più se header incompleto o body incompleto.
    bytes = recv(clientSocket, buf + total, cap - total - 1, 0);
    if (bytes <= 0) { free(buf); return NULL; }
    total += (int)bytes;
    buf[total] = '\0';

    // trova la fine degli header
    char *headers_end = strstr(buf, "\r\n\r\n");
    while (!headers_end) {
        cap += STEP;
        char *tmp = realloc(buf, cap);
        if (!tmp) { free(buf); return NULL; }
        buf = tmp;
        bytes = recv(clientSocket, buf + total, STEP, 0);
        if (bytes <= 0) break;
        total += (int)bytes;
        buf[total] = '\0';
        headers_end = strstr(buf, "\r\n\r\n");
    }

    if (!headers_end) {
        // non abbiamo header completi, restituisci quello che abbiamo (caller gestirà l'errore)
        return buf;
    }

    // estrai Content-Length (case-insensitive)
    char *cl_hdr = strcasestr(buf, "Content-Length:");
    int content_len = 0;
    if (cl_hdr) {
        cl_hdr += strlen("Content-Length:");
        while (*cl_hdr == ' ' || *cl_hdr == '\t') cl_hdr++;
        content_len = atoi(cl_hdr);
    }

    int header_len = (int)(headers_end - buf) + 4;
    int body_have = total - header_len;

    while (body_have < content_len) {
        int need = content_len - body_have;
        if (cap - total - 1 < need) {
            cap = total + need + 1;
            char *tmp = realloc(buf, cap);
            if (!tmp) { free(buf); return NULL; }
            buf = tmp;
        }
        bytes = recv(clientSocket, buf + total, need, 0);
        if (bytes <= 0) break;
        total += (int)bytes;
        body_have = total - header_len;
        buf[total] = '\0';
    }

    return buf;
}

void* handle_client(void* arg) {
    SOCKET clientSocket = *((SOCKET*)arg);
    free(arg);

    char *request = read_http_request(clientSocket);
    if (!request) {
        closesocket(clientSocket);
        pthread_exit(NULL);
    }

    // Gestione CORS preflight (OPTIONS)
    if (strstr(request, "OPTIONS") != NULL) {
    const char* corsResponse = 
        "HTTP/1.1 204 No Content\r\n"
        "Access-Control-Allow-Origin: *\r\n"
        "Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS\r\n"
        "Access-Control-Allow-Headers: Content-Type\r\n"
        "Content-Length: 0\r\n\r\n";
    send(clientSocket, corsResponse, strlen(corsResponse), 0);
    free(request);
    closesocket(clientSocket);
    pthread_exit(NULL);
}

    // Determina la route (se presente nella request line)
    char* route = NULL;
    if (strstr(request, "PUT /utente/add")) route = "register";
    else if (strstr(request, "POST /utente/login")) route = "login";
    else if (strstr(request, "POST /utente/esiste")) route = "exists";
    else if (strstr(request, "GET /film/all")) route = "list";
    else if (strstr(request, "POST /film/add")) route = "addfilm";
    else if (strstr(request, "POST /film/noleggiati")) route = "listnoleggiati";
    else if (strstr(request, "POST /film/noleggia")) route = "noleggiafilm";
    else if (strstr(request, "POST /utente/reset_password")) route = "resetpwd";
    else if (strstr(request, "POST /film/scaduti")) route = "scadutifilm";
    else if (strstr(request, "POST /film/restituisci")) route = "restituiscifilm";
    else if (strstr(request, "POST /film/search")) route = "search_films";

    // route GET /film/all (lista) — support rapido
    if (route && strcmp(route, "list") == 0) {
        char* film_list_json = list_all_films();
        if (!film_list_json) film_list_json = strdup("{\"films\":[]}");
        send_json_response(clientSocket, "200 OK", film_list_json);
        free(film_list_json);
        free(request);
        closesocket(clientSocket);
        pthread_exit(NULL);
    }

    // trova body dopo \r\n\r\n
    char* body = strstr(request, "\r\n\r\n");
    if (!body) {
        send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Corpo della richiesta mancante.\"}");
        free(request);
        closesocket(clientSocket);
        pthread_exit(NULL);
    }
    body += 4;

    // parsing JSON (se presente)
    cJSON* json = cJSON_Parse(body);
    if (!json) {
        send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"JSON non valido.\"}");
        free(request);
        closesocket(clientSocket);
        pthread_exit(NULL);
    }

    // Fallback: se route non trovato nella request-line, prova a leggere "action" dal JSON
    if (!route) {
        const cJSON* action = cJSON_GetObjectItemCaseSensitive(json, "action");
        if (action && cJSON_IsString(action) && action->valuestring) {
            if (strcmp(action->valuestring, "search_films") == 0) route = "search_films";
            else if (strcmp(action->valuestring, "noleggiafilm") == 0) route = "noleggiafilm";
            else if (strcmp(action->valuestring, "listnoleggiati") == 0) route = "listnoleggiati";
            // aggiungi altri fallback se necessario
        }
    }

    // --- DISPATCH: ricerca film ---
    if (route && strcmp(route, "search_films") == 0) {
        const cJSON* search_item = cJSON_GetObjectItemCaseSensitive(json, "search");
        const char* search_term = NULL;
        if (search_item && cJSON_IsString(search_item) && search_item->valuestring) {
            search_term = search_item->valuestring;
        } else {
            // Accetta anche chiave "term" come fallback
            const cJSON* term_item = cJSON_GetObjectItemCaseSensitive(json, "term");
            if (term_item && cJSON_IsString(term_item) && term_item->valuestring)
                search_term = term_item->valuestring;
        }

        if (!search_term) {
            // Campo search mancante: rispondi 400
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campo search mancante o non valido.\"}");
        } else {
            char* result_json = search_films(search_term);
            if (result_json) {
                send_json_response(clientSocket, "200 OK", result_json);
                free(result_json);
            } else {
                send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante la ricerca.\"}");
            }
        }
    }
    // --- resto del dispatch (mantengo la tua logica originale ma con controlli NULL) ---
    else if (route && strcmp(route, "register") == 0) {
        const cJSON* nome = cJSON_GetObjectItemCaseSensitive(json, "nome");
        const cJSON* cognome = cJSON_GetObjectItemCaseSensitive(json, "cognome");
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        const cJSON* password = cJSON_GetObjectItemCaseSensitive(json, "password");
        if (nome && cognome && email && password && cJSON_IsString(nome) && cJSON_IsString(cognome) && cJSON_IsString(email) && cJSON_IsString(password)) {
            if (user_already_exists(email->valuestring)) {
                send_json_response(clientSocket, "409 Conflict", "{\"message\":\"Utente già registrato.\"}");
            } else {
                save_user(nome->valuestring, cognome->valuestring, email->valuestring, password->valuestring);
                send_json_response(clientSocket, "200 OK", "{\"message\":\"Utente registrato correttamente!\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
        }
    } 
    else if (route && strcmp(route, "login") == 0) {
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        const cJSON* password = cJSON_GetObjectItemCaseSensitive(json, "password");
        if (email && password && cJSON_IsString(email) && cJSON_IsString(password)) {
            if (user_exists(email->valuestring, password->valuestring)) {
                send_json_response(clientSocket, "200 OK", "{\"status\":\"success\",\"message\":\"Login effettuato con successo!\"}");
            } else {
                send_json_response(clientSocket, "401 Unauthorized", "{\"message\":\"Username e Password non corretti!\"}");
            }
        } else {
            send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Username o Password mancanti.\"}");
        }
    }
    else if (route && strcmp(route, "resetpwd") == 0) {
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        const cJSON* new_password = cJSON_GetObjectItemCaseSensitive(json, "nuova_password");
        if (email && new_password && cJSON_IsString(email) && cJSON_IsString(new_password)) {
            int result = reset_password(email->valuestring, new_password->valuestring);
            if (result == 1) send_json_response(clientSocket, "200 OK", "{\"message\":\"Password aggiornata correttamente.\"}");
            else send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante l'aggiornamento della password.\"}");
        } else send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
    }
    else if (route && strcmp(route, "exists") == 0) {
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        if (email && cJSON_IsString(email)) {
            if (user_already_exists(email->valuestring)) send_json_response(clientSocket, "200 OK", "{\"exists\":true}");
            else send_json_response(clientSocket, "200 OK", "{\"exists\":false}");
        } else send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Email mancante.\"}");
    }
    else if (route && strcmp(route, "addfilm") == 0) {
        const cJSON* titolo = cJSON_GetObjectItemCaseSensitive(json, "titolo");
        const cJSON* genere = cJSON_GetObjectItemCaseSensitive(json, "genere");
        const cJSON* regista = cJSON_GetObjectItemCaseSensitive(json, "regista");
        const cJSON* copie_totali = cJSON_GetObjectItemCaseSensitive(json, "copie_totali");
        const cJSON* copie_disponibili = cJSON_GetObjectItemCaseSensitive(json, "copie_disponibili");
        if (titolo && genere && regista && copie_totali && copie_disponibili &&
            cJSON_IsString(titolo) && cJSON_IsString(genere) && cJSON_IsString(regista) && cJSON_IsNumber(copie_totali) && cJSON_IsNumber(copie_disponibili)) {
            int success = save_movie(titolo->valuestring, genere->valuestring, regista->valuestring,
                                     copie_totali->valueint, copie_disponibili->valueint);
            if (success) send_json_response(clientSocket, "200 OK", "{\"message\":\"Film inserito con successo.\"}");
            else send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante l'inserimento del film.\"}");
        } else send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
    }
    else if (route && strcmp(route, "listnoleggiati") == 0) {
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        if (email && cJSON_IsString(email)) {
            char* result_json = list_film_noleggiati_non_restituiti(email->valuestring);
            if (result_json) { send_json_response(clientSocket, "200 OK", result_json); free(result_json); }
            else send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante il recupero dei film noleggiati.\"}");
        } else send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Email mancante.\"}");
    }
    else if (route && strcmp(route, "noleggiafilm") == 0) {
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        const cJSON* idfilm = cJSON_GetObjectItemCaseSensitive(json, "film_id");
        const cJSON* quantita_json = cJSON_GetObjectItemCaseSensitive(json, "quantita");
        if (email && idfilm && cJSON_IsString(email) && cJSON_IsNumber(idfilm)) {
            int quantita = 1;
            if (quantita_json && cJSON_IsNumber(quantita_json) && quantita_json->valueint > 0) quantita = quantita_json->valueint;
            int max_per_film = 3;
            int result = noleggia_film(email->valuestring, idfilm->valueint, max_per_film, quantita);
            switch (result) {
                case 1: send_json_response(clientSocket, "200 OK", "{\"success\":true, \"message\":\"Noleggio effettuato con successo!\"}"); break;
                case -3: send_json_response(clientSocket, "404 Not Found", "{\"success\":false, \"message\":\"Utente non trovato.\"}"); break;
                case -5: send_json_response(clientSocket, "409 Conflict", "{\"success\":false, \"message\":\"Le copie sono terminate,probabilmente sono state noleggiate da un altro utente.\"}"); break;
                case -7: send_json_response(clientSocket, "409 Conflict", "{\"success\":false, \"message\":\"Hai raggiunto il numero massimo di copie per questo film.\"}"); break;
                case -12: send_json_response(clientSocket, "409 Conflict", "{\"success\":false, \"message\":\"Hai raggiunto il numero massimo di film diversi noleggiati.\"}"); break;
                case -11: send_json_response(clientSocket, "500 Internal Server Error", "{\"success\":false, \"message\":\"Errore nel conteggio dei film noleggiati.\"}"); break;
                default: send_json_response(clientSocket, "500 Internal Server Error", "{\"success\":false, \"message\":\"Errore durante il noleggio.\"}"); break;
            }
        } else send_json_response(clientSocket, "400 Bad Request", "{\"success\":false, \"message\":\"Campi mancanti nel JSON.\"}");
    }
    else if (route && strcmp(route, "scadutifilm") == 0) {
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        if (email && cJSON_IsString(email)) {
            char* result_json = controlla_prestiti_scaduti_utente(email->valuestring);
            if (result_json) { send_json_response(clientSocket, "200 OK", result_json); free(result_json); }
            else send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante il controllo dei film scaduti.\"}");
        } else send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Email mancante.\"}");
    }
    else if (route && strcmp(route, "restituiscifilm") == 0) {
        const cJSON* email = cJSON_GetObjectItemCaseSensitive(json, "email");
        const cJSON* film_id = cJSON_GetObjectItemCaseSensitive(json, "film_id");
        if (email && film_id && cJSON_IsString(email) && cJSON_IsNumber(film_id)) {
            int result = restituisci_film(email->valuestring, film_id->valueint);
            if (result == 1) send_json_response(clientSocket, "200 OK", "{\"message\":\"Film restituito con successo.\"}");
            else if (result == -5) send_json_response(clientSocket, "404 Not Found", "{\"message\":\"Nessun prestito attivo trovato.\"}");
            else send_json_response(clientSocket, "500 Internal Server Error", "{\"message\":\"Errore durante la restituzione del film.\"}");
        } else send_json_response(clientSocket, "400 Bad Request", "{\"message\":\"Campi mancanti nel JSON.\"}");
    } else {
        // Route non riconosciuta
        send_json_response(clientSocket, "404 Not Found", "{\"message\":\"Route non trovata.\"}");
    }

    cJSON_Delete(json);
    free(request);
    closesocket(clientSocket);
    pthread_exit(NULL);
}

int main() {
    SOCKET serverSocket, *clientSocket;
    struct sockaddr_in server, client;
    socklen_t clientSize;

    serverSocket = socket(AF_INET, SOCK_STREAM, 0);
    if (serverSocket == INVALID_SOCKET) {
        perror("Errore nella creazione del socket");
        exit(EXIT_FAILURE);
    }

    int opt = 1;
    setsockopt(serverSocket, SOL_SOCKET, SO_REUSEADDR, &opt, sizeof(opt));

    server.sin_family = AF_INET;
    server.sin_addr.s_addr = INADDR_ANY;
    server.sin_port = htons(8080);

    if (bind(serverSocket, (struct sockaddr*)&server, sizeof(server)) < 0) {
        perror("Errore nella bind");
        close(serverSocket);
        exit(EXIT_FAILURE);
    }

    if (listen(serverSocket, 5) < 0) {
        perror("Errore nella listen");
        close(serverSocket);
        exit(EXIT_FAILURE);
    }

    printf("Server C multithread in ascolto su http://localhost:8080\n");

    while (1) {
        clientSize = sizeof(client);
        clientSocket = malloc(sizeof(SOCKET));
        if (!clientSocket) {
            perror("malloc failed");
            continue;
        }
        *clientSocket = accept(serverSocket, (struct sockaddr*)&client, &clientSize);
        if (*clientSocket < 0) {
            perror("Errore nella accept");
            free(clientSocket);
            continue;
        }

        pthread_t thread_id;
        if (pthread_create(&thread_id, NULL, handle_client, (void*)clientSocket) != 0) {
            perror("Errore nella creazione del thread");
            free(clientSocket);
        } else {
            pthread_detach(thread_id);
        }
    }

    closesocket(serverSocket);
    return 0;
}
