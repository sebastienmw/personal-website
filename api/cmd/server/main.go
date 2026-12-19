package main

import (
	"cmp"
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/sebastienmw/personal-website/api/transport"
	"golang.org/x/sync/errgroup"
)

func main() {
	sigCtx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	srv := newServer(os.Getenv("PORT"))

	eg, egCtx := errgroup.WithContext(sigCtx)
	eg.Go(func() error {
		err := srv.ListenAndServe()
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	})
	eg.Go(func() error {
		<-egCtx.Done()
		timeout, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		return srv.Shutdown(timeout)
	})

	err := eg.Wait()
	if err != nil {
		slog.Error(err.Error())
		os.Exit(1)
	}
}

func newServer(port string) http.Server {
	return http.Server{
		Handler: transport.NewRouter(),
		Addr:    ":" + cmp.Or(port, "8080"),
	}
}
