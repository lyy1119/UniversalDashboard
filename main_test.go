package main

import (
	"net/http/httptest"
	"os"
	"testing"
)

func TestRoutes(t *testing.T) {
	dir := t.TempDir()
	if err := os.WriteFile(dir+"/index.html", []byte("dashboard"), 0600); err != nil {
		t.Fatal(err)
	}
	h := handler(dir)
	for path, want := range map[string]string{"/": "dashboard", "/healthz": version + "\n"} {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		if w.Code != 200 || w.Body.String() != want {
			t.Fatal(path, w)
		}
	}
}
