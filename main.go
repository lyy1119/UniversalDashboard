package main

import (
	"flag"
	"fmt"
	"log"
	"net/http"
	"time"
)

var version = "dev"

func handler(root string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) { fmt.Fprintln(w, version) })
	mux.Handle("GET /", http.FileServer(http.Dir(root)))
	return mux
}

func main() {
	addr := flag.String("addr", "127.0.0.1:8080", "HTTP listen address")
	root := flag.String("web", "web/dist", "public web assets")
	flag.Parse()
	srv := http.Server{Addr: *addr, Handler: handler(*root), ReadHeaderTimeout: 5 * time.Second}
	log.Printf("UniversalDashboard %s on %s", version, *addr)
	log.Fatal(srv.ListenAndServe())
}
