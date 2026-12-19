package transport

import (
	"context"
	"log/slog"
	"net/http"

	"github.com/sebastienmw/personal-website/api/profile"
)

func NewRouter() http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		w.Write([]byte("ok"))
	})

	mux.Handle("GET /api/v1/profile", Handle(func(context.Context) (profile.Profile, error) {
		return profile.GetProfile(), nil
	}))

	return mux
}

func Handle[Resp any](fn func(ctx context.Context) (Resp, error)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		resp, err := fn(r.Context())
		if err != nil {
			slog.ErrorContext(r.Context(), "request failed", "path", r.URL.Path, "err", err)
			WriteError(w, http.StatusInternalServerError, "internal server error")
			return
		}
		WriteResponse(w, http.StatusOK, resp)
	}
}
